"""
AcuMed Clinical Backend Service - Queue, SOAP & Audit Schemas
File: app/schemas/queue.py
"""

from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field
from app.schemas.vitals import VitalsCreate


class QueueItemResponse(BaseModel):
    """Clinical queue item on nurse board or doctor cockpit."""
    token_number: int
    encounter_id: str
    patient_id: str
    patient_name: str
    mrn: str
    age: int
    biological_sex: str
    department: str
    tier: str  # 'RED', 'ORANGE', 'YELLOW', 'GREEN'
    status: str
    waiting_minutes: int
    chief_complaint: Optional[str] = None
    pain_score: int = 0
    is_emergency: bool = False
    vitals: Optional[VitalsCreate] = None
    arrived_at: datetime


class SoapItem(BaseModel):
    """Atomic line in Subjective or Objective section."""
    sentence: str
    source_fact_ids: List[str] = []
    from_template: bool = False


class SoapDraftUpdate(BaseModel):
    """Payload to update working draft clinical note."""
    subjective: List[SoapItem] = []
    objective: List[SoapItem] = []
    assessment_text: Optional[str] = None
    plan_text: Optional[str] = None


class SoapSignRequest(BaseModel):
    """Physician sign-off payload."""
    confirmed_ddi_overrides: List[str] = []
    doctor_signature_notes: Optional[str] = None


class SoapResponse(BaseModel):
    """Clinical note response."""
    soap_note_id: str
    encounter_id: str
    subjective: List[SoapItem]
    objective: List[SoapItem]
    assessment_text: Optional[str]
    plan_text: Optional[str]
    latest_version_no: int
    updated_at: datetime


class AuditLogEntryResponse(BaseModel):
    """Audit ledger entry response."""
    id: int
    actor_user_id: Optional[str]
    actor_role: str
    action: str
    resource_type: str
    resource_id: str
    metadata: Optional[Dict[str, Any]] = None
    prev_hash: str
    row_hash: str
    created_at: datetime


class AuditVerificationResult(BaseModel):
    """Cryptographic audit chain verification result."""
    total_entries: int
    is_valid: bool
    corrupted_at_id: Optional[int] = None
    head_hash: Optional[str] = None
    verified_at: datetime

