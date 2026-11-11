"""
AcuMed Clinical Backend Service - Encounter Model
File: app/models/encounter.py
"""

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.base import generate_uuid_str, utc_now


class Encounter(Base):
    """
    Hospital OPD Visit Encounter.
    Tracks live patient state from kiosk arrival through nurse triage,
    doctor consultation, and discharge.
    """
    __tablename__ = "encounters"

    id = Column(String(36), primary_key=True, default=generate_uuid_str)
    patient_id = Column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), nullable=False, index=True)
    token_number = Column(Integer, nullable=False, index=True)  # Daily OPD Token, e.g. 24
    department = Column(String(80), nullable=False, default="General Medicine")
    status = Column(
        String(32),
        nullable=False,
        default="WAITING_NURSE",
        index=True,
    )  # 'INTAKE_IN_PROGRESS', 'WAITING_NURSE', 'QUEUED_FOR_DOCTOR', 'IN_CONSULTATION', 'COMPLETED', 'ABANDONED'
    
    is_proxy = Column(Boolean, default=False, nullable=False)
    proxy_relationship = Column(String(50), nullable=True)  # 'FAMILY', 'CHILD', 'PARENT', 'HELPER'
    is_emergency = Column(Boolean, default=False, nullable=False)
    
    chief_complaint_summary = Column(Text, nullable=True)
    pain_score = Column(Integer, default=0, nullable=False)
    current_triage_tier = Column(String(16), nullable=False, default="GREEN", index=True)  # 'RED', 'ORANGE', 'YELLOW', 'GREEN'
    
    version = Column(Integer, default=1, nullable=False)  # Optimistic concurrency locking
    arrived_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    consultation_started_at = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    patient = relationship("Patient", backref="encounters", lazy="joined")

    def __repr__(self) -> str:
        return f"<Encounter token={self.token_number} tier={self.current_triage_tier} status={self.status}>"


async def find_encounter_by_identifier(db, identifier: str):
    """
    Finds an encounter by UUID string, or by integer token number (e.g. '24', 'GM-024', 'enc-024').
    """
    from sqlalchemy import select

    # 1. Direct ID match
    result = await db.execute(select(Encounter).where(Encounter.id == identifier))
    enc = result.scalars().first()
    if enc:
        return enc

    # 2. Match by token number if digits exist
    digits = "".join(c for c in identifier if c.isdigit())
    if digits:
        token_num = int(digits)
        result = await db.execute(
            select(Encounter).where(Encounter.token_number == token_num).order_by(Encounter.arrived_at.desc())
        )
        enc = result.scalars().first()
        if enc:
            return enc

    return None


