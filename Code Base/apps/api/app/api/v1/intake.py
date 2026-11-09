"""
AcuMed Clinical Backend Service - Patient Kiosk Intake API
File: app/api/v1/intake.py

Handles the complete 12-step digital intake submission from patient kiosks:
1. Patient demographic verification & MRN creation
2. Deterministic Stage-1 triage acuity evaluation (MTS)
3. Sequential OPD Token Allocation
4. Atomic Clinical Fact registration
5. Cryptographic Audit Ledger append
6. Real-time WebSocket event broadcast to Nurse Queue
"""

import json
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import compute_audit_hash
from app.engine.triage_scorer import TriageScorer
from app.models.patient import Patient
from app.models.encounter import Encounter
from app.models.clinical_fact import ClinicalFact
from app.models.audit import AuditLog
from app.schemas.encounter import IntakeSubmissionRequest, IntakeResponse
from app.api.v1.ws import ws_manager

router = APIRouter(prefix="/intake", tags=["Patient Intake"])


@router.post("/submit", response_model=IntakeResponse)
async def submit_patient_intake(
    payload: IntakeSubmissionRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Submits patient self-service intake from Kendrapara District Hospital Kiosk.
    """
    now = datetime.now(timezone.utc)
    patient_data = payload.patient

    # 1. Find or create patient record
    phone_clean = patient_data.phone.strip() if patient_data.phone else None
    existing_patient = None
    if phone_clean:
        result = await db.execute(select(Patient).where(Patient.phone == phone_clean))
        existing_patient = result.scalar_one_or_none()

    if existing_patient:
        patient = existing_patient
        patient.full_name = patient_data.full_name.strip()
        patient.year_of_birth = patient_data.year_of_birth
        patient.biological_sex = patient_data.biological_sex
        patient.preferred_language = patient_data.preferred_language
    else:
        # Generate clean Kendrapara MRN with unique suffix to prevent collisions
        import uuid
        mrn_suffix = f"{int(now.timestamp()) % 10000:04d}-{uuid.uuid4().hex[:4].upper()}"
        mrn = f"MED-GM-{mrn_suffix}"
        patient = Patient(
            mrn=mrn,
            full_name=patient_data.full_name.strip(),
            phone=phone_clean,
            year_of_birth=patient_data.year_of_birth,
            biological_sex=patient_data.biological_sex,
            preferred_language=patient_data.preferred_language,
            pin_code=patient_data.pin_code,
            abha_number=patient_data.abha_number,
        )
        db.add(patient)
        await db.flush()

    # 2. Deterministic Stage-1 Triage Acuity Evaluation
    calculated_tier, fired_rules = TriageScorer.evaluate_stage1_symptoms(
        chief_complaint=payload.complaint_title or payload.chief_complaint,
        pain_score=payload.pain_score,
        is_emergency=payload.is_emergency,
        emergency_rule=payload.emergency_rule,
        duration=payload.duration,
    )

    # 3. Allocate Next Sequential OPD Token Number
    token_query = await db.execute(select(func.max(Encounter.token_number)))
    max_token = token_query.scalar_one_or_none() or 24
    new_token = max_token + 1

    # 4. Create Encounter Record
    encounter = Encounter(
        patient_id=patient.id,
        token_number=new_token,
        department="General Medicine",
        status="WAITING_NURSE",
        is_proxy=payload.is_proxy,
        proxy_relationship=payload.proxy_relationship,
        is_emergency=payload.is_emergency or calculated_tier == "RED",
        chief_complaint_summary=payload.complaint_title or payload.chief_complaint,
        pain_score=payload.pain_score,
        current_triage_tier=calculated_tier,
        arrived_at=now,
    )
    db.add(encounter)
    await db.flush()

    # 5. Record Atomic Clinical Facts for SOAP provenance
    # Fact 1: Chief Complaint
    fact_complaint = ClinicalFact(
        encounter_id=encounter.id,
        patient_id=patient.id,
        source_type="TOUCH_CARD",
        fact_category="SYMPTOM",
        display_name="Primary Health Concern",
        raw_value=payload.complaint_title or payload.chief_complaint,
        is_red_flag_relevant=(calculated_tier in ["RED", "ORANGE"]),
    )
    db.add(fact_complaint)

    # Fact 2: Pain Score
    fact_pain = ClinicalFact(
        encounter_id=encounter.id,
        patient_id=patient.id,
        source_type="PAIN_SCALE",
        fact_category="SEVERITY",
        display_name="Pain Score",
        raw_value=f"Pain Level {payload.pain_score}/10",
        numeric_value=float(payload.pain_score),
        unit="scale_10",
        is_red_flag_relevant=(payload.pain_score >= 8),
    )
    db.add(fact_pain)

    # Fact 3: Symptom Duration
    if payload.duration:
        fact_duration = ClinicalFact(
            encounter_id=encounter.id,
            patient_id=patient.id,
            source_type="TOUCH_CARD",
            fact_category="DURATION",
            display_name="Symptom Duration",
            raw_value=payload.duration,
        )
        db.add(fact_duration)

    # Fact 4: Voice Story Transcript (if recorded)
    if payload.voice_transcript:
        fact_voice = ClinicalFact(
            encounter_id=encounter.id,
            patient_id=patient.id,
            source_type="VOICE_EXTRACTED",
            fact_category="SYMPTOM",
            display_name="Patient Voice Description",
            raw_value=payload.voice_transcript,
        )
        db.add(fact_voice)

    # 6. Append to Tamper-Evident Cryptographic Audit Ledger
    last_audit_res = await db.execute(
        select(AuditLog).order_by(AuditLog.id.desc()).limit(1)
    )
    last_audit = last_audit_res.scalar_one_or_none()
    prev_hash = last_audit.row_hash if last_audit else "0" * 64

    audit_entry_content = {
        "action": "KIOSK_PATIENT_INTAKE",
        "actor_role": "PATIENT",
        "encounter_id": encounter.id,
        "token_number": new_token,
        "triage_tier": calculated_tier,
        "timestamp": now.isoformat(),
    }
    row_hash = compute_audit_hash(prev_hash, audit_entry_content)

    audit_row = AuditLog(
        actor_user_id=None,
        actor_role="PATIENT",
        action="KIOSK_PATIENT_INTAKE",
        resource_type="ENCOUNTER",
        resource_id=encounter.id,
        metadata_json=json.dumps({"token_number": new_token, "tier": calculated_tier}),
        prev_hash=prev_hash,
        row_hash=row_hash,
        created_at=now,
    )
    db.add(audit_row)

    await db.commit()
    await db.refresh(encounter)

    # 7. Broadcast Live Events to Staff Dashboard via WebSocket
    await ws_manager.broadcast(
        "PATIENT_REGISTERED",
        {
            "encounter_id": encounter.id,
            "token_number": new_token,
            "patient_name": patient.full_name,
            "tier": calculated_tier,
            "chief_complaint": encounter.chief_complaint_summary,
            "timestamp": now.isoformat(),
        },
    )

    if calculated_tier == "RED":
        await ws_manager.broadcast(
            "RED_FLAG_ALERT",
            {
                "tier": "RED",
                "token_number": new_token,
                "department": "General Medicine",
                "message": f"Critical emergency red-flag: {encounter.chief_complaint_summary}",
                "timestamp": now.isoformat(),
            },
        )

    # 8. Calculate Estimated Waiting Time & Queue Position
    wait_time = 0 if calculated_tier == "RED" else 5 if calculated_tier == "ORANGE" else 15 if calculated_tier == "YELLOW" else 30

    return IntakeResponse(
        encounter_id=encounter.id,
        patient_id=patient.id,
        token_number=new_token,
        mrn=patient.mrn,
        department="General Medicine",
        triage_tier=calculated_tier,
        queue_position=3 if calculated_tier == "GREEN" else 1,
        estimated_wait_minutes=wait_time,
        arrived_at=encounter.arrived_at,
    )

