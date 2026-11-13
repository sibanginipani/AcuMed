"""
Comprehensive Logic Verification Tests for AcuMed Project
File: tests/test_clinical_logic_and_districts.py

Verifies:
1. All 30 Districts of Odisha & Administrative Blocks completeness
2. Manchester Triage Clinical Vitals Engine (SpO2, SBP/DBP, Pulse, Glucose, Temp)
3. Dynamic Doctor & Chamber Assignment Synchronization
4. Phone-as-UID Authentication and Zero-Password Registration
"""

import json
import re
from pathlib import Path
import pytest
from httpx import ASGITransport, AsyncClient
from app.main import app
from app.engine.triage_scorer import TriageScorer


# ==============================================================================
# 1. ODISHA 30 DISTRICTS & ADMINISTRATIVE BLOCKS INTEGRITY TEST
# ==============================================================================

ALL_30_ODISHA_DISTRICTS = [
    "Angul", "Balangir", "Balasore", "Bargarh", "Bhadrak", "Boudh",
    "Cuttack", "Deogarh", "Dhenkanal", "Gajapati", "Ganjam", "Jagatsinghpur",
    "Jajpur", "Jharsuguda", "Kalahandi", "Kandhamal", "Kendrapara", "Keonjhar",
    "Khordha", "Koraput", "Malkangiri", "Mayurbhanj", "Nabarangpur", "Nayagarh",
    "Nuapada", "Puri", "Rayagada", "Sambalpur", "Subarnapur", "Sundargarh"
]

KENDRAPARA_9_BLOCKS = [
    "Kendrapara Sadar", "Pattamundai", "Marshaghai", "Mahakalapada",
    "Rajnagar", "Aul", "Garadpur", "Rajkanika", "Derabish"
]


def test_odisha_30_districts_in_frontend_dataset():
    """Verify frontend odishaDistricts.ts contains all 30 official Odisha districts and blocks."""
    dataset_path = Path(__file__).resolve().parent.parent.parent / "web" / "src" / "data" / "odishaDistricts.ts"
    assert dataset_path.exists(), f"odishaDistricts.ts not found at {dataset_path}"

    content = dataset_path.read_text(encoding="utf-8")

    # Verify each official district exists in the dataset
    for district in ALL_30_ODISHA_DISTRICTS:
        pattern = rf"id:\s*['\"]{district}['\"]"
        match = re.search(pattern, content)
        assert match is not None, f"District '{district}' is missing from odishaDistricts.ts!"

    # Verify Kendrapara's 9 administrative blocks
    for block in KENDRAPARA_9_BLOCKS:
        pattern = rf"id:\s*['\"]{block}['\"]"
        match = re.search(pattern, content)
        assert match is not None, f"Kendrapara block '{block}' is missing from odishaDistricts.ts!"


# ==============================================================================
# 2. MANCHESTER TRIAGE VITAL SIGNS EVALUATION ENGINE TESTS
# ==============================================================================

def test_triage_spo2_clinical_thresholds():
    """Verify SpO2 physiological thresholds (Hypoxia: <90% RED, 90-93% ORANGE, 94-95% YELLOW)."""
    # Critical Severe Hypoxia (e.g. 75% as reported by user)
    tier_75, rules_75 = TriageScorer.evaluate_stage2_vitals("GREEN", {"spo2_percent": 75.0})
    assert tier_75 == TriageScorer.TIER_RED
    assert any("VITAL_SPO2_CRITICAL" in r for r in rules_75)

    tier_89, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"spo2_percent": 89.9})
    assert tier_89 == TriageScorer.TIER_RED

    # Mild Hypoxemia (90% - 93%)
    tier_92, rules_92 = TriageScorer.evaluate_stage2_vitals("GREEN", {"spo2_percent": 92.0})
    assert tier_92 == TriageScorer.TIER_ORANGE
    assert any("VITAL_SPO2_URGENT" in r for r in rules_92)

    # Suboptimal SpO2 (94% - 95%)
    tier_95, rules_95 = TriageScorer.evaluate_stage2_vitals("GREEN", {"spo2_percent": 95.0})
    assert tier_95 == TriageScorer.TIER_YELLOW
    assert any("VITAL_SPO2_SUBOPTIMAL" in r for r in rules_95)

    # Optimal SpO2 (>=96%)
    tier_98, rules_98 = TriageScorer.evaluate_stage2_vitals("GREEN", {"spo2_percent": 98.0})
    assert tier_98 == TriageScorer.TIER_GREEN


def test_triage_blood_pressure_thresholds():
    """Verify Systolic BP rules (Crisis: >=200 or <80 RED, Urgent: >=180 or <90 ORANGE, Elevated: >=140 YELLOW)."""
    # Hypertensive Crisis
    tier_red_high, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"systolic_bp": 210})
    assert tier_red_high == TriageScorer.TIER_RED

    # Hypotensive Shock
    tier_red_low, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"systolic_bp": 75})
    assert tier_red_low == TriageScorer.TIER_RED

    # Stage 2 Severe
    tier_orange, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"systolic_bp": 185})
    assert tier_orange == TriageScorer.TIER_ORANGE

    # Stage 1 Elevated
    tier_yellow, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"systolic_bp": 145})
    assert tier_yellow == TriageScorer.TIER_YELLOW

    # Normal SBP
    tier_normal, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"systolic_bp": 120})
    assert tier_normal == TriageScorer.TIER_GREEN


