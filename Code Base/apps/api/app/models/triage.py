"""
AcuMed Clinical Backend Service - Triage Evaluation Model
File: app/models/triage.py
"""

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from app.core.database import Base
from app.models.base import generate_uuid_str, utc_now


class TriageEvaluation(Base):
    """
    Deterministic Triage Decision Record.
    Records MTS Stage-1 (subjective symptoms) and Stage-2 (objective vitals)
    evaluations along with clinical overrides.
    """
    __tablename__ = "triage_evaluations"

    id = Column(String(36), primary_key=True, default=generate_uuid_str)
    encounter_id = Column(String(36), ForeignKey("encounters.id", ondelete="CASCADE"), nullable=False, index=True)
    stage = Column(Integer, nullable=False)  # 1 (Symptoms) or 2 (Vitals)
    calculated_tier = Column(String(16), nullable=False)  # 'RED', 'ORANGE', 'YELLOW', 'GREEN'
    final_assigned_tier = Column(String(16), nullable=False)
    fired_rules_json = Column(Text, nullable=False, default="[]")  # JSON array of rule IDs
    
    is_overridden = Column(Boolean, default=False, nullable=False)
    overridden_by = Column(String(36), nullable=True)  # Staff User ID
    override_reason = Column(Text, nullable=True)
    engine_error = Column(Boolean, default=False, nullable=False)
    evaluated_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    def __repr__(self) -> str:
        return f"<TriageEval stage={self.stage} calc={self.calculated_tier} final={self.final_assigned_tier}>"

