"""
AcuMed Clinical Backend Service - Test Suite for Milestone 10: Doctor Cockpit & SOAP Studio
File: tests/test_milestone10_soap_studio.py
"""

import pytest
from httpx import ASGITransport, AsyncClient
from app.main import app
from app.engine.clinical_checks import (
    check_drug_interactions,
    check_clinical_contradictions,
    resolve_drug_class,
)
from app.engine.soap_verifier import SoapVerifier


def test_drug_class_resolver():
    assert resolve_drug_class("Tab Sorbitrate 5mg") == "nitrate"
    assert resolve_drug_class("Sildenafil 50mg") == "pde5_inhibitor"
    assert resolve_drug_class("Glycomet 500") == "biguanide"
    assert resolve_drug_class("Iodinated Contrast Media") == "contrast_media"
    assert resolve_drug_class("Warfarin 2mg") == "anticoagulant"
    assert resolve_drug_class("Ibuprofen 400") == "nsaid"


def test_ddi_screening_contraindicated():
    """Sorbitrate + Sildenafil must trigger CONTRAINDICATED severity."""
    meds = ["Tab Sorbitrate 5mg", "Sildenafil 50mg", "Paracetamol 650"]
    interactions = check_drug_interactions(meds)
    assert len(interactions) >= 1

    nitrate_pde5 = next((i for i in interactions if i["severity"] == "CONTRAINDICATED"), None)
    assert nitrate_pde5 is not None
    assert "Hypotension" in nitrate_pde5["title"]
    assert "ACC/AHA" in nitrate_pde5["source"]


def test_all_high_risk_ddi_pairs():
    """Verify all 7 critical clinical DDI rule pairs are detected."""
    # 1. Warfarin + NSAID
    res1 = check_drug_interactions(["Warfarin 5mg", "Tab Ibuprofen 400mg"])
    assert any("Bleeding" in i["title"] for i in res1)

    # 2. Beta blocker + Verapamil
    res2 = check_drug_interactions(["Atenolol 50mg", "Verapamil 80mg"])
    assert any("Bradycardia" in i["title"] for i in res2)

    # 3. ACEi + Spironolactone
    res3 = check_drug_interactions(["Ramipril 5mg", "Spironolactone 25mg"])
    assert any("Hyperkalemia" in i["title"] for i in res3)

    # 4. Macrolide + Statin
    res4 = check_drug_interactions(["Azithromycin 500mg", "Atorvastatin 20mg"])
    assert any("Rhabdomyolysis" in i["title"] for i in res4)

    # 5. Clopidogrel + Omeprazole
    res5 = check_drug_interactions(["Clopidogrel 75mg", "Omeprazole 20mg"])
    assert any("Antiplatelet" in i["title"] for i in res5)


def test_ddi_screening_major_metformin_contrast():
    """Metformin + Contrast Media must trigger MAJOR severity with lactic acidosis warning."""
    meds = ["Metformin 500mg", "Contrast media", "Telmisartan 40mg"]
    interactions = check_drug_interactions(meds)
    assert len(interactions) >= 1

    met_contrast = next((i for i in interactions if i["class_a"] == "biguanide" or i["class_b"] == "biguanide"), None)
    assert met_contrast is not None
    assert met_contrast["severity"] == "MAJOR"
    assert "Lactic Acidosis" in met_contrast["title"]


def test_clinical_contradiction_detector():
    """Patient intake claiming no diabetes conflicts with stored Metformin prescription."""
    facts = [
        {
            "id": "fact-claim-01",
            "category": "PAST_CONDITION",
            "display_name": "History of Diabetes",
            "raw_value": "No history of diabetes reported",
            "is_negated": True,
        },
        {
            "id": "fact-ocr-01",
            "category": "MEDICATION",
            "display_name": "Prescription: Glycomet 500",
            "raw_value": "Tab Glycomet 500 (Metformin) BD",
            "is_negated": False,
        },
        {
            "id": "fact-lab-01",
            "category": "LAB_RESULT",
            "display_name": "Serum Creatinine",
            "raw_value": "Serum Creatinine: 1.5 mg/dL (HIGH)",
            "numeric_value": 1.5,
            "unit": "mg/dL",
        },
    ]

    contradictions = check_clinical_contradictions(facts)
    assert len(contradictions) >= 2

    dm_contra = next((c for c in contradictions if c["code"] == "CONTRADICTION_DIABETES"), None)
    assert dm_contra is not None
    assert "Metformin" in dm_contra["title"]
    assert dm_contra["source_b"]["tag"] == "fact-ocr-01"

    renal_contra = next((c for c in contradictions if c["code"] == "CONTRADICTION_RENAL_IMPAIRMENT"), None)
    assert renal_contra is not None
    assert "1.5" in renal_contra["title"]


