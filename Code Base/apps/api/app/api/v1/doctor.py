"""
AcuMed Clinical Backend Service - Doctor Cockpit & SOAP Studio API
File: app/api/v1/doctor.py

Powers the 1-page clinical cockpit and SOAP note generation workspace.
Enforces provenance tracking and creates immutable signed clinical snapshots.
"""

import json
from datetime import datetime, timezone
from typing import Any, Dict, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import compute_audit_hash
from app.core.dependencies import CurrentStaffUser, require_role
from app.models.base import generate_uuid_str
from app.models.encounter import Encounter, find_encounter_by_identifier
from app.models.patient import Patient
from app.models.clinical_fact import ClinicalFact
from app.models.vitals import VitalsLog
from app.models.soap import SoapNote, SoapVersion
from app.models.audit import AuditLog
from app.schemas.queue import SoapDraftUpdate, SoapSignRequest, SoapResponse, SoapItem
from app.engine.soap_verifier import SoapVerifier
from app.engine.clinical_checks import check_drug_interactions, check_clinical_contradictions
from app.api.v1.ws import ws_manager

router = APIRouter(prefix="/doctor", tags=["Doctor Cockpit & SOAP Studio"])


@router.get("/cockpit/{encounter_id}")
async def get_doctor_cockpit(
    encounter_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: CurrentStaffUser = Depends(require_role(["DOCTOR", "SENIOR_NURSE", "ADMIN"])),
):
    """
    Returns pre-cached 1-page clinical cockpit data for an encounter:
    Patient demographics, timeline, atomic clinical facts, vitals, and draft SOAP.
    """
    # 1. Fetch encounter and patient
    encounter = await find_encounter_by_identifier(db, encounter_id)
    if not encounter:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Encounter not found.")
    patient = encounter.patient

    # 2. Fetch facts
    facts_res = await db.execute(
        select(ClinicalFact).where(ClinicalFact.encounter_id == encounter.id)
    )
    facts = facts_res.scalars().all()

    # 3. Fetch latest vitals
    vitals_res = await db.execute(
        select(VitalsLog).where(VitalsLog.encounter_id == encounter.id).order_by(VitalsLog.recorded_at.desc())
    )
    vitals = vitals_res.scalars().all()

    # 4. Fetch draft SOAP
    soap_res = await db.execute(select(SoapNote).where(SoapNote.encounter_id == encounter.id))
    soap = soap_res.scalar_one_or_none()

    soap_data = None
    if soap:
        soap_data = {
            "id": soap.id,
            "subjective": json.loads(soap.subjective_provenance_json),
            "objective": json.loads(soap.objective_provenance_json),
            "assessment": soap.assessment_text,
            "plan": soap.plan_text,
        }

    return {
        "encounter": {
            "id": encounter.id,
            "token_number": encounter.token_number,
            "department": encounter.department,
            "status": encounter.status,
            "tier": encounter.current_triage_tier,
            "arrived_at": encounter.arrived_at,
            "chief_complaint": encounter.chief_complaint_summary,
            "pain_score": encounter.pain_score,
        },
        "patient": {
            "id": patient.id,
            "mrn": patient.mrn,
            "name": patient.full_name,
            "age": patient.age,
            "sex": patient.biological_sex,
            "phone": patient.phone,
            "language": patient.preferred_language,
            "abha": patient.abha_number,
        },
        "clinical_facts": [
            {
                "id": f.id,
                "category": f.fact_category,
                "display_name": f.display_name,
                "value": f.raw_value,
                "is_red_flag": f.is_red_flag_relevant,
                "source": f.source_type,
            }
            for f in facts
        ],
        "vitals_history": [
            {
                "spo2": v.spo2_percent,
                "bp": f"{v.systolic_bp}/{v.diastolic_bp}" if v.systolic_bp else None,
                "hr": v.heart_rate_bpm,
                "rr": v.resp_rate_cpm,
                "temp": v.temp_celsius,
                "glucose": v.blood_glucose_mg_dl,
                "recorded_at": v.recorded_at,
            }
            for v in vitals
        ],
        "soap_draft": soap_data,
    }


@router.put("/soap/{encounter_id}")
async def update_soap_draft(
    encounter_id: str,
    payload: SoapDraftUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: CurrentStaffUser = Depends(require_role(["DOCTOR"])),
):
    """
    Saves working draft Subjective, Objective, Assessment, and Plan note.
    """
    enc = await find_encounter_by_identifier(db, encounter_id)
    actual_encounter_id = enc.id if enc else encounter_id

    result = await db.execute(select(SoapNote).where(SoapNote.encounter_id == actual_encounter_id))
    soap = result.scalar_one_or_none()

    subj_json = json.dumps([item.model_dump() for item in payload.subjective])
    obj_json = json.dumps([item.model_dump() for item in payload.objective])

    if soap:
        soap.subjective_provenance_json = subj_json
        soap.objective_provenance_json = obj_json
        soap.assessment_text = payload.assessment_text
        soap.plan_text = payload.plan_text
    else:
        soap = SoapNote(
            encounter_id=actual_encounter_id,
            subjective_provenance_json=subj_json,
            objective_provenance_json=obj_json,
            assessment_text=payload.assessment_text,
            plan_text=payload.plan_text,
        )
        db.add(soap)

    await db.commit()
    await db.refresh(soap)

    return {"status": "DRAFT_SAVED", "soap_note_id": soap.id, "updated_at": soap.updated_at}


