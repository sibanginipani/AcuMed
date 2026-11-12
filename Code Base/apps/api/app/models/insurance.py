"""
AcuMed Clinical Backend Service - Insurance & Cashless Scheme Models
File: app/models/insurance.py

Models for:
- PatientInsurancePolicy (BSKY, Ayushman Bharat PM-JAY, Private TPA, Emergency Relief)
- InsuranceClaim (Pre-authorizations, Swasthya Mitra verification, cashless settlement)
"""

from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Index,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from app.core.database import Base
from app.models.base import generate_uuid_str, utc_now


class PatientInsurancePolicy(Base):
    """
    Patient Health Insurance Policy / Government Scheme Coverage Record.
    Anchors BSKY (Odisha), PM-JAY, Private Health Insurance, and Emergency Grants.
    """
    __tablename__ = "patient_insurance_policies"

    id = Column(String(36), primary_key=True, default=generate_uuid_str)
    patient_id = Column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), nullable=False, index=True)
    scheme_type = Column(String(32), nullable=False, default="BSKY")  # 'BSKY', 'PMJAY', 'PRIVATE', 'EMERGENCY_RELIEF'
    scheme_name = Column(String(128), nullable=False, default="Biju Swasthya Kalyan Yojana (BSKY)")
    policy_number = Column(String(64), nullable=False, index=True)
    card_number = Column(String(64), nullable=False)
    beneficiary_name = Column(String(128), nullable=False)
    family_head_name = Column(String(128), nullable=True)
    family_id = Column(String(64), nullable=True)
    abha_number = Column(String(32), nullable=True)
    
    total_annual_cover = Column(Float, nullable=False, default=500000.0)
    remaining_balance = Column(Float, nullable=False, default=475000.0)
    is_female_head_extended = Column(Boolean, default=False)  # Extended ₹10 Lakh in BSKY for female family members
    
    status = Column(String(32), nullable=False, default="ACTIVE")  # 'ACTIVE', 'PENDING_VERIFICATION', 'EXPIRED'
    empanelled_facility = Column(String(128), default="District Hospital, Kendrapara")
    valid_until = Column(String(32), default="31 Dec 2027")
    
    # JSON or metadata string for raw cards, TPA name, or eligibility notes
    policy_metadata = Column(Text, nullable=True)
    
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    # Relationships
    claims = relationship("InsuranceClaim", back_populates="policy", cascade="all, delete-orphan")

    __table_args__ = (
        Index("ix_patient_scheme", "patient_id", "scheme_type"),
    )


class InsuranceClaim(Base):
    """
    Pre-authorization & Cashless Settlement Record.
    Tracks Swasthya Mitra counter verification, doctor approval, and hospital billing waivers.
    """
    __tablename__ = "insurance_claims"

    id = Column(String(36), primary_key=True, default=generate_uuid_str)
    policy_id = Column(String(36), ForeignKey("patient_insurance_policies.id", ondelete="CASCADE"), nullable=False, index=True)
    patient_id = Column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), nullable=False, index=True)
    encounter_id = Column(String(36), ForeignKey("encounters.id", ondelete="SET NULL"), nullable=True, index=True)
    
    claim_number = Column(String(64), unique=True, nullable=False, index=True)
    treatment_name = Column(String(128), nullable=False)
    package_code = Column(String(32), nullable=False, default="OD-MED-042")
    department = Column(String(64), default="General Medicine OPD")
    attending_doctor = Column(String(128), default="Dr. Debi Prasad Jena, MD")
    
    claimed_amount = Column(Float, nullable=False, default=0.0)
    approved_amount = Column(Float, nullable=False, default=0.0)
    out_of_pocket_copay = Column(Float, nullable=False, default=0.0)
    
    status = Column(String(32), nullable=False, default="SUBMITTED")  # 'SUBMITTED', 'DESK_VERIFIED', 'DOCTOR_APPROVED', 'SETTLED', 'REJECTED'
    swasthya_mitra_notes = Column(Text, nullable=True)
    digital_signature_hash = Column(String(128), nullable=True)
    
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    # Relationships
    policy = relationship("PatientInsurancePolicy", back_populates="claims")

