"""
AcuMed Clinical Backend Service - Tamper-Evident Audit Ledger Models
File: app/models/audit.py
"""

from sqlalchemy import BigInteger, Column, Date, DateTime, Integer, String, Text
from app.core.database import Base
from app.models.base import utc_now


class AuditLog(Base):
    """
    Immutable Cryptographic Audit Trail (ISO 13485 & DPDP Act 2023 compliant).
    Every access to PHI, triage override, and prescription sign-off is recorded.
    Maintains a SHA-256 hash chain: row_hash = SHA256(prev_hash + canonical_json(row)).
    """
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    actor_user_id = Column(String(36), nullable=True, index=True)
    actor_role = Column(String(32), nullable=False)
    action = Column(String(64), nullable=False, index=True)  # 'VIEW_PATIENT', 'OVERRIDE_TRIAGE', 'SIGN_SOAP', 'BREAK_GLASS'
    resource_type = Column(String(64), nullable=False)       # 'PATIENT', 'ENCOUNTER', 'SOAP_NOTE', 'PRESCRIPTION'
    resource_id = Column(String(36), nullable=False, index=True)
    metadata_json = Column(Text, nullable=True)             # Sanitized audit metadata (no raw PHI)
    
    prev_hash = Column(String(64), nullable=False)
    row_hash = Column(String(64), nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    def __repr__(self) -> str:
        return f"<AuditLog id={self.id} act={self.action} role={self.actor_role} hash={self.row_hash[:8]}>"


class AuditAnchor(Base):
    """
    Daily cryptographic audit chain anchors saved to write-once storage.
    Prevents database administrators from silently rewriting historical logs.
    """
    __tablename__ = "audit_anchors"

    anchor_date = Column(Date, primary_key=True)
    last_audit_id = Column(BigInteger, nullable=False)
    head_hash = Column(String(64), nullable=False)
    stored_object_key = Column(String(255), nullable=False)

    def __repr__(self) -> str:
        return f"<AuditAnchor date={self.anchor_date} last_id={self.last_audit_id}>"

