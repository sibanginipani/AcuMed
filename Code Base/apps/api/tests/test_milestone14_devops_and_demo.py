"""
AcuMed Clinical Backend Service - Test Suite for Milestone 14: DevOps, Docker & 4-Minute Presentation Path
File: tests/test_milestone14_devops_and_demo.py
"""

import os
from pathlib import Path
import pytest
from httpx import ASGITransport, AsyncClient
from app.main import app


def test_docker_infrastructure_files_exist_and_valid():
    """Validates that all Docker and Compose infrastructure configuration files exist and are well-formed."""
    root_dir = Path(__file__).resolve().parent.parent.parent.parent.parent
    code_base_dir = root_dir / "Code Base"

    # 1. Compose files
    root_compose = root_dir / "docker-compose.yml"
    cb_compose = code_base_dir / "docker-compose.yml"
    assert root_compose.exists(), f"Missing root docker-compose.yml at {root_compose}"
    assert cb_compose.exists(), f"Missing Code Base docker-compose.yml at {cb_compose}"

    root_compose_text = root_compose.read_text(encoding="utf-8")
    assert "services:" in root_compose_text
    assert "api:" in root_compose_text
    assert "web:" in root_compose_text
    assert "8000:8000" in root_compose_text
    assert "3000:80" in root_compose_text

    # 2. API Dockerfile
    api_dockerfile = code_base_dir / "apps" / "api" / "Dockerfile"
    assert api_dockerfile.exists()
    api_df_text = api_dockerfile.read_text(encoding="utf-8")
    assert "python:3.12-slim" in api_df_text
    assert "USER acumed" in api_df_text  # Non-root user compliance
    assert "HEALTHCHECK" in api_df_text
    assert "EXPOSE 8000" in api_df_text

    api_dockerignore = code_base_dir / "apps" / "api" / ".dockerignore"
    assert api_dockerignore.exists()
    assert ".venv" in api_dockerignore.read_text(encoding="utf-8")

    # 3. Web Dockerfile & Nginx Config
    web_dockerfile = code_base_dir / "apps" / "web" / "Dockerfile"
    assert web_dockerfile.exists()
    web_df_text = web_dockerfile.read_text(encoding="utf-8")
    assert "FROM node:22-alpine AS builder" in web_df_text
    assert "FROM nginx:1.27-alpine AS runner" in web_df_text
    assert "HEALTHCHECK" in web_df_text

    web_nginx = code_base_dir / "apps" / "web" / "nginx.conf"
    assert web_nginx.exists()
    nginx_text = web_nginx.read_text(encoding="utf-8")
    assert "proxy_pass http://api:8000/api/;" in nginx_text
    assert "try_files $uri $uri/ /index.html;" in nginx_text
    assert "gzip on;" in nginx_text

    web_dockerignore = code_base_dir / "apps" / "web" / ".dockerignore"
    assert web_dockerignore.exists()
    assert "node_modules" in web_dockerignore.read_text(encoding="utf-8")


def test_demo_runbook_documentation_complete():
    """Validates that the 4-minute college presentation script exists and is fully documented."""
    root_dir = Path(__file__).resolve().parent.parent.parent.parent.parent
    runbook_path = root_dir / "docs" / "DEMO_RUNBOOK_4_MINUTE.md"

    assert runbook_path.exists(), f"Missing {runbook_path}"
    runbook_text = runbook_path.read_text(encoding="utf-8")

    # Check for all 4 minutes
    assert "Minute 0:00 – 1:00: Patient Kiosk Intake" in runbook_text
    assert "Minute 1:00 – 2:00: Nurse Station" in runbook_text
    assert "Minute 2:00 – 3:00: Doctor Cockpit" in runbook_text
    assert "Minute 3:00 – 4:00: Administrator Outbreak Surveillance" in runbook_text

    # Check for staff credentials
    assert "`4242`" in runbook_text  # Doctor PIN
    assert "`1088`" in runbook_text  # Nurse PIN
    assert "`9900`" in runbook_text  # Admin PIN
    assert "`7788`" in runbook_text  # IT PIN

    # Check for clinical governance
    assert "Not an Autonomous Diagnostic Device" in runbook_text


