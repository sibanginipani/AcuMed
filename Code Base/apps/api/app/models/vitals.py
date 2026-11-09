"""
AcuMed Clinical Backend Service - Objective Vitals Log Model
File: app/models/vitals.py
"""

from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String
from app.core.database import Base
from app.models.base import generate_uuid_str, utc_now


class VitalsLog(Base):
    """
    Objective physiological vitals recorded by triage nurse or clinical staff.
    Triggers Stage-2 MTS triage tier recalculation.
    """
    __tablename__ = "vitals_logs"

    id = Column(String(36), primary_key=True, default=generate_uuid_str)
    encounter_id = Column(String(36), ForeignKey("encounters.id", ondelete="CASCADE"), nullable=False, index=True)
    recorded_by = Column(String(36), nullable=False)  # Staff User ID
    
    spo2_percent = Column(Float, nullable=True)          # Oxygen saturation (%)
    systolic_bp = Column(Integer, nullable=True)         # Systolic blood pressure (mmHg)
    diastolic_bp = Column(Integer, nullable=True)        # Diastolic blood pressure (mmHg)
    heart_rate_bpm = Column(Integer, nullable=True)      # Pulse rate (BPM)
    resp_rate_cpm = Column(Integer, nullable=True)       # Respiratory rate (breaths/min)
    temp_celsius = Column(Float, nullable=True)          # Body temperature (°C)
    blood_glucose_mg_dl = Column(Float, nullable=True)   # Random blood sugar / GRBS (mg/dL)
    weight_kg = Column(Float, nullable=True)             # Weight in kg
    recorded_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    def __repr__(self) -> str:
        return f"<VitalsLog BP={self.systolic_bp}/{self.diastolic_bp} SpO2={self.spo2_percent}% HR={self.heart_rate_bpm}>"

