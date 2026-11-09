"""
AcuMed Clinical Backend Service - Objective Vitals & Stage-2 Triage API
File: app/api/v1/vitals.py

Enables triage nurses to log physiological vitals (SpO2, BP, HR, RR, Temp, Glucose),
recalculating clinical acuity tiers with deterministic safety thresholds.
"""

import json
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import compute_audit_hash
from app.core.dependencies import CurrentStaffUser, require_role
from app.engine.triage_scorer import TriageScorer
from app.models.encounter import Encounter
from app.models.vitals import VitalsLog
from app.models.triage import TriageEvaluation
from app.models.audit import AuditLog
from app.schemas.vitals import VitalsCreate, VitalsResponse
from app.api.v1.ws import ws_manager

router = APIRouter(prefix="/vitals", tags=["Nurse Vitals & Stage-2 Triage"])


@router.post("/{encounter_id}", response_model=VitalsResponse)
async def record_patient_vitals(
    encounter_id: str,
    payload: VitalsCreate,
    db: AsyncSession = Depends(get_db),
    current_user: CurrentStaffUser = Depends(require_role(["NURSE", "SENIOR_NURSE", "DOCTOR"])),
):
    """
    Logs objective physiological vitals and triggers Stage-2 MTS acuity recalculation.
    """
    now = datetime.now(timezone.utc)

    # 1. Fetch active encounter
    result = await db.execute(select(Encounter).where(Encounter.id == encounter_id))
    encounter = result.scalar_one_or_none()

    if not encounter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Encounter {encounter_id} not found.",
        )

    # 2. Insert vitals log
    vitals_log = VitalsLog(
        encounter_id=encounter.id,
        recorded_by=current_user.id,
        spo2_percent=payload.spo2_percent,
        systolic_bp=payload.systolic_bp,
        diastolic_bp=payload.diastolic_bp,
        heart_rate_bpm=payload.heart_rate_bpm,
        resp_rate_cpm=payload.resp_rate_cpm,
        temp_celsius=payload.temp_celsius,
        blood_glucose_mg_dl=payload.blood_glucose_mg_dl,
        weight_kg=payload.weight_kg,
        recorded_at=now,
    )
    db.add(vitals_log)

    # 3. Deterministic Stage-2 Acuity Evaluation
    vitals_dict = payload.model_dump(exclude_unset=True)
    new_tier, fired_rules = TriageScorer.evaluate_stage2_vitals(
        base_tier=encounter.current_triage_tier,
        vitals=vitals_dict,
    )

    tier_changed = new_tier != encounter.current_triage_tier
    encounter.current_triage_tier = new_tier
    encounter.status = "QUEUED_FOR_DOCTOR"

    # 4. Record Stage-2 Triage Evaluation Record
    triage_eval = TriageEvaluation(
        encounter_id=encounter.id,
        stage=2,
        calculated_tier=new_tier,
        final_assigned_tier=new_tier,
        fired_rules_json=json.dumps(fired_rules),
        is_overridden=False,
        overridden_by=None,
        override_reason=None,
        engine_error=False,
        evaluated_at=now,
    )
    db.add(triage_eval)

    # 5. Cryptographic Audit Ledger Entry
    last_audit_res = await db.execute(
        select(AuditLog).order_by(AuditLog.id.desc()).limit(1)
    )
    last_audit = last_audit_res.scalar_one_or_none()
    prev_hash = last_audit.row_hash if last_audit else "0" * 64

    audit_content = {
        "action": "RECORD_NURSE_VITALS",
        "actor_role": current_user.role,
        "encounter_id": encounter.id,
        "token_number": encounter.token_number,
        "old_tier": encounter.current_triage_tier,
        "new_tier": new_tier,
        "timestamp": now.isoformat(),
    }
    row_hash = compute_audit_hash(prev_hash, audit_content)

    audit_row = AuditLog(
        actor_user_id=current_user.id,
        actor_role=current_user.role,
        action="RECORD_NURSE_VITALS",
        resource_type="ENCOUNTER",
        resource_id=encounter.id,
        metadata_json=json.dumps({"token_number": encounter.token_number, "tier": new_tier}),
        prev_hash=prev_hash,
        row_hash=row_hash,
        created_at=now,
    )
    db.add(audit_row)

    await db.commit()
    await db.refresh(vitals_log)

    # 6. Broadcast Real-Time Updates
    await ws_manager.broadcast(
        "VITALS_RECORDED",
        {
            "encounter_id": encounter.id,
            "token_number": encounter.token_number,
            "tier": new_tier,
            "tier_changed": tier_changed,
            "vitals": vitals_dict,
            "recorded_by": current_user.full_name,
            "timestamp": now.isoformat(),
        },
    )

    if new_tier == "RED":
        await ws_manager.broadcast(
            "RED_FLAG_ALERT",
            {
                "tier": "RED",
                "token_number": encounter.token_number,
                "department": encounter.department,
                "message": f"Vitals Deterioration Alert! Acuity escalated to RED.",
                "timestamp": now.isoformat(),
            },
        )

    return VitalsResponse(
        id=vitals_log.id,
        encounter_id=vitals_log.encounter_id,
        recorded_by=vitals_log.recorded_by,
        recorded_at=vitals_log.recorded_at,
        spo2_percent=vitals_log.spo2_percent,
        systolic_bp=vitals_log.systolic_bp,
        diastolic_bp=vitals_log.diastolic_bp,
        heart_rate_bpm=vitals_log.heart_rate_bpm,
        resp_rate_cpm=vitals_log.resp_rate_cpm,
        temp_celsius=vitals_log.temp_celsius,
        blood_glucose_mg_dl=vitals_log.blood_glucose_mg_dl,
        weight_kg=vitals_log.weight_kg,
    )

