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
    password: Optional[str] = Field(None, description="Patient password or PIN")
    full_name: Optional[str] = Field(None, description="Patient full name")
    year_of_birth: Optional[int] = Field(None, description="Year of birth")
    biological_sex: Optional[str] = Field(None, description="Biological sex")
    preferred_language: Optional[str] = Field(None, description="Preferred language (en, or, hi)")
    token_number: Optional[int] = Field(None, description="Target hospital token number")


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
    village_or_block: Optional[str] = None
    bsky_card_no: Optional[str] = None
    abha_id: Optional[str] = None
    initial_password: Optional[str] = None


class PatientRegisterRequest(BaseModel):
    """Explicit patient registration payload for OPD and mobile portal."""
    full_name: str = Field(..., min_length=2, max_length=150, description="Patient full name")
    phone: str = Field(..., description="10-digit Indian mobile number")
    year_of_birth: int = Field(..., ge=1900, le=2026, description="Year of birth")
    biological_sex: str = Field("MALE", description="Biological sex (MALE, FEMALE, OTHER)")
    preferred_language: Optional[str] = Field("or", description="Preferred language (or, en, hi)")
    village_or_block: Optional[str] = Field("Kendrapara", description="Village or block name (e.g. Kendrapara, Pattamundai, Rajkanika)")
    bsky_card_no: Optional[str] = Field(None, description="BSKY card or ration card number")
    abha_id: Optional[str] = Field(None, description="Ayushman Bharat Health Account ID/Number")


class SendOtpRequest(BaseModel):
    """Request payload to trigger SMS OTP to patient's mobile."""
    phone: str = Field(..., description="10-digit Indian mobile number")


class SendOtpResponse(BaseModel):
    """OTP dispatch response."""
    status: str = Field("SUCCESS", description="Dispatch status")
    message: str = Field("OTP sent successfully", description="Status message")
    phone: str = Field(..., description="Target phone number")
    otp: Optional[str] = Field("4242", description="Simulated OTP code for sandbox")
    simulated_otp: Optional[str] = Field("4242", description="Simulated OTP code for sandbox")


class VerifyOtpRequest(BaseModel):
    """Request payload to verify received mobile OTP."""
    phone: str = Field(..., description="10-digit Indian mobile number")
    otp: str = Field(..., description="OTP code (e.g. '4242')")


class VerifyOtpResponse(BaseModel):
    """OTP verification response."""
    status: str = Field("SUCCESS", description="Verification status")
    message: str = Field("OTP verified successfully", description="Status message")
    phone: str = Field(..., description="Verified phone number")
    verified: bool = Field(True, description="Whether OTP was valid")
    is_registered: bool = Field(False, description="Whether this patient is registered in the hospital registry")



