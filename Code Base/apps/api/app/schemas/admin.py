"""
AcuMed Clinical Backend Service - Administrator & Operations Schemas
File: app/schemas/admin.py

Pydantic V2 data contracts for:
- Live OPD footfall analytics & executive KPI metrics
- Multi-district Odisha geographic distribution
- 3-Chamber live flow and utilization gauges
- BSKY cashless claims and auto-preauthorization metrics
- Real-time syndromic outbreak surveillance reports
"""

from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class DistrictDistributionItem(BaseModel):
    district: str = Field(..., description="Odisha District name (e.g. Kendrapara, Cuttack, Jajpur)")
    count: int = Field(..., description="Number of registered patients from this district")
    percentage: float = Field(..., description="Percentage of total patient footfall")
    status: Optional[str] = Field(default="NORMAL", description="Epidemiological surveillance status")


class ChamberMetricItem(BaseModel):
    chamber_id: str = Field(..., description="Chamber identifier (e.g. CH-01)")
    name: str = Field(..., description="Chamber name")
    title: Optional[str] = Field(default=None, description="Display title for UI")
    doctor: str = Field(..., description="Attending physician and credentials")
    specialty: Optional[str] = Field(default=None, description="Clinical specialty")
    active_load: int = Field(..., description="Current active patient load")
    capacity: int = Field(..., description="Maximum chamber bed/chair capacity")
    utilization_pct: float = Field(..., description="Current utilization percentage")
    status: str = Field(default="OPTIMAL", description="Status: ACTIVE, OPTIMAL, HIGH")
    avg_stabilization_time_min: Optional[float] = Field(default=None, description="Avg stabilization time in minutes (Chamber 1)")
    stat_ecg_count: Optional[int] = Field(default=None, description="Stat ECG count (Chamber 1)")
    ncd_followups: Optional[int] = Field(default=None, description="NCD/HTN/T2D follow-up count (Chamber 2)")
    bsky_replenishment_count: Optional[int] = Field(default=None, description="BSKY medicine replenishment count (Chamber 2)")
    consultation_velocity_per_hr: Optional[float] = Field(default=None, description="Consultation velocity in patients/hr (Chamber 3)")
    queue_depth: Optional[int] = Field(default=None, description="Queue depth / waiting count (Chamber 3)")
    metrics: Dict[str, Any] = Field(default_factory=dict, description="Detailed chamber operational metrics")


class BskyMetrics(BaseModel):
    total_claims_auto_approved: int = Field(..., description="Total BSKY cashless claims auto-approved")
    amount_authorized: float = Field(..., description="Total financial assistance amount authorized in INR")
    total_preauth_amount: Optional[float] = Field(default=None, description="Total pre-authorization value in INR")
    formatted_amount: Optional[str] = Field(default=None, description="Formatted INR currency string")
    active_beneficiaries_today: Optional[int] = Field(default=None, description="Number of active BSKY beneficiaries today")
    auto_approval_rate_pct: Optional[float] = Field(default=98.5, description="Auto-preauthorization approval percentage")
    scheme_name: Optional[str] = Field(default="Biju Swasthya Kalyan Yojana (BSKY)", description="Government cashless scheme name")
    preauth_status: Optional[str] = Field(default="INSTANT_CASHLESS_ACTIVE", description="Pre-authorization engine status")
    currency: Optional[str] = Field(default="INR", description="Currency code")


class AdminFootfallSummary(BaseModel):
    registered_today: int = Field(..., description="Total patients registered today")
    seen_by_care_team: int = Field(..., description="Total patients seen and completed by care team")
    currently_waiting: int = Field(..., description="Patients currently waiting in queue")
    median_wait_minutes: float = Field(..., description="Median waiting time in minutes")


class AdminTierMetric(BaseModel):
    count: int = Field(..., description="Total patients in this acuity tier")
    mean_wait_min: float = Field(..., description="Mean waiting time in minutes")


class AdminTiers(BaseModel):
    red: AdminTierMetric
    orange: AdminTierMetric
    yellow: AdminTierMetric
    green: AdminTierMetric


class HourlyArrivalItem(BaseModel):
    time: str = Field(..., description="Time interval (e.g. 08:30)")
    count: int = Field(..., description="Patient arrivals count")
    height: str = Field(..., description="Relative CSS height percentage")
    isPeak: Optional[bool] = Field(default=False, description="Whether this slot is peak arrival period")


class AdminFootfallResponse(BaseModel):
    status: str = Field(default="OPERATIONAL", description="Service operational status")
    facility: str = Field(default="District Hospital, Kendrapara", description="Healthcare facility name")
    shift: str = Field(default="Morning shift", description="Active OPD shift")
    timestamp: str = Field(..., description="ISO 8601 UTC timestamp")
    selected_district: Optional[str] = Field(default=None, description="Selected Odisha district filter")
    summary: AdminFootfallSummary
    tiers: AdminTiers
    hourly_arrivals: List[HourlyArrivalItem]
    departments: Dict[str, int]
    district_distribution: List[Dict[str, Any]] = Field(
        default_factory=list,
        description="Patient footfall breakdown by Odisha district with counts and percentages",
    )
    chamber_utilization: Dict[str, Any] = Field(
        default_factory=dict,
        description="Live 3-chamber flow and utilization gauges",
    )
    bsky_metrics: Dict[str, Any] = Field(
        default_factory=dict,
        description="BSKY cashless claims auto-preauthorization metrics",
    )


class OutbreakSimulateRequest(BaseModel):
    syndrome_code: str = Field(default="ADD", description="Syndrome code: ADD, AFI, ARI, or AES")
    block_pincode: str = Field(default="754213", description="Odisha PIN code for Kendrapara block (e.g., 754213 Marshaghai)")
    case_count: int = Field(default=5, ge=1, le=50, description="Number of synthetic cluster cases to inject")


class OutbreakAlertItem(BaseModel):
    alert_id: str
    syndrome_code: str
    syndrome_name: str
    block_name: str
    case_count: int
    threshold: int
    risk_level: str
    action_plan: str
    icd10: str
    detected_at: str


class OutbreakBlockSummary(BaseModel):
    pin_code: str
    block_name: str
    status: str
    total_cases: int
    alerts_count: int
    phc_count: int


class OutbreakSurveillanceResponse(BaseModel):
    status: str = "SURVEILLANCE_ACTIVE"
    has_active_outbreak: bool
    critical_alerts_count: int
    total_alerts_count: int
    alerts: List[OutbreakAlertItem]
    blocks: List[OutbreakBlockSummary]
    simulated_events_active: int
    selected_district: Optional[str] = None
