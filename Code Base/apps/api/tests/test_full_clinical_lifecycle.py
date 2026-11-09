"""
AcuMed Clinical Backend Service - End-to-End Clinical Lifecycle Integration Test
File: tests/test_full_clinical_lifecycle.py

Tests the complete clinical pathway at District Hospital Kendrapara:
1. Health & Readiness checks
2. Kiosk Patient Intake & sequential token generation
3. Document AI & Prescription / Lab OCR ingestion
4. Nurse Queue Board prioritization with ceiling limits
5. Nurse Station Authentication & Vitals entry triggering Stage-2 Acuity scoring
6. Doctor PIN authentication
7. Doctor 1-Page Cockpit review (demographics, timeline, vitals, OCR facts)
8. Doctor SOAP note drafting with provenance linkage
9. Doctor SOAP signing with immutable snapshot
10. Cryptographic SHA-256 Audit Ledger chain integrity verification
"""

import io
import pytest
from httpx import ASGITransport, AsyncClient
from app.main import app


@pytest.mark.asyncio
async def test_full_clinical_lifecycle_end_to_end():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # =====================================================================
        # Step 1: Health & Readiness Check
        # =====================================================================
        health_resp = await client.get("/healthz")
        assert health_resp.status_code == 200
        assert health_resp.json()["status"] == "HEALTHY"

        # =====================================================================
        # Step 2: Patient Kiosk Intake (Anil Pradhan, 58M, Chest Pain)
        # =====================================================================
        intake_payload = {
            "patient": {
                "full_name": "Anil Pradhan",
                "year_of_birth": 1968,
                "biological_sex": "MALE",
                "phone": "9876543210",
                "preferred_language": "or",
            },
            "chief_complaint": "Chest pain radiating to left arm with diaphoresis",
            "complaint_title": "Chest discomfort",
            "duration": "DAYS",
            "pain_score": 8,
            "universal_answers": {
                "chest_pain": True,
                "radiating": True,
                "sweating": True,
            },
            "voice_transcript": "Patient reported acute heavy retrosternal chest pressure starting 2 days ago.",
        }
        intake_res = await client.post("/api/v1/intake/submit", json=intake_payload)
        assert intake_res.status_code == 200
        intake_data = intake_res.json()

        encounter_id = intake_data["encounter_id"]
        token_num = intake_data["token_number"]
        patient_mrn = intake_data["mrn"]

        assert token_num >= 24
        assert intake_data["triage_tier"] in ["RED", "ORANGE"]
        assert "MED-GM-" in patient_mrn

        # =====================================================================
        # Step 3: Document AI & Prescription / Lab OCR Ingestion
        # =====================================================================
        fake_img = io.BytesIO(b"KENDRAPARA_OPD_PRESCRIPTION_SLIP_JPEG")
        files = {"file": ("kendrapara_opd_slip.jpg", fake_img, "image/jpeg")}
        form_data = {"encounter_id": encounter_id}

        ocr_res = await client.post("/api/v1/documents/parse", files=files, data=form_data)
        assert ocr_res.status_code == 200
        ocr_data = ocr_res.json()

        assert ocr_data["created_facts_count"] >= 3
        assert len(ocr_data["medications"]) >= 2
        med_generics = [m["generic_name"] for m in ocr_data["medications"]]
        assert "Metformin" in med_generics
        assert "Telmisartan" in med_generics

        # Verify facts endpoint reflects OCR facts
        doc_facts_res = await client.get(f"/api/v1/documents/encounter/{encounter_id}")
        assert doc_facts_res.status_code == 200
        doc_facts = doc_facts_res.json()
        assert len(doc_facts) >= 3

        # =====================================================================
        # Step 4: Nurse Station Queue Board
        # =====================================================================
        queue_res = await client.get("/api/v1/queue?department=General%20Medicine")
        assert queue_res.status_code == 200
        queue_items = queue_res.json()
        assert any(item["token_number"] == token_num for item in queue_items)

        # =====================================================================
        # Step 5: Nurse Station Authentication & Vitals Entry
        # =====================================================================
        nurse_login_res = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "SN-002", "password": "2044"},
        )
        assert nurse_login_res.status_code == 200
        nurse_token = nurse_login_res.json()["access_token"]
        nurse_headers = {"Authorization": f"Bearer {nurse_token}"}

        vitals_payload = {
            "spo2_percent": 96.0,
            "systolic_bp": 148,
            "diastolic_bp": 92,
            "heart_rate_bpm": 94,
            "temp_celsius": 37.2,
            "resp_rate_cpm": 18,
            "blood_glucose_mg_dl": 142.0,
        }
        vitals_res = await client.post(
            f"/api/v1/vitals/{encounter_id}",
            json=vitals_payload,
            headers=nurse_headers,
        )
        assert vitals_res.status_code == 200
        vitals_data = vitals_res.json()
        assert vitals_data["systolic_bp"] == 148
        assert vitals_data["spo2_percent"] == 96.0

        # =====================================================================
        # Step 6: Doctor Authentication (PIN Login)
        # =====================================================================
        doc_login_res = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "D-003", "password": "4242"},
        )
        assert doc_login_res.status_code == 200
        doc_token = doc_login_res.json()["access_token"]
        doc_headers = {"Authorization": f"Bearer {doc_token}"}

        # =====================================================================
        # Step 7: Doctor Cockpit Review (1-Page Encounter Summary)
        # =====================================================================
        cockpit_res = await client.get(f"/api/v1/doctor/cockpit/{encounter_id}", headers=doc_headers)
        assert cockpit_res.status_code == 200
        cockpit = cockpit_res.json()

        assert cockpit["patient"]["name"] == "Anil Pradhan"
        assert cockpit["encounter"]["token_number"] == token_num
        assert cockpit["encounter"]["tier"] == "RED"

        # Verify both touch card and OCR facts are in cockpit
        sources = [f["source"] for f in cockpit["clinical_facts"]]
        assert "TOUCH_CARD" in sources
        assert "OCR_DOCUMENT" in sources

        # Verify vitals history
        assert len(cockpit["vitals_history"]) >= 1
        assert cockpit["vitals_history"][0]["spo2"] == 96.0

        # =====================================================================
        # Step 8: Doctor SOAP Note Drafting
        # =====================================================================
        soap_update_payload = {
            "subjective": [
                {
                    "sentence": "58M presents with 2-day history of heavy retrosternal chest pain radiating to left arm.",
                    "source_fact_ids": ["fact-01"],
                }
            ],
            "objective": [
                {
                    "sentence": "BP 148/92, SpO2 96%, HR 94 bpm. Prior prescription shows Metformin 500mg and Telmisartan 40mg.",
                    "source_fact_ids": ["fact-ocr-01"],
                }
            ],
            "assessment_text": "Acute Coronary Syndrome (ACS) - Rule out NSTEMI/STEMI in hypertensive/diabetic patient.",
            "plan_text": "Immediate 12-lead ECG, Stat Aspirin 300mg + Clopidogrel 300mg, Troponin-I assay, Urgent cardiology consult.",
        }
        draft_res = await client.put(f"/api/v1/doctor/soap/{encounter_id}", json=soap_update_payload, headers=doc_headers)
        assert draft_res.status_code == 200

        # =====================================================================
        # Step 9: Doctor Signs SOAP Note
        # =====================================================================
        sign_payload = {
            "confirmed_ddi_overrides": [],
            "doctor_signature_notes": "Signed by Dr. Jena after reviewing ECG and troponin orders.",
        }
        sign_res = await client.post(f"/api/v1/doctor/soap/{encounter_id}/sign", json=sign_payload, headers=doc_headers)
        assert sign_res.status_code == 200
        sign_data = sign_res.json()
        assert sign_data["status"] == "SIGNED"
        assert sign_data["version_no"] == 1
        assert "fhir_bundle_id" in sign_data

        # =====================================================================
        # Step 10: Cryptographic Audit Ledger Integrity Verification
        # =====================================================================
        # Obtain IT Compliance officer credentials (RBAC isolation)
        it_login_res = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "IT-004", "password": "auditpassword123"},
        )
        assert it_login_res.status_code == 200
        it_token = it_login_res.json()["access_token"]
        it_headers = {"Authorization": f"Bearer {it_token}"}

        audit_res = await client.get("/api/v1/audit/verify-chain", headers=it_headers)
        assert audit_res.status_code == 200
        audit_data = audit_res.json()
        assert audit_data["is_valid"] is True
        assert audit_data["total_entries"] >= 4
