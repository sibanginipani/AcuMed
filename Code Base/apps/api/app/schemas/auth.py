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

