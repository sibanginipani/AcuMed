"""
AcuMed Clinical Backend Service - Fair Queue Priority Manager
File: app/engine/queue_manager.py

Implements mathematical priority scoring with age-boosting and tier ceilings.
Ensures patients are served according to clinical acuity while preventing starvation
of long-waiting Green/Yellow patients.
"""

from datetime import datetime, timezone
from typing import Dict, List, Any


class QueueManager:
    """
    Mathematical Priority Queue Calculator.
    Score = BaseTierWeight + min(WaitingMinutes, TierCeilingDelta)
    """

    BASE_WEIGHTS = {
        "RED": 100_000,
        "ORANGE": 5_000,
        "YELLOW": 1_000,
        "GREEN": 100,
    }

    # Strict ceilings to prevent a lower tier from ever overtaking a higher clinical tier
    TIER_CEILINGS = {
        "GREEN": 999,       # Max Green score is 999 (cannot reach Yellow 1000)
        "YELLOW": 4_999,    # Max Yellow score is 4999 (cannot reach Orange 5000)
        "ORANGE": 99_999,   # Max Orange score is 99999 (cannot reach Red 100000)
        "RED": 10_000_000,  # Red has no ceiling
    }

    OVERDUE_MINUTES = {
        "RED": 0,       # Immediately overdue
        "ORANGE": 15,   # Must be seen within 15 min
        "YELLOW": 60,   # Must be seen within 60 min
        "GREEN": 120,   # Target within 120 min
    }

    @classmethod
    def calculate_priority_score(
        cls,
        tier: str,
        arrived_at: datetime,
        now: datetime | None = None,
    ) -> float:
        """
        Calculates priority sorting score.
        Higher score = higher queue position (served earlier).
        """
        current_time = now or datetime.now(timezone.utc)
        if arrived_at.tzinfo is None:
            arrived_at = arrived_at.replace(tzinfo=timezone.utc)
        
        elapsed_minutes = max(0.0, (current_time - arrived_at).total_seconds() / 60.0)
        base = cls.BASE_WEIGHTS.get(tier.upper(), 100)
        ceiling = cls.TIER_CEILINGS.get(tier.upper(), 999)

        # Raw score with +1 per elapsed minute
        raw_score = base + elapsed_minutes
        return min(raw_score, float(ceiling))

    @classmethod
    def is_overdue(cls, tier: str, arrived_at: datetime, now: datetime | None = None) -> bool:
        """Determines if a patient has exceeded maximum clinically acceptable wait time."""
        current_time = now or datetime.now(timezone.utc)
        if arrived_at.tzinfo is None:
            arrived_at = arrived_at.replace(tzinfo=timezone.utc)
        
        elapsed_minutes = max(0.0, (current_time - arrived_at).total_seconds() / 60.0)
        threshold = cls.OVERDUE_MINUTES.get(tier.upper(), 120)
        return elapsed_minutes > threshold

    @classmethod
    def sort_queue(cls, items: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Sorts a list of queue items descending by priority score.
        """
        now = datetime.now(timezone.utc)
        return sorted(
            items,
            key=lambda x: cls.calculate_priority_score(
                tier=x.get("tier", "GREEN"),
                arrived_at=x.get("arrived_at", now),
                now=now,
            ),
            reverse=True,
        )