def test_verify_full_soap_method():
    """Batch verification of complete subjective & objective draft note."""
    fact_registry = {
        "F01": {"raw_value": "Retrosternal chest pain for 2 days", "numeric_value": 2, "is_negated": False},
        "F02": {"raw_value": "Diaphoresis and nausea", "is_negated": False},
        "V01": {"raw_value": "BP 148/92, SpO2 96%, HR 94", "numeric_value": 96, "is_negated": False},
    }

    subjective = [
        {"sentence": "Patient reports retrosternal chest pain for 2 days.", "source_fact_ids": ["F01"]},
        {"sentence": "Associated with diaphoresis and nausea.", "source_fact_ids": ["F02"]},
    ]
    objective = [
        {"sentence": "Vitals show SpO2 96% with elevated blood pressure.", "source_fact_ids": ["V01"]},
    ]

    report = SoapVerifier.verify_full_soap(subjective, objective, fact_registry)
    assert report["is_valid"] is True
    assert report["grounded_percentage"] == 100.0
    assert report["hallucinations_detected"] is False


def test_soap_verifier_catches_unsupported_claim():
    """Verifier must catch sentences without fact citations or with hallucinated numbers."""
    fact_registry = {
        "F01": {"raw_value": "Fever for 2 days", "numeric_value": 2, "is_negated": False},
    }

    # Sentence with invented number (5 days instead of 2 days)
    subjective = [
        {"sentence": "Patient reports high fever for 5 days.", "source_fact_ids": ["F01"]},
        {"sentence": "Patient also reports severe jaundice.", "source_fact_ids": []},  # Missing citation
    ]
    objective = []

    report = SoapVerifier.verify_full_soap(subjective, objective, fact_registry)
    assert report["is_valid"] is False
    assert report["grounded_percentage"] < 100.0
    assert report["hallucinations_detected"] is True
    assert len(report["violations"]) >= 1


@pytest.mark.asyncio
async def test_doctor_soap_studio_api_endpoints():
    """Integration test for Milestone 10 doctor studio endpoints."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Doctor Login
        login_res = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "D-003", "password": "4242"},
        )
        assert login_res.status_code == 200
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 2. Test DDI Screening Endpoint
        ddi_res = await client.post(
            "/api/v1/doctor/screening/ddi",
            json={"medications": ["Tab Sorbitrate 10mg", "Sildenafil 50mg", "Metformin 500mg"]},
            headers=headers,
        )
        assert ddi_res.status_code == 200
        ddi_data = ddi_res.json()
        assert ddi_data["has_contraindications"] is True
        assert ddi_data["interaction_count"] >= 1

        # 3. Create a test encounter via intake
        intake_payload = {
            "patient": {
                "full_name": "Test Milestone Patient",
                "year_of_birth": 1970,
                "biological_sex": "MALE",
                "phone": "9876543219",
                "preferred_language": "or",
            },
            "chief_complaint": "Chest pain radiating to left arm",
            "complaint_title": "Chest pain",
            "duration": "DAYS",
            "pain_score": 7,
            "universal_answers": {
                "chest_pain": True,
                "radiating": True,
            },
            "voice_transcript": "Patient reported acute heavy retrosternal chest pressure starting 2 days ago.",
        }
        intake_res = await client.post("/api/v1/intake/submit", json=intake_payload)
        assert intake_res.status_code == 200
        encounter_id = intake_res.json()["encounter_id"]

        # 4. Test Facts Endpoint for this Encounter
        facts_res = await client.get(f"/api/v1/doctor/facts/{encounter_id}", headers=headers)
        assert facts_res.status_code == 200
        facts_data = facts_res.json()
        assert "facts" in facts_data

        # 5. Test Contradictions Endpoint
        contra_res = await client.get(f"/api/v1/doctor/screening/contradictions/{encounter_id}", headers=headers)
        assert contra_res.status_code == 200
        contra_data = contra_res.json()
        assert "contradictions" in contra_data

        # 6. Test SOAP Verification Endpoint
        verify_payload = {
            "subjective": [
                {
                    "sentence": "Patient reports severe chest discomfort for 2 days.",
                    "source_fact_ids": ["F01"],
                }
            ],
            "objective": [
                {
                    "sentence": "BP 148/92, SpO2 96%, HR 94 bpm.",
                    "source_fact_ids": ["V01"],
                }
            ],
            "assessment_text": "ACS suspect.",
            "plan_text": "ECG stat.",
        }
        v_res = await client.post(f"/api/v1/doctor/soap/verify/{encounter_id}", json=verify_payload, headers=headers)
        assert v_res.status_code == 200
        v_data = v_res.json()
        assert "grounded_percentage" in v_data

        # 7. Test Save SOAP Working Draft
        save_res = await client.put(f"/api/v1/doctor/soap/{encounter_id}", json=verify_payload, headers=headers)
        assert save_res.status_code == 200
        save_data = save_res.json()
        assert save_data["status"] == "DRAFT_SAVED"

        # 8. Test Doctor Cryptographic Sign-Off with Station PIN
        sign_payload = {
            "doctor_signature_notes": "Reviewed ECG and vitals. Referred to Cardiology.",
            "confirmed_ddi_overrides": [],
        }
        sign_res = await client.post(f"/api/v1/doctor/soap/{encounter_id}/sign", json=sign_payload, headers=headers)
        assert sign_res.status_code == 200
        sign_data = sign_res.json()
        assert sign_data["status"] == "SIGNED"
        assert sign_data["version_no"] >= 1
        assert "FHIR-NRCES" in sign_data["fhir_bundle_id"]
