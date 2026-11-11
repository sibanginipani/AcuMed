"""
AcuMed Clinical Backend Service - Test Suite for Milestone 12: ABDM & NRCeS FHIR R4 Interoperability
File: tests/test_milestone12_abdm_fhir.py
"""

import pytest
from httpx import ASGITransport, AsyncClient
from app.main import app
from app.fhir.builder import FhirBundleBuilder
from app.fhir.validator import NrcesFhirValidator
from app.fhir.synthetic_dataset import generate_synthetic_bundles, SYNTHETIC_COHORT


def test_fhir_bundle_builder_structure():
    """Validates that FhirBundleBuilder constructs a valid NRCeS FHIR R4 Document Bundle."""
    builder = FhirBundleBuilder(token_number=24)
    bundle = builder.assemble_bundle(
        patient_data={"name": "Anil Pradhan", "year_of_birth": 1968, "gender": "male", "phone": "9876543210"},
        encounter_data={"department": "General Medicine", "triage_tier": "ORANGE"},
        vitals_data={"systolic_bp": 148, "diastolic_bp": 92, "spo2": 96, "heart_rate": 94},
        diagnoses=[{"text": "Acute Coronary Syndrome", "snomed_code": "371809000", "snomed_display": "Acute coronary syndrome"}],
        medications=[{"name": "Tab Sorbitrate 5mg", "dosage": "1 tab", "frequency": "SOS", "duration": "5 days"}],
        allergies=[{"substance": "Penicillin", "reaction": "Urticaria", "severity": "high"}],
    )

    assert bundle["resourceType"] == "Bundle"
    assert bundle["type"] == "document"
    assert "entry" in bundle
    assert len(bundle["entry"]) >= 6

    # Invariant: First entry MUST be Composition
    first_resource = bundle["entry"][0]["resource"]
    assert first_resource["resourceType"] == "Composition"
    assert first_resource["status"] == "final"
    assert "https://nrces.in/ndhm/fhir/r4/StructureDefinition/OPConsultRecord" in first_resource["meta"]["profile"]

    # Validate with NRCeS Validator
    report = NrcesFhirValidator.validate_bundle(bundle)
    assert report["is_valid"] is True
    assert len(report["errors"]) == 0
    assert report["validation_status"] == "PASSED"


def test_nrces_validator_catches_invalid_bundle():
    """NRCeS validator must catch non-Composition entry[0], dangling references, and invalid codes."""
    # 1. Invalid root type
    inv_type = {"resourceType": "Bundle", "type": "collection", "id": "b-1", "timestamp": "2026-11-09T00:00:00Z", "entry": []}
    rep1 = NrcesFhirValidator.validate_bundle(inv_type)
    assert rep1["is_valid"] is False
    assert any(e["rule_id"] == "BUNDLE-002" for e in rep1["errors"])

    # 2. Composition not entry[0]
    inv_comp = {
        "resourceType": "Bundle",
        "type": "document",
        "id": "b-2",
        "timestamp": "2026-11-09T00:00:00Z",
        "entry": [
            {"fullUrl": "urn:uuid:pat-1", "resource": {"resourceType": "Patient", "id": "pat-1"}},
        ],
    }
    rep2 = NrcesFhirValidator.validate_bundle(inv_comp)
    assert rep2["is_valid"] is False
    assert any(e["rule_id"] == "NRCES-COMP-001" for e in rep2["errors"])

    # 3. Dangling Reference
    inv_ref = {
        "resourceType": "Bundle",
        "type": "document",
        "id": "b-3",
        "timestamp": "2026-11-09T00:00:00Z",
        "entry": [
            {
                "fullUrl": "urn:uuid:comp-1",
                "resource": {
                    "resourceType": "Composition",
                    "id": "comp-1",
                    "subject": {"reference": "urn:uuid:non-existent-patient-id"},
                    "encounter": {"reference": "urn:uuid:non-existent-enc"},
                    "custodian": {"reference": "urn:uuid:non-existent-org"},
                    "author": [{"reference": "urn:uuid:non-existent-doc"}],
                },
            },
            {"fullUrl": "urn:uuid:pat-1", "resource": {"resourceType": "Patient", "id": "pat-1", "gender": "male"}},
            {"fullUrl": "urn:uuid:doc-1", "resource": {"resourceType": "Practitioner", "id": "doc-1"}},
            {"fullUrl": "urn:uuid:org-1", "resource": {"resourceType": "Organization", "id": "org-1"}},
            {"fullUrl": "urn:uuid:enc-1", "resource": {"resourceType": "Encounter", "id": "enc-1"}},
        ],
    }
    rep3 = NrcesFhirValidator.validate_bundle(inv_ref)
    assert rep3["is_valid"] is False
    assert any("Dangling" in e["message"] for e in rep3["errors"])


