"""
AcuMed Clinical Backend Service - Authentication Schemas
File: app/schemas/auth.py
"""

from typing import Optional
from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    """Staff authentication payload."""
    staff_id: str = Field(..., description="Staff clinical badge ID (e.g., 'D-003', 'N-007')")
    password: str = Field(..., min_length=4, description="Staff credentials password")


class TokenResponse(BaseModel):
    """JWT bearer token response."""
    access_token: str
    token_type: str = "bearer"
    role: str
    full_name: str
    staff_id: str
    department: str
    expires_in: int


class UserProfileResponse(BaseModel):
    """Staff profile information response."""
    id: str
    staff_id: str
    full_name: str
    role: str
    department: str
    is_active: bool


class PatientLoginRequest(BaseModel):
    """Patient mobile sign-in or quick authentication payload."""
    phone: str = Field(..., description="10-digit Indian mobile number")
    full_name: Optional[str] = Field("Anil Pradhan", description="Patient full name")
    year_of_birth: Optional[int] = Field(1968, description="Year of birth")
    biological_sex: Optional[str] = Field("MALE", description="Biological sex")
    preferred_language: Optional[str] = Field("en", description="Preferred language (en, or, hi)")
    token_number: Optional[int] = Field(24, description="Target hospital token number")


class PatientLoginResponse(BaseModel):
    """Authenticated patient session response."""
    patient_id: str
    encounter_id: str
    token_number: int
    mrn: str
    full_name: str
    phone: str
    age: int
    sex: str
    preferred_language: str
    department: str
    status: str
    triage_tier: str
    access_token: str


