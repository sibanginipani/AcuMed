"""
AcuMed Clinical Backend Service - Vitals & Triage Schemas
File: app/schemas/vitals.py
"""

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field


class VitalsCreate(BaseModel):
    """Payload to log objective vitals."""
    spo2_percent: Optional[float] = Field(None, ge=40.0, le=100.0)
    systolic_bp: Optional[int] = Field(None, ge=40, le=300)
    diastolic_bp: Optional[int] = Field(None, ge=20, le=200)
    heart_rate_bpm: Optional[int] = Field(None, ge=20, le=250)
    resp_rate_cpm: Optional[int] = Field(None, ge=4, le=60)
    temp_celsius: Optional[float] = Field(None, ge=30.0, le=45.0)
    blood_glucose_mg_dl: Optional[float] = Field(None, ge=20.0, le=800.0)
    weight_kg: Optional[float] = Field(None, ge=1.0, le=300.0)


class VitalsResponse(VitalsCreate):
    """Vitals record response."""
    model_config = ConfigDict(from_attributes=True)

    id: str
    encounter_id: str
    recorded_by: str
    recorded_at: datetime


class TriageOverrideRequest(BaseModel):
    """Clinician tier override payload."""
    new_tier: str = Field(..., pattern="^(RED|ORANGE|YELLOW|GREEN)$")
    reason: str = Field(..., min_length=10, description="Mandatory clinical justification for override")


class TriageResponse(BaseModel):
    """Triage evaluation result response."""
    encounter_id: str
    stage: int
    calculated_tier: str
    final_assigned_tier: str
    fired_rules: List[str]
    is_overridden: bool
    evaluated_at: datetime
