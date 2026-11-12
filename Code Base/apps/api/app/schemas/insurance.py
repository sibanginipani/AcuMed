"""
AcuMed Clinical Backend Service - Insurance Pydantic Schemas
File: app/schemas/insurance.py
"""

from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class FamilyMember(BaseModel):
    name: str
    relation: str  # 'Self', 'Spouse', 'Son', 'Daughter', 'Mother', 'Father'
    age: int
    gender: str
    is_eligible: bool = True
    extended_limit: Optional[float] = None


class InsuranceClaimItem(BaseModel):
    id: str
    claim_number: str
    treatment_name: str
    package_code: str
    department: str
    attending_doctor: str
    claimed_amount: float
    approved_amount: float
    out_of_pocket_copay: float = 0.0
    status: str  # 'SUBMITTED', 'DESK_VERIFIED', 'DOCTOR_APPROVED', 'SETTLED', 'REJECTED'
    swasthya_mitra_notes: Optional[str] = None
    created_at: str
    updated_at: str


class InsurancePolicyItem(BaseModel):
    id: str
    scheme_type: str  # 'BSKY', 'PMJAY', 'PRIVATE', 'EMERGENCY_RELIEF'
    scheme_name: str
    policy_number: str
    card_number: str
    beneficiary_name: str
    family_head_name: Optional[str] = None
    family_id: Optional[str] = None
    abha_number: Optional[str] = None
    total_annual_cover: float
    remaining_balance: float
    is_female_head_extended: bool = False
    status: str
    empanelled_facility: str
    valid_until: str
    claims: List[InsuranceClaimItem] = []
    family_members: List[FamilyMember] = []


class InsuranceStatusResponse(BaseModel):
    patient_id: str
    patient_name: str
    active_token: Optional[int] = None
    has_active_insurance: bool
    primary_policy: Optional[InsurancePolicyItem] = None
    all_policies: List[InsurancePolicyItem] = []
    pending_preauth_count: int = 0
    recent_claims: List[InsuranceClaimItem] = []


class VerifyEligibilityRequest(BaseModel):
    identifier: str = Field(..., description="Card number, Ration Card Number, or ABHA ID")
    scheme_type: str = Field("BSKY", description="BSKY, PMJAY, PRIVATE, or EMERGENCY_RELIEF")
    phone: Optional[str] = None
    date_of_birth: Optional[str] = None


class VerifyEligibilityResponse(BaseModel):
    is_eligible: bool
    scheme_type: str
    scheme_name: str
    beneficiary_name: str
    family_head_name: str
    family_id: str
    card_number: str
    total_annual_cover: float
    remaining_balance: float
    extended_women_cover: float = 1000000.0
    valid_until: str
    empanelled_facility: str = "District Hospital, Kendrapara"
    family_members: List[FamilyMember] = []
    message: str


class ApplyPreAuthRequest(BaseModel):
    scheme_type: str = Field("BSKY", description="BSKY, PMJAY, or PRIVATE")
    card_number: str
    encounter_id: Optional[str] = None
    token_number: Optional[int] = 24
    treatment_name: Optional[str] = "General Medicine OPD & Diagnostic Evaluation"
    package_code: Optional[str] = "OD-MED-042"
    estimated_cost: Optional[float] = 850.0
    signature_data: Optional[str] = None  # Base64 signature stroke or consent flag


class ApplyPreAuthResponse(BaseModel):
    success: bool
    claim_number: str
    status: str
    approved_amount: float
    out_of_pocket: float = 0.0
    treatment_name: str
    package_code: str
    desk_name: str = "Swasthya Mitra Helpdesk Counter 2"
    queue_wait_minutes: int = 4
    message: str


class CardScanResponse(BaseModel):
    success: bool
    scheme_type: str
    card_number: str
    beneficiary_name: str
    family_head_name: str
    family_id: str
    confidence: float
    raw_text: str
    message: str


class TreatmentPackage(BaseModel):
    code: str
    name: str
    category: str
    is_100_percent_cashless: bool = True
    standard_rate: float
    hospital_tier: str = "District Hospital (Secondary Care)"
    description: str

