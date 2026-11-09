"""
Unit Tests for Deterministic Triage Engine
File: tests/test_triage_scorer.py
"""

import pytest
from app.engine.triage_scorer import TriageScorer


def test_emergency_red_flag_triggers_red():
    """Emergency direct check-in must always trigger RED tier."""
    tier, rules = TriageScorer.evaluate_stage1_symptoms(
        chief_complaint="Chest discomfort",
        pain_score=8,
        is_emergency=True,
    )
    assert tier == TriageScorer.TIER_RED
    assert len(rules) >= 1
    assert "RF_EMERGENCY_DIRECT" in rules[0]


def test_acute_chest_pain_with_high_pain():
    """Crushing chest pain with pain score 9 must trigger RED tier (RF_ACS_01)."""
    tier, rules = TriageScorer.evaluate_stage1_symptoms(
        chief_complaint="Crushing chest pain radiating to left arm",
        pain_score=9,
    )
    assert tier == TriageScorer.TIER_RED
    assert any("RF_ACS_01" in r for r in rules)


def test_stroke_signs_trigger_red():
    """FAST neurological signs must trigger RED tier (RF_STROKE_01)."""
    tier, rules = TriageScorer.evaluate_stage1_symptoms(
        chief_complaint="Facial droop and arm weakness",
        pain_score=2,
    )
    assert tier == TriageScorer.TIER_RED
    assert any("RF_STROKE_01" in r for r in rules)


def test_snakebite_triggers_red():
    """Snakebite or acute envenomation must trigger RED tier."""
    tier, rules = TriageScorer.evaluate_stage1_symptoms(
        chief_complaint="Viper snakebite on right foot",
        pain_score=8,
    )
    assert tier == TriageScorer.TIER_RED
    assert any("RF_SNAKE_01" in r for r in rules)


def test_standard_fever_and_cough_triggers_green():
    """Mild fever and cough with pain score 2 must trigger standard GREEN tier."""
    tier, rules = TriageScorer.evaluate_stage1_symptoms(
        chief_complaint="Fever and cough for 3 days",
        pain_score=2,
        duration="DAYS",
    )
    assert tier == TriageScorer.TIER_GREEN


def test_stage2_vitals_escalation():
    """Low SpO2 (88%) must escalate a GREEN patient to RED."""
    vitals = {
        "spo2_percent": 88.0,
        "systolic_bp": 120,
        "heart_rate_bpm": 80,
    }
    tier, rules = TriageScorer.evaluate_stage2_vitals(
        base_tier=TriageScorer.TIER_GREEN,
        vitals=vitals,
    )
    assert tier == TriageScorer.TIER_RED
    assert any("VITAL_SPO2_CRITICAL" in r for r in rules)

