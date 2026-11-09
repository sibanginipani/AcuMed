"""
AcuMed Clinical Backend Service - Clinical Fact Registry Model
File: app/models/clinical_fact.py
"""

from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, String, Text
from app.core.database import Base
from app.models.base import generate_uuid_str, utc_now


class ClinicalFact(Base):
    """
    Atomic Clinical Fact Registry.
    Every subjective or objective detail collected via kiosk touch cards,
    body map, voice transcription, vitals, or OCR documents is stored here.
    Guarantees full provenance for doctor SOAP generation.
    """
    __tablename__ = "clinical_facts"

    id = Column(String(36), primary_key=True, default=generate_uuid_str)
    encounter_id = Column(String(36), ForeignKey("encounters.id", ondelete="CASCADE"), nullable=False, index=True)
    patient_id = Column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), nullable=False, index=True)
    
    source_type = Column(
        String(32),
        nullable=False,
    )  # 'TOUCH_CARD', 'BODY_MAP', 'PAIN_SCALE', 'VOICE_EXTRACTED', 'OCR_DOCUMENT', 'NURSE_VITALS', 'PROXY'
    
    fact_category = Column(
        String(32),
        nullable=False,
    )  # 'SYMPTOM', 'ONSET', 'DURATION', 'SEVERITY', 'PAST_CONDITION', 'MEDICATION', 'ALLERGY', 'LAB_RESULT', 'VITAL_SIGN'
    
    snomed_or_loinc_code = Column(String(32), nullable=True)
    display_name = Column(String(200), nullable=False)
    raw_value = Column(Text, nullable=False)
    numeric_value = Column(Float, nullable=True)
    unit = Column(String(32), nullable=True)
    
    is_negated = Column(Boolean, default=False, nullable=False)
    is_red_flag_relevant = Column(Boolean, default=False, nullable=False)
    confidence = Column(Float, default=1.0, nullable=False)
    clinician_verified = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    def __repr__(self) -> str:
        return f"<ClinicalFact cat={self.fact_category} name={self.display_name} val={self.raw_value}>"

