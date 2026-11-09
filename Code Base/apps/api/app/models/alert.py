"""
AcuMed Clinical Backend Service - Alert Model
File: app/models/alert.py
"""

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from app.core.database import Base
from app.models.base import generate_uuid_str, utc_now


class Alert(Base):
    """
    Emergency sirens, clinical red-flags, and fair-waiting escalation alerts.
    Broadcast across nurse station boards and doctor cockpits.
    """
    __tablename__ = "alerts"

    id = Column(String(36), primary_key=True, default=generate_uuid_str)
    encounter_id = Column(String(36), ForeignKey("encounters.id", ondelete="CASCADE"), nullable=False, index=True)
    alert_type = Column(String(32), nullable=False)  # 'RED_FLAG', 'OVERDUE', 'DETERIORATION', 'SAFETY'
    department = Column(String(80), nullable=False, default="General OPD")
    token_number = Column(Integer, nullable=False)
    message = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    
    acknowledged_by = Column(String(36), nullable=True)  # Staff User ID
    acknowledged_at = Column(DateTime(timezone=True), nullable=True)

    def __repr__(self) -> str:
        return f"<Alert type={self.alert_type} token={self.token_number} ack={self.acknowledged_at is not None}>"