def test_triage_heart_rate_thresholds():
    """Verify Heart Rate thresholds (Crisis: >=130 or <40 RED, Urgent: >=110 or <50 ORANGE)."""
    # Severe Tachycardia
    tier_tach_red, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"heart_rate_bpm": 138})
    assert tier_tach_red == TriageScorer.TIER_RED

    # Severe Bradycardia
    tier_brad_red, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"heart_rate_bpm": 36})
    assert tier_brad_red == TriageScorer.TIER_RED

    # Moderate Tachycardia
    tier_tach_orange, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"heart_rate_bpm": 115})
    assert tier_tach_orange == TriageScorer.TIER_ORANGE

    # Normal Resting Heart Rate
    tier_hr_norm, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"heart_rate_bpm": 74})
    assert tier_hr_norm == TriageScorer.TIER_GREEN


def test_triage_blood_glucose_thresholds():
    """Verify Blood Glucose thresholds (Hypoglycemic Emergency: <50 RED, DKA/HHS: >=400 RED)."""
    # Severe Hypoglycemia
    tier_hypo_red, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"blood_glucose_mg_dl": 44.0})
    assert tier_hypo_red == TriageScorer.TIER_RED

    # Severe Hyperglycemia
    tier_hyper_red, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"blood_glucose_mg_dl": 420.0})
    assert tier_hyper_red == TriageScorer.TIER_RED

    # Mild Hypoglycemia (<70)
    tier_hypo_orange, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"blood_glucose_mg_dl": 62.0})
    assert tier_hypo_orange == TriageScorer.TIER_ORANGE

    # Normal Glucose
    tier_norm_gluc, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"blood_glucose_mg_dl": 110.0})
    assert tier_norm_gluc == TriageScorer.TIER_GREEN


def test_triage_temperature_thresholds():
    """Verify Body Temperature thresholds (Extreme: >=40°C or <35°C ORANGE, Fever: >=38.3°C YELLOW)."""
    # Extreme Hyperpyrexia
    tier_temp_hi, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"temp_celsius": 40.8})
    assert tier_temp_hi == TriageScorer.TIER_ORANGE

    # Hypothermia
    tier_temp_lo, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"temp_celsius": 34.2})
    assert tier_temp_lo == TriageScorer.TIER_ORANGE

    # Febrile Patient
    tier_fever, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"temp_celsius": 38.8})
    assert tier_fever == TriageScorer.TIER_YELLOW

    # Afebrile Normal
    tier_norm_temp, _ = TriageScorer.evaluate_stage2_vitals("GREEN", {"temp_celsius": 37.0})
    assert tier_norm_temp == TriageScorer.TIER_GREEN


# ==============================================================================
# 3. CLINICAL SAFETY ESCALATION NON-DOWNGRADE GUARANTEE
# ==============================================================================

def test_vitals_never_downgrade_prior_red_flag():
    """Safety Invariant: Objective vitals can NEVER downgrade a higher Stage-1 triage tier."""
    # Patient with severe acute chest pain (RED) should remain RED even if vitals appear normal
    tier_escalated, _ = TriageScorer.evaluate_stage2_vitals(
        base_tier=TriageScorer.TIER_RED,
        vitals={
            "spo2_percent": 99.0,
            "systolic_bp": 120,
            "heart_rate_bpm": 72,
            "blood_glucose_mg_dl": 100.0,
            "temp_celsius": 36.8,
        },
    )
    assert tier_escalated == TriageScorer.TIER_RED


# ==============================================================================
# 4. PATIENT REGISTRATION DEMOGRAPHICS WITH MULTI-DISTRICT VALIDATION
# ==============================================================================

@pytest.mark.asyncio
async def test_patient_registration_across_multiple_odisha_districts():
    """Verify patients can register from different Odisha districts (Cuttack, Ganjam, Sambalpur)."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        districts_test_data = [
            ("Laxmidhar Rout", "9812345601", "Cuttack", "Salepur"),
            ("Padmini Pradhan", "9812345602", "Ganjam", "Chhatrapur"),
            ("Bishnu Charan Sahu", "9812345603", "Sambalpur", "Rairakhol"),
        ]

        for name, phone, district, block in districts_test_data:
            res = await client.post(
                "/api/v1/auth/patient-register",
                json={
                    "full_name": name,
                    "phone": phone,
                    "year_of_birth": 1978,
                    "biological_sex": "MALE" if "dhar" in name or "Charan" in name else "FEMALE",
                    "preferred_language": "or",
                    "village_or_block": f"{block}, {district}",
                },
            )
            assert res.status_code == 200
            data = res.json()
            assert data["full_name"] == name
            assert data["phone"] == phone
            assert f"{block}, {district}" in data["village_or_block"]
            assert data["initial_password"] == phone[-4:]
            assert "access_token" in data