@pytest.mark.asyncio
async def test_end_to_end_4_minute_presentation_path():
    """
    Automated rehearsal validating all 12 clinical and operational milestones
    of the 4-minute college presentation path in sequence.
    """
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # =====================================================================
        # Minute 0:00 - 1:00: Patient Kiosk Intake & Multimodal OCR
        # =====================================================================
        # 1. Healthcheck
        h_res = await client.get("/healthz")
        assert h_res.status_code == 200
        assert h_res.json()["status"] == "HEALTHY"

        # 2. Patient Kiosk Intake (Anil Pradhan, Chest Pain, Pain 8/10)
        intake_res = await client.post(
            "/api/v1/intake/submit",
            json={
                "patient": {
                    "full_name": "Anil Pradhan",
                    "year_of_birth": 1968,
                    "biological_sex": "MALE",
                    "phone": "9876543210",
                    "preferred_language": "or",
                    "pin_code": "754213",
                },
                "chief_complaint": "Acute retrosternal chest tightness with diaphoresis",
                "pain_score": 8,
                "duration": "DAYS",
                "universal_answers": {"chest_pain": True, "radiating": True},
            },
        )
        assert intake_res.status_code == 200
        enc_id = intake_res.json()["encounter_id"]
        token_no = intake_res.json()["token_number"]

        # 3. Document AI OCR Ingestion
        doc_res = await client.post(
            "/api/v1/documents/parse",
            files={"file": ("prescription.jpg", b"fake image bytes", "image/jpeg")},
            data={"encounter_id": enc_id},
        )
        assert doc_res.status_code == 200
        doc_data = doc_res.json()
        assert len(doc_data["medications"]) >= 1

        # =====================================================================
        # Minute 1:00 - 2:00: Nurse Station Triage & Acuity Scoring
        # =====================================================================
        # 4. Nurse Login (N-007, 1088)
        nurse_auth = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "N-007", "password": "1088"},
        )
        assert nurse_auth.status_code == 200
        n_token = nurse_auth.json()["access_token"]
        n_headers = {"Authorization": f"Bearer {n_token}"}

        # 5. Nurse logs vitals (BP 148/92, SpO2 96%, HR 94)
        vit_res = await client.post(
            f"/api/v1/vitals/{enc_id}",
            json={"systolic_bp": 148, "diastolic_bp": 92, "spo2_percent": 96.0, "heart_rate_bpm": 94},
            headers=n_headers,
        )
        assert vit_res.status_code == 200

        # 6. Fair Queue check
        q_res = await client.get("/api/v1/queue?department=General%20Medicine", headers=n_headers)
        assert q_res.status_code == 200
        assert any(p["encounter_id"] == enc_id for p in q_res.json())

        # =====================================================================
        # Minute 2:00 - 3:00: Doctor Cockpit & Provenance SOAP Studio
        # =====================================================================
        # 7. Doctor Login (D-003, 4242)
        doc_auth = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "D-003", "password": "4242"},
        )
        assert doc_auth.status_code == 200
        d_token = doc_auth.json()["access_token"]
        d_headers = {"Authorization": f"Bearer {d_token}"}

        # 8. Doctor Cockpit
        cockpit_res = await client.get(f"/api/v1/doctor/cockpit/{enc_id}", headers=d_headers)
        assert cockpit_res.status_code == 200
        c_data = cockpit_res.json()
        assert len(c_data["clinical_facts"]) >= 1

        # 9. High-Risk DDI Screening (Sorbitrate + Sildenafil)
        ddi_res = await client.post(
            "/api/v1/doctor/screening/ddi",
            json={"medications": ["Tab Sorbitrate 5mg", "Sildenafil 50mg"]},
            headers=d_headers,
        )
        assert ddi_res.status_code == 200
        assert ddi_res.json()["has_contraindications"] is True

        # 10. SOAP Verifier & Sign-Off
        soap_draft = {
            "subjective": [{"sentence": "Patient reports severe chest tightness.", "source_fact_ids": ["F01"]}],
            "objective": [{"sentence": "Vitals show SpO2 96% and BP 148/92 mmHg.", "source_fact_ids": ["V01"]}],
            "assessment_text": "ACS suspect.",
            "plan_text": "ECG stat.",
        }
        verify_res = await client.post(f"/api/v1/doctor/soap/verify/{enc_id}", json=soap_draft, headers=d_headers)
        assert verify_res.status_code == 200
        assert "grounded_percentage" in verify_res.json()

        save_res = await client.put(f"/api/v1/doctor/soap/{enc_id}", json=soap_draft, headers=d_headers)
        assert save_res.status_code == 200

        sign_res = await client.post(
            f"/api/v1/doctor/soap/{enc_id}/sign",
            json={"doctor_signature_notes": "ECG ordered. Cardiology referral.", "confirmed_ddi_overrides": []},
            headers=d_headers,
        )
        assert sign_res.status_code == 200
        assert sign_res.json()["status"] == "SIGNED"
        assert "FHIR-NRCES" in sign_res.json()["fhir_bundle_id"]

        # =====================================================================
        # Minute 3:00 - 4:00: Administrator Surveillance & IT Cryptographic Audit
        # =====================================================================
        # 11. Admin Login (A-002, 9900)
        adm_auth = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "A-002", "password": "9900"},
        )
        assert adm_auth.status_code == 200
        a_token = adm_auth.json()["access_token"]
        a_headers = {"Authorization": f"Bearer {a_token}"}

        # 12. Simulate Outbreak in Marshaghai & Reset
        sim_res = await client.post(
            "/api/v1/admin/outbreak-alerts/simulate",
            json={"syndrome_code": "ADD", "block_pincode": "754213", "case_count": 5},
            headers=a_headers,
        )
        assert sim_res.status_code == 200
        assert sim_res.json()["surveillance_report"]["has_active_outbreak"] is True

        reset_res = await client.post("/api/v1/admin/outbreak-alerts/reset", headers=a_headers)
        assert reset_res.status_code == 200

        # 13. IT Compliance Audit (IT-004, 7788)
        it_auth = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "IT-004", "password": "7788"},
        )
        assert it_auth.status_code == 200
        it_token = it_auth.json()["access_token"]
        it_headers = {"Authorization": f"Bearer {it_token}"}

        chain_res = await client.get("/api/v1/audit/verify-chain", headers=it_headers)
        assert chain_res.status_code == 200
        assert chain_res.json()["is_valid"] is True

        # 14. ABDM NRCeS FHIR R4 10-patient Suite
        fhir_suite = await client.get("/api/v1/abdm/fhir/test-validation-suite")
        assert fhir_suite.status_code == 200
        assert fhir_suite.json()["all_zero_errors"] is True

        # 15. Clinical Evaluation Benchmark (100% Emergency Recall)
        eval_res = await client.get("/api/v1/evaluation/latest")
        assert eval_res.status_code == 200
        assert eval_res.json()["emergency_recall"] >= 98.0