def test_all_10_synthetic_patient_bundles_validate_with_zero_errors():
    """
    Milestone 12 Core Acceptance Criteria:
    10 diverse synthetic clinical encounters for District Hospital Kendrapara
    must each construct a full NRCeS FHIR R4 Bundle and validate with ZERO errors.
    """
    bundles = generate_synthetic_bundles()
    assert len(bundles) == 10
    assert len(SYNTHETIC_COHORT) == 10

    for idx, bundle in enumerate(bundles):
        report = NrcesFhirValidator.validate_bundle(bundle)
        patient_name = SYNTHETIC_COHORT[idx]["patient"]["name"]
        assert report["is_valid"] is True, f"Patient {patient_name} failed validation: {report['errors']}"
        assert len(report["errors"]) == 0, f"Patient {patient_name} has errors: {report['errors']}"
        assert report["validation_status"] == "PASSED"
        assert report["resource_count"] >= 6


@pytest.mark.asyncio
async def test_abdm_rest_api_endpoints():
    """Integration test for ABDM sandbox, bundle generation, and NRCeS validation suite."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Run Formal Validation Suite Endpoint
        suite_res = await client.get("/api/v1/abdm/fhir/test-validation-suite")
        assert suite_res.status_code == 200
        s_data = suite_res.json()
        assert s_data["status"] == "VALIDATION_SUITE_COMPLETE"
        assert s_data["total_tested"] == 10
        assert s_data["total_passed"] == 10
        assert s_data["total_failed"] == 0
        assert s_data["all_zero_errors"] is True
        assert s_data["compliance_score"] == "100.0%"

        # 2. Get Live Encounter FHIR Bundle (Token 24)
        bundle_res = await client.get("/api/v1/abdm/fhir/bundle/24")
        assert bundle_res.status_code == 200
        bundle_data = bundle_res.json()
        assert bundle_data["resourceType"] == "Bundle"
        assert bundle_data["type"] == "document"

        # 3. Validate Live Bundle via /fhir/validate Endpoint
        val_res = await client.post("/api/v1/abdm/fhir/validate", json=bundle_data)
        assert val_res.status_code == 200
        v_data = val_res.json()
        assert v_data["is_valid"] is True
        assert v_data["validation_status"] == "PASSED"
        assert len(v_data["errors"]) == 0

        # 4. Test ABDM M1 Sandbox ABHA Verification
        abha_res = await client.post(
            "/api/v1/abdm/abha/verify",
            json={"abha_identifier": "91-8765-4321-0987"},
        )
        assert abha_res.status_code == 200
        abha_data = abha_res.json()
        assert abha_data["status"] == "VERIFIED"
        assert abha_data["verified"] is True
        assert abha_data["kyc_status"] == "VERIFIED"

        # 5. Test ABDM M2/M3 Consent Request & Status
        consent_res = await client.post(
            "/api/v1/abdm/consent/request",
            json={"patient_abha": "91-8765-4321-0987", "purpose": "CAREMGT"},
        )
        assert consent_res.status_code == 200
        c_data = consent_res.json()
        assert c_data["status"] == "REQUESTED"
        c_id = c_data["consent_request_id"]

        status_res = await client.get(f"/api/v1/abdm/consent/{c_id}")
        assert status_res.status_code == 200
        assert status_res.json()["status"] == "GRANTED"

