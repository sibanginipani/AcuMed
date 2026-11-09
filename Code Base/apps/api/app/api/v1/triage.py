"""
AcuMed Clinical Backend Service - Triage & Override API
File: app/api/v1/triage.py

Allows attending clinicians and senior triage nurses to record discretionary tier overrides,
mandating clear written justifications and recording cryptographic audit entries.
"""

import json
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import compute_audit_hash
from app.core.dependencies import CurrentStaffUser, require_role
from app.models.encounter import Encounter
from app.models.triage import TriageEvaluation
from app.models.audit import AuditLog
from app.schemas.vitals import TriageOverrideRequest, TriageResponse
from app.api.v1.ws import ws_manager

router = APIRouter(prefix="/triage", tags=["Clinical Triage & Overrides"])


@router.post("/override/{encounter_id}", response_model=TriageResponse)
async def override_triage_tier(
    encounter_id: str,
    payload: TriageOverrideRequest,
    db: AsyncSession = Depends(get_db),
    current_user: CurrentStaffUser = Depends(require_role(["DOCTOR", "SENIOR_NURSE"])),
):
    """
    Clinician Discretionary Triage Override.
    Requires role DOCTOR or SENIOR_NURSE and a mandatory clinical justification.
    """
    now = datetime.now(timezone.utc)

    # 1. Fetch encounter
    result = await db.execute(select(Encounter).where(Encounter.id == encounter_id))
    encounter = result.scalar_one_or_none()

    if not encounter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Encounter {encounter_id} not found.",
        )

    old_tier = encounter.current_triage_tier
    new_tier = payload.new_tier
    encounter.current_triage_tier = new_tier

    # 2. Record override evaluation
    triage_eval = TriageEvaluation(
        encounter_id=encounter.id,
        stage=2,
        calculated_tier=old_tier,
        final_assigned_tier=new_tier,
        fired_rules_json=json.dumps([f"CLINICIAN_OVERRIDE_BY_{current_user.role}"]),
        is_overridden=True,
        overridden_by=current_user.id,
        override_reason=payload.reason.strip(),
        engine_error=False,
        evaluated_at=now,
    )
    db.add(triage_eval)

    # 3. Tamper-Evident Cryptographic Audit Entry
    last_audit_res = await db.execute(
        select(AuditLog).order_by(AuditLog.id.desc()).limit(1)
    )
    last_audit = last_audit_res.scalar_one_or_none()
    prev_hash = last_audit.row_hash if last_audit else "0" * 64

    audit_content = {
        "action": "OVERRIDE_TRIAGE_TIER",
        "actor_role": current_user.role,
        "encounter_id": encounter.id,
        "token_number": encounter.token_number,
        "from_tier": old_tier,
        "to_tier": new_tier,
        "reason": payload.reason.strip(),
        "timestamp": now.isoformat(),
    }
    row_hash = compute_audit_hash(prev_hash, audit_content)

    audit_row = AuditLog(
        actor_user_id=current_user.id,
        actor_role=current_user.role,
        action="OVERRIDE_TRIAGE_TIER",
        resource_type="ENCOUNTER",
        resource_id=encounter.id,
        metadata_json=json.dumps({
            "token_number": encounter.token_number,
            "old_tier": old_tier,
            "new_tier": new_tier,
            "reason": payload.reason.strip(),
        }),
        prev_hash=prev_hash,
        row_hash=row_hash,
        created_at=now,
    )
    db.add(audit_row)

    await db.commit()
    await db.refresh(triage_eval)

    # 4. Broadcast Real-Time Queue Update
    await ws_manager.broadcast(
        "QUEUE_UPDATED",
        {
            "encounter_id": encounter.id,
            "token_number": encounter.token_number,
            "old_tier": old_tier,
            "new_tier": new_tier,
            "reason": payload.reason,
            "overridden_by": current_user.full_name,
            "timestamp": now.isoformat(),
        },
    )

    return TriageResponse(
        encounter_id=encounter.id,
        stage=2,
        calculated_tier=old_tier,
        final_assigned_tier=new_tier,
        fired_rules=[f"CLINICIAN_OVERRIDE: {payload.reason}"],
        is_overridden=True,
        evaluated_at=triage_eval.evaluated_at,
    )