@router.post("/soap/{encounter_id}/sign")
async def sign_soap_note(
    encounter_id: str,
    payload: SoapSignRequest,
    db: AsyncSession = Depends(get_db),
    current_user: CurrentStaffUser = Depends(require_role(["DOCTOR"])),
):
    """
    Physician locks and signs off clinical consultation note.
    Freezes immutable snapshot in `soap_versions` and appends cryptographic audit entry.
    """
    now = datetime.now(timezone.utc)

    # 1. Fetch encounter and draft
    encounter = await find_encounter_by_identifier(db, encounter_id)
    if not encounter:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Encounter not found.")

    soap_res = await db.execute(select(SoapNote).where(SoapNote.encounter_id == encounter.id))
    soap = soap_res.scalar_one_or_none()
    if not soap:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No SOAP draft to sign.")

    # 2. Get next sequential version number
    count_res = await db.execute(
        select(func.count(SoapVersion.id)).where(SoapVersion.soap_note_id == soap.id)
    )
    version_no = (count_res.scalar() or 0) + 1

    # 3. Create frozen snapshot
    snapshot = {
        "version": version_no,
        "encounter_id": encounter.id,
        "token_number": encounter.token_number,
        "subjective": json.loads(soap.subjective_provenance_json),
        "objective": json.loads(soap.objective_provenance_json),
        "assessment": soap.assessment_text,
        "plan": soap.plan_text,
        "doctor_notes": payload.doctor_signature_notes,
        "ddi_overrides": payload.confirmed_ddi_overrides,
        "signed_by": current_user.full_name,
        "doctor_id": current_user.id,
        "signed_at": now.isoformat(),
    }

    version_id = generate_uuid_str()
    soap_version = SoapVersion(
        id=version_id,
        soap_note_id=soap.id,
        version_no=version_no,
        snapshot_json=json.dumps(snapshot),
        signed_by_doctor_id=current_user.id,
        signed_at=now,
        fhir_bundle_id=f"FHIR-NRCES-{encounter.token_number:04d}-{now.strftime('%Y%m%d')}",
    )
    db.add(soap_version)

    # 4. Mark Encounter Completed
    encounter.status = "COMPLETED"
    encounter.completed_at = now

    # 5. Tamper-evident Audit Entry
    last_audit_res = await db.execute(
        select(AuditLog).order_by(AuditLog.id.desc()).limit(1)
    )
    last_audit = last_audit_res.scalar_one_or_none()
    prev_hash = last_audit.row_hash if last_audit else "0" * 64

    audit_content = {
        "action": "SIGN_SOAP_NOTE",
        "actor_role": current_user.role,
        "encounter_id": encounter.id,
        "token_number": encounter.token_number,
        "soap_version": version_no,
        "signed_by": current_user.id,
        "timestamp": now.isoformat(),
    }
    row_hash = compute_audit_hash(prev_hash, audit_content)

    audit_row = AuditLog(
        actor_user_id=current_user.id,
        actor_role=current_user.role,
        action="SIGN_SOAP_NOTE",
        resource_type="SOAP_VERSION",
        resource_id=version_id,
        metadata_json=json.dumps({"token_number": encounter.token_number, "version": version_no}),
        prev_hash=prev_hash,
        row_hash=row_hash,
        created_at=now,
    )
    db.add(audit_row)

    await db.commit()

    # 6. Broadcast Completed Status
    await ws_manager.broadcast(
        "CONSULTATION_COMPLETED",
        {
            "encounter_id": encounter.id,
            "token_number": encounter.token_number,
            "signed_by": current_user.full_name,
            "timestamp": now.isoformat(),
        },
    )

    return {
        "status": "SIGNED",
        "version_no": version_no,
        "soap_version_id": soap_version.id,
        "fhir_bundle_id": soap_version.fhir_bundle_id,
        "signed_at": now,
    }


