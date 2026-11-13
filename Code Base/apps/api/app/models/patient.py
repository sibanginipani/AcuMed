"""
AcuMed Clinical Backend Service - Patient Model
File: app/models/patient.py
"""

from sqlalchemy import Column, DateTime, Integer, String
from app.core.database import Base
from app.models.base import generate_uuid_str, utc_now


class Patient(Base):
    """
    Patient master registry for District Hospital, Kendrapara.
    Compliant with DPDP Act 2023 & Ayushman Bharat Digital Mission (ABDM).
    """
    __tablename__ = "patients"

    id = Column(String(36), primary_key=True, default=generate_uuid_str)
    mrn = Column(String(40), unique=True, nullable=False, index=True)  # Medical Record Number (e.g. 'MED-GM-024')
    full_name = Column(String(150), nullable=False)
    phone = Column(String(20), nullable=True, index=True)
    phone_search_hmac = Column(String(64), nullable=True, index=True)
    abha_number = Column(String(50), nullable=True)  # Ayushman Bharat Health Account
    abha_address = Column(String(100), nullable=True)  # e.g., 'anil.pradhan@abdm'
    year_of_birth = Column(Integer, nullable=False)
    biological_sex = Column(String(16), nullable=False)  # 'MALE', 'FEMALE', 'OTHER'
    preferred_language = Column(String(10), nullable=False, default="en")  # 'en', 'or', 'hi'
    pin_code = Column(String(10), nullable=True)
    village_or_block = Column(String(100), nullable=True)
    bsky_card_no = Column(String(64), nullable=True)
    password_hash = Column(String(255), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    @property
    def age(self) -> int:
        """Calculates current approximate patient age from birth year."""
        current_year = utc_now().year
        return max(0, current_year - self.year_of_birth)

    def __repr__(self) -> str:
        return f"<Patient mrn={self.mrn} name={self.full_name} age={self.age}>"

