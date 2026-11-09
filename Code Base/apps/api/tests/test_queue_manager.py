"""
Unit Tests for Fair Queue Priority Manager
File: tests/test_queue_manager.py
"""

from datetime import datetime, timedelta, timezone
from app.engine.queue_manager import QueueManager


def test_red_tier_always_higher_than_green_and_yellow():
    """RED tier must always score vastly higher than GREEN or YELLOW even with wait time."""
    now = datetime.now(timezone.utc)
    old_arrival = now - timedelta(minutes=180)  # 3 hours wait
    recent_arrival = now - timedelta(minutes=2)

    score_green_3hrs = QueueManager.calculate_priority_score("GREEN", old_arrival, now)
    score_red_2min = QueueManager.calculate_priority_score("RED", recent_arrival, now)

    assert score_red_2min > score_green_3hrs
    assert score_green_3hrs <= 999.0  # Green ceiling enforced


def test_green_tier_ceiling():
    """GREEN tier score must cap at 999 and never overtake YELLOW 1000."""
    now = datetime.now(timezone.utc)
    ancient_arrival = now - timedelta(minutes=5000)  # Over 3 days
    score_green = QueueManager.calculate_priority_score("GREEN", ancient_arrival, now)

    assert score_green == 999.0


def test_overdue_thresholds():
    """Orange patient waiting > 15 minutes must be flagged as overdue."""
    now = datetime.now(timezone.utc)
    arrival_20_min_ago = now - timedelta(minutes=20)
    arrival_5_min_ago = now - timedelta(minutes=5)

    assert QueueManager.is_overdue("ORANGE", arrival_20_min_ago, now) is True
    assert QueueManager.is_overdue("ORANGE", arrival_5_min_ago, now) is False