@router.get("/facts/{encounter_id}")
async def get_encounter_facts(
    encounter_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: CurrentStaffUser = Depends(require_role(["DOCTOR", "SENIOR_NURSE", "ADMIN"])),
):
    """
    Returns all atomic clinical facts for an encounter with human-readable provenance tags (F01, F02, ...).
    """
    enc = await find_encounter_by_identifier(db, encounter_id)
    if not enc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Encounter not found.")

    facts_res = await db.execute(
        select(ClinicalFact)
        .where(ClinicalFact.encounter_id == enc.id)
        .order_by(ClinicalFact.created_at.asc())
    )
    facts = facts_res.scalars().all()

    labeled_facts = []
    for idx, f in enumerate(facts):
        tag = f"F{idx+1:02d}"
        labeled_facts.append({
            "tag": tag,
            "id": f.id,
            "category": f.fact_category,
            "source_type": f.source_type,
            "display_name": f.display_name,
            "raw_value": f.raw_value,
            "numeric_value": f.numeric_value,
            "unit": f.unit,
            "is_negated": f.is_negated,
            "is_red_flag": f.is_red_flag_relevant,
            "confidence": f.confidence,
            "clinician_verified": f.clinician_verified,
            "created_at": f.created_at,
        })

    return {"encounter_id": enc.id, "token_number": enc.token_number, "facts": labeled_facts}


@router.post("/soap/verify/{encounter_id}")
async def verify_soap_draft_endpoint(
    encounter_id: str,
    payload: SoapDraftUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: CurrentStaffUser = Depends(require_role(["DOCTOR", "SENIOR_NURSE"])),
):
    """
    Executes V1-V6 deterministic verification on working SOAP draft.
    Guarantees 100% provenance linkage and flags ungrounded assertions.
    """
    enc = await find_encounter_by_identifier(db, encounter_id)
    if not enc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Encounter not found.")

    facts_res = await db.execute(
        select(ClinicalFact).where(ClinicalFact.encounter_id == enc.id)
    )
    facts = facts_res.scalars().all()

    fact_registry = {
        f.id: {
            "raw_value": f.raw_value,
            "numeric_value": f.numeric_value,
            "is_negated": f.is_negated,
            "category": f.fact_category,
            "display_name": f.display_name,
        }
        for f in facts
    }

    # Also register short tags like "fact-01", "F01", "fact-ocr-01" for mock/preview lines
    for idx, f in enumerate(facts):
        tag = f"F{idx+1:02d}"
        fact_registry[tag] = fact_registry[f.id]
        fact_registry[f"fact-{idx+1:02d}"] = fact_registry[f.id]
        fact_registry[f"fact-{idx+1}"] = fact_registry[f.id]

    subj_dicts = [item.model_dump() for item in payload.subjective]
    obj_dicts = [item.model_dump() for item in payload.objective]

    report = SoapVerifier.verify_full_soap(
        subjective=subj_dicts,
        objective=obj_dicts,
        fact_registry=fact_registry,
    )
    return report


@router.post("/screening/ddi")
async def check_ddi_endpoint(
    payload: Dict[str, List[str]],
    current_user: CurrentStaffUser = Depends(require_role(["DOCTOR", "SENIOR_NURSE"])),
):
    """
    High-Risk Drug-Drug Interaction (DDI) Pilot Screening.
    Evaluates proposed medications against clinician-approved interactions.
    """
    medications = payload.get("medications", [])
    interactions = check_drug_interactions(medications)
    return {
        "screened_medications": medications,
        "interaction_count": len(interactions),
        "has_contraindications": any(i["severity"] == "CONTRAINDICATED" for i in interactions),
        "interactions": interactions,
    }


@router.get("/screening/contradictions/{encounter_id}")
async def get_encounter_contradictions(
    encounter_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: CurrentStaffUser = Depends(require_role(["DOCTOR", "SENIOR_NURSE", "ADMIN"])),
):
    """
    Evaluates contradictions between patient claims and objective records (OCR documents, vitals, history).
    """
    enc = await find_encounter_by_identifier(db, encounter_id)
    if not enc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Encounter not found.")

    facts_res = await db.execute(
        select(ClinicalFact).where(ClinicalFact.encounter_id == enc.id)
    )
    facts = facts_res.scalars().all()

    facts_dicts = [
        {
            "id": f.id,
            "category": f.fact_category,
            "display_name": f.display_name,
            "raw_value": f.raw_value,
            "numeric_value": f.numeric_value,
            "unit": f.unit,
            "is_negated": f.is_negated,
        }
        for f in facts
    ]

    vitals_res = await db.execute(
        select(VitalsLog).where(VitalsLog.encounter_id == enc.id).order_by(VitalsLog.recorded_at.desc())
    )
    vitals = vitals_res.scalars().all()
    vitals_dicts = [
        {
            "systolic_bp": v.systolic_bp,
            "diastolic_bp": v.diastolic_bp,
            "spo2": v.spo2_percent,
        }
        for v in vitals
    ]

    contradictions = check_clinical_contradictions(facts_dicts, vitals_dicts)
    return {
        "encounter_id": enc.id,
        "token_number": enc.token_number,
        "contradictions_count": len(contradictions),
        "contradictions": contradictions,
    }


