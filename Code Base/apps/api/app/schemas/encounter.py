"""
AcuMed Clinical Backend Service - Encounter & Intake Schemas
File: app/schemas/encounter.py
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field
from app.schemas.patient import PatientCreate, PatientResponse


class EncounterCreate(BaseModel):
    """Encounter creation schema."""
    patient_id: str
    department: str = "General Medicine"
    chief_complaint: Optional[str] = None
    pain_score: int = Field(0, ge=0, le=10)
    is_proxy: bool = False
    proxy_relationship: Optional[str] = None
    is_emergency: bool = False


class EncounterResponse(BaseModel):
    """Encounter record response."""
    model_config = ConfigDict(from_attributes=True)

    id: str
    patient_id: str
    token_number: int
    department: str
    status: str
    current_triage_tier: str
    pain_score: int
    is_emergency: bool
    is_proxy: bool
    proxy_relationship: Optional[str] = None
    arrived_at: datetime
    patient: Optional[PatientResponse] = None


class IntakeSubmissionRequest(BaseModel):
    """
    Complete 12-Step Kiosk Intake Submission payload.
    Captures patient registration, complaints, pain score, voice story, and emergency flags.
    """
    patient: PatientCreate
    chief_complaint: str = Field(..., min_length=2)
    complaint_title: Optional[str] = None
    duration: Optional[str] = Field("DAYS", pattern="^(TODAY|DAYS|WEEKS)$")
    voice_transcript: Optional[str] = None
    pain_score: int = Field(0, ge=0, le=10)
    is_proxy: bool = False
    proxy_relationship: Optional[str] = None
    is_emergency: bool = False
    emergency_rule: Optional[str] = None


class IntakeResponse(BaseModel):
    """Response returned upon completing kiosk intake."""
    encounter_id: str
    patient_id: str
    token_number: int
    mrn: str
    department: str
    triage_tier: str
    queue_position: int
    estimated_wait_minutes: int
    arrived_at: datetime
