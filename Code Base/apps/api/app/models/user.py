"""
AcuMed Clinical Backend Service - Staff User Model
File: app/models/user.py
"""

from sqlalchemy import Boolean, Column, DateTime, String
from app.core.database import Base
from app.models.base import generate_uuid_str, utc_now


class User(Base):
    """
    Hospital clinical staff profiles (Doctors, Nurses, Admins, IT/Compliance).
    Corresponds to PostgreSQL `users` table and Supabase `staff_profiles`.
    """
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=generate_uuid_str)
    staff_id = Column(String(50), unique=True, nullable=False, index=True)  # e.g., 'D-003', 'N-007'
    full_name = Column(String(150), nullable=False)
    role = Column(String(32), nullable=False, index=True)  # 'DOCTOR', 'NURSE', 'SENIOR_NURSE', 'ADMIN', 'VOLUNTEER', 'IT_COMPLIANCE'
    department = Column(String(80), nullable=False, default="General OPD")
    phone_hash = Column(String(128), unique=True, nullable=True)
    password_hash = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    def __repr__(self) -> str:
        return f"<User staff_id={self.staff_id} role={self.role} name={self.full_name}>"

