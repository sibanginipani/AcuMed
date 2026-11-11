"""
AcuMed Clinical Backend Service - Test Suite for Document AI & Clinical OCR
File: tests/test_document_ai_ocr.py

Validates:
1. Brand to generic pharmaceutical normalization
2. LOINC analyte biological reference range evaluator
3. Deterministic Kendrapara District Hospital offline fallback parser
4. Standalone file upload OCR parsing
5. Encounter-linked OCR fact ingestion and audit ledger generation
6. Retrieval of encounter document facts
7. Doctor cockpit integration with OCR facts
8. File validation and rejection of unsupported formats
"""

import io
import pytest
from httpx import ASGITransport, AsyncClient
from app.main import app

from app.engine.document_ocr import (
    evaluate_lab_reference,
    normalize_indian_drug,
    OfflineKendraparaProvider,
    GeminiVisionProvider,
)


def test_drug_normalization():
    """Verify Indian brand-to-generic mappings and ATC classification."""
    brand, generic, atc = normalize_indian_drug("Tab Glycomet 500")
    assert generic == "Metformin"
    assert atc == "A10BA02"

    brand, generic, atc = normalize_indian_drug("Telma-40")
    assert generic == "Telmisartan"
    assert atc == "C09CA07"

    brand, generic, atc = normalize_indian_drug("Dolo 650 mg")
    assert generic == "Paracetamol"

    brand, generic, atc = normalize_indian_drug("Atorva 20")
    assert generic == "Atorvastatin"

    brand, generic, atc = normalize_indian_drug("Pantocid 40")
    assert generic == "Pantoprazole"

    brand, generic, atc = normalize_indian_drug("Augmentin 625")
    assert generic == "Amoxicillin + Clavulanic Acid"

    brand, generic, atc = normalize_indian_drug("NonExistentMedicineX")
    assert generic is None


def test_lab_reference_evaluator():
    """Verify LOINC matching and biological reference range flags."""
    # Elevated Creatinine (Kidney clearance impaired)
    cname, loinc, is_abn, flag, ref_str = evaluate_lab_reference("Serum Creatinine", 1.5, "mg/dL")
    assert loinc == "2160-0"
    assert is_abn is True
    assert flag == "HIGH"
    assert "0.7 - 1.2" in ref_str

    # Normal Glucose
    cname, loinc, is_abn, flag, ref_str = evaluate_lab_reference("Fasting Blood Glucose", 88.0, "mg/dL")
    assert loinc == "1558-6"
    assert is_abn is False
    assert flag == "NORMAL"

    # Elevated Glucose (Diabetic range)
    cname, loinc, is_abn, flag, ref_str = evaluate_lab_reference("Fasting Blood Sugar", 145.0, "mg/dL")
    assert is_abn is True
    assert flag == "HIGH"

    # Elevated Cholesterol
    cname, loinc, is_abn, flag, ref_str = evaluate_lab_reference("Total Serum Cholesterol", 220.0, "mg/dL")
    assert is_abn is True
    assert flag == "HIGH"


@pytest.mark.asyncio
async def test_offline_kendrapara_provider():
    """Verify deterministic fallback provider produces accurate clinical pilot data."""
    provider = OfflineKendraparaProvider()
    dummy_bytes = b"FAKE_PRESCRIPTION_IMAGE_BYTES"

    # 1. Test Prescription parsing
    presc = await provider.parse_document(dummy_bytes, "kendrapara_opd_slip.jpg", "image/jpeg")
    assert presc["document_type"] == "PRESCRIPTION"
    assert presc["patient_name_detected"] == "Anil Pradhan"
    assert len(presc["medications"]) >= 3
    med_names = [m["brand_name"] for m in presc["medications"]]
    assert any("Glycomet" in m for m in med_names)
    assert any("Telma" in m for m in med_names)
    assert any("Atorva" in m for m in med_names)

    # 2. Test Lab Report parsing
    labs = await provider.parse_document(dummy_bytes, "kendrapara_blood_report.pdf", "application/pdf")
    assert labs["document_type"] == "LAB_REPORT"
    assert len(labs["lab_results"]) >= 2
    creat = next(l for l in labs["lab_results"] if "Creatinine" in l["test_name"])
    assert creat["value_numeric"] == 1.5
    assert creat["is_abnormal"] is True


