"""
AcuMed Clinical Backend Service - Patient Schemas
File: app/schemas/patient.py
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class PatientCreate(BaseModel):
    """Payload to register or update a patient."""
    full_name: str = Field(..., min_length=2, max_length=150)
    year_of_birth: int = Field(..., ge=1900, le=2026)
    biological_sex: str = Field("MALE", pattern="^(MALE|FEMALE|OTHER)$")
    phone: Optional[str] = Field(None, max_length=20)
    preferred_language: str = Field("en", pattern="^(en|or|hi)$")
    pin_code: Optional[str] = Field(None, max_length=10)
    abha_number: Optional[str] = Field(None, max_length=50)


class PatientResponse(BaseModel):
    """Patient record response."""
    model_config = ConfigDict(from_attributes=True)

    id: str
    mrn: str
    full_name: str
    age: int
    biological_sex: str
    phone: Optional[str] = None
    preferred_language: str
    abha_number: Optional[str] = None
    created_at: datetime
