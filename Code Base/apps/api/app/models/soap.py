"""
AcuMed Clinical Backend Service - SOAP Note Models
File: app/models/soap.py
"""

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.base import generate_uuid_str, utc_now


class SoapNote(Base):
    """
    Working draft clinical SOAP note for an encounter.
    Maintains provenance links back to atomic clinical fact IDs.
    """
    __tablename__ = "soap_notes"

    id = Column(String(36), primary_key=True, default=generate_uuid_str)
    encounter_id = Column(String(36), ForeignKey("encounters.id", ondelete="CASCADE"), unique=True, nullable=False)
    
    subjective_provenance_json = Column(Text, nullable=False, default="[]")  # [{sentence, source_fact_ids[], from_template}]
    objective_provenance_json = Column(Text, nullable=False, default="[]")   # [{sentence, source_fact_ids[], from_template}]
    assessment_text = Column(Text, nullable=True)
    plan_text = Column(Text, nullable=True)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    # Relationships
    versions = relationship("SoapVersion", back_populates="soap_note", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<SoapNote enc={self.encounter_id} updated={self.updated_at}>"


class SoapVersion(Base):
    """
    Immutable signed clinical SOAP note snapshots.
    Every physician sign-off locks a new sequential version.
    """
    __tablename__ = "soap_versions"
    __table_args__ = (
        UniqueConstraint("soap_note_id", "version_no", name="uq_soap_version_no"),
    )

    id = Column(String(36), primary_key=True, default=generate_uuid_str)
    soap_note_id = Column(String(36), ForeignKey("soap_notes.id", ondelete="CASCADE"), nullable=False, index=True)
    version_no = Column(Integer, nullable=False)  # 1, 2, 3...
    snapshot_json = Column(Text, nullable=False)   # Complete frozen SOAP state JSON
    signed_by_doctor_id = Column(String(36), nullable=False)
    signed_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    fhir_bundle_id = Column(String(128), nullable=True)  # ABDM FHIR Composition ID

    # Relationships
    soap_note = relationship("SoapNote", back_populates="versions")

    def __repr__(self) -> str:
        return f"<SoapVersion note={self.soap_note_id} ver={self.version_no} doc={self.signed_by_doctor_id}>"