@pytest.mark.asyncio
async def test_api_parse_document_standalone():
    """Verify standalone document parsing without an encounter ID."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        fake_img = io.BytesIO(b"\xFF\xD8\xFF\xE0\x00\x10JFIF\x00\x01\x01\x01\x00`\x00`\x00\x00")
        files = {"file": ("opd_slip.jpg", fake_img, "image/jpeg")}

        resp = await client.post("/api/v1/documents/parse", files=files)
        assert resp.status_code == 200
        data = resp.json()

        assert "document_id" in data
        assert data["document_type"] == "PRESCRIPTION"
        assert len(data["medications"]) >= 2
        assert any(m["generic_name"] == "Metformin" for m in data["medications"])
        assert any(m["generic_name"] == "Telmisartan" for m in data["medications"])


@pytest.mark.asyncio
async def test_api_parse_document_with_encounter_persists_facts():
    """Verify document upload linked to an encounter ingests atomic clinical facts and audit entries."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Register a test patient encounter
        intake_payload = {
            "patient": {
                "full_name": "Anil Pradhan",
                "year_of_birth": 1968,
                "biological_sex": "MALE",
                "phone": "9876543210",
                "preferred_language": "en",
            },
            "chief_complaint": "Chest pain radiating to left arm",
            "complaint_title": "Chest discomfort",
            "duration": "DAYS",
            "pain_score": 8,
            "universal_answers": {
                "chest_pain": True,
                "radiating": True,
            },
        }
        intake_resp = await client.post("/api/v1/intake/submit", json=intake_payload)
        assert intake_resp.status_code == 200
        enc_id = intake_resp.json()["encounter_id"]

        # 2. Upload document linked to this encounter
        fake_img = io.BytesIO(b"DUMMY_IMAGE_BINARY")
        files = {"file": ("kendrapara_opd_slip.jpg", fake_img, "image/jpeg")}
        data_form = {"encounter_id": enc_id}

        parse_resp = await client.post("/api/v1/documents/parse", files=files, data=data_form)
        assert parse_resp.status_code == 200
        parsed = parse_resp.json()

        assert parsed["created_facts_count"] > 0
        assert len(parsed["clinical_facts_created"]) > 0

        # 3. Verify facts via GET /api/v1/documents/encounter/{id}
        facts_resp = await client.get(f"/api/v1/documents/encounter/{enc_id}")
        assert facts_resp.status_code == 200
        facts = facts_resp.json()
        assert len(facts) >= 3

        categories = [f["fact_category"] for f in facts]
        assert "MEDICATION" in categories
        assert "LAB_RESULT" in categories

        # 4. Verify Doctor Cockpit displays these facts
        login_resp = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "D-003", "password": "4242"},
        )
        assert login_resp.status_code == 200
        token = login_resp.json()["access_token"]

        cockpit_resp = await client.get(
            f"/api/v1/doctor/cockpit/{enc_id}",
            headers={"Authorization": f"Bearer {token}"},
        )
        assert cockpit_resp.status_code == 200
        cockpit = cockpit_resp.json()

        fact_sources = [f["source"] for f in cockpit["clinical_facts"]]
        assert "OCR_DOCUMENT" in fact_sources


@pytest.mark.asyncio
async def test_invalid_file_format_rejected():
    """Verify non-medical / unsupported file formats are rejected with HTTP 415."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        fake_exe = io.BytesIO(b"MZ\x90\x00\x03\x00\x00\x00")
        files = {"file": ("malware.exe", fake_exe, "application/x-msdownload")}

        resp = await client.post("/api/v1/documents/parse", files=files)
        assert resp.status_code == 415


@pytest.mark.asyncio
async def test_companion_app_prescription_scan_endpoint():
    """
    Verify mobile patient companion app document OCR workflow:
    Snaps/uploads OPD slip, parses brand & generic medications for daily schedule,
    and returns structured lab analytes with abnormal flags.
    """
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        fake_prescription = io.BytesIO(b"AcuMed-Demo-Prescription-Kendrapara")
        files = {"file": ("District_Hospital_Kendrapara_OPD_Slip_Anil_Pradhan.jpg", fake_prescription, "image/jpeg")}

        resp = await client.post("/api/v1/documents/parse", files=files)
        assert resp.status_code == 200
        data = resp.json()

        # Check provider and metadata
        assert data["provider_used"] in [
            "offline-kendrapara-engine",
            "gemini-2.5-flash-vision",
            "Gemini 2.5 Flash Document AI",
            "Kendrapara Clinical Fallback Engine",
        ]
        assert "Kendrapara" in data["doctor_clinic"]
        assert data["document_type"] == "PRESCRIPTION"

        # Check medications extraction for companion schedule
        assert len(data["medications"]) >= 3
        med_brands = [m["brand_name"] for m in data["medications"]]
        assert any("Glycomet" in b or "Metformin" in (m.get("generic_name") or "") for b, m in zip(med_brands, data["medications"]))
        assert any("Telma" in b or "Telmisartan" in (m.get("generic_name") or "") for b, m in zip(med_brands, data["medications"]))

        # Check lab results extraction
        assert len(data["lab_results"]) >= 1
        lab_names = [l["test_name"] for l in data["lab_results"]]
        assert any("Creatinine" in n for n in lab_names)

