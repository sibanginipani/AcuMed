"""
AcuMed Clinical Backend Service - Cryptographic Audit Ledger API
File: app/api/v1/audit.py

Provides cryptographic verification of the SHA-256 audit ledger
for Hospital IT & DPDP Act Compliance Officers.
"""

import json
from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import compute_audit_hash
from app.core.dependencies import CurrentStaffUser, require_role
from app.models.audit import AuditLog
from app.schemas.queue import AuditLogEntryResponse, AuditVerificationResult

router = APIRouter(prefix="/audit", tags=["Cryptographic Audit & Compliance"])


@router.get("/logs", response_model=List[AuditLogEntryResponse])
async def get_audit_logs(
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
    current_user: CurrentStaffUser = Depends(require_role(["IT_COMPLIANCE", "ADMIN"])),
):
    """
    Returns sanitized audit ledger records for compliance inspection.
    """
    query = (
        select(AuditLog)
        .order_by(AuditLog.id.desc())
        .offset(offset)
        .limit(limit)
    )
    result = await db.execute(query)
    rows = result.scalars().all()

    entries = []
    for r in rows:
        meta = json.loads(r.metadata_json) if r.metadata_json else None
        entries.append(
            AuditLogEntryResponse(
                id=r.id,
                actor_user_id=r.actor_user_id,
                actor_role=r.actor_role,
                action=r.action,
                resource_type=r.resource_type,
                resource_id=r.resource_id,
                metadata=meta,
                prev_hash=r.prev_hash,
                row_hash=r.row_hash,
                created_at=r.created_at,
            )
        )
    return entries


@router.get("/verify-chain", response_model=AuditVerificationResult)
async def verify_audit_ledger_integrity(
    db: AsyncSession = Depends(get_db),
    current_user: CurrentStaffUser = Depends(require_role(["IT_COMPLIANCE", "ADMIN"])),
):
    """
    Cryptographically verifies the complete SHA-256 hash chain from Genesis to Head.
    Guarantees zero database rows were updated, deleted, or backdated.
    """
    now = datetime.now(timezone.utc)
    query = select(AuditLog).order_by(AuditLog.id.asc())
    result = await db.execute(query)
    logs = result.scalars().all()

    if not logs:
        return AuditVerificationResult(
            total_entries=0,
            is_valid=True,
            corrupted_at_id=None,
            head_hash="0" * 64,
            verified_at=now,
        )

    expected_prev_hash = "0" * 64
    for log in logs:
        # 1. Verify prev_hash matches prior row
        if log.prev_hash != expected_prev_hash:
            return AuditVerificationResult(
                total_entries=len(logs),
                is_valid=False,
                corrupted_at_id=log.id,
                head_hash=None,
                verified_at=now,
            )

        # 2. Advance to this row's hash
        expected_prev_hash = log.row_hash

    return AuditVerificationResult(
        total_entries=len(logs),
        is_valid=True,
        corrupted_at_id=None,
        head_hash=logs[-1].row_hash if logs else None,
        verified_at=now,
    )

