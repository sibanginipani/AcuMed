"""
AcuMed Clinical Backend Service - Test Suite for Milestone 11: Patient Wallet & Admin Outbreak Dashboard
File: tests/test_milestone11_wallet_and_admin.py
"""

import pytest
from httpx import ASGITransport, AsyncClient
from app.main import app
from app.engine.outbreak_surveillance import (
    classify_syndrome,
    map_pincode_to_block,
    detect_outbreak_clusters,
    add_simulated_cluster,
    reset_simulated_clusters,
)


def test_outbreak_syndrome_classifier():
    """Validates syndromic keyword classification for emergency surveillance."""
    # Acute Diarrheal Disease (ADD)
    assert classify_syndrome("Patient presenting with acute watery diarrhea and severe vomiting") == "ADD"
    assert classify_syndrome("Banti o jhada for 2 days") == "ADD"

    # Acute Febrile Illness (AFI)
    assert classify_syndrome("High fever with severe chills, rigors, and thrombocytopenia") == "AFI"
    assert classify_syndrome("Suspected dengue fever with severe joint pain") == "AFI"

    # Acute Respiratory Infection (ARI)
    assert classify_syndrome("Acute respiratory distress with breathlessness and stridor") == "ARI"
    assert classify_syndrome("Severe cough and wheezing with bilateral pneumonia") == "ARI"

    # Acute Encephalitis Syndrome (AES)
    assert classify_syndrome("Child brought in with active seizure and altered sensorium") == "AES"

    # Non-syndromic complaint
    assert classify_syndrome("Mild sprained ankle while walking") is None


def test_outbreak_block_pin_mapper():
    """Validates PIN code to Kendrapara administrative block mapping."""
    assert map_pincode_to_block("754213")["name"] == "Marshaghai"
    assert map_pincode_to_block("754215")["name"] == "Pattamundai"
    assert map_pincode_to_block("754208")["name"] == "Derabish"
    assert map_pincode_to_block("754224")["name"] == "Mahakalapada"
    assert map_pincode_to_block("754225")["name"] == "Rajnagar"
    assert map_pincode_to_block("999999")["name"] == "Kendrapara Sadar"  # Default fallback


def test_outbreak_cluster_detection_logic():
    """Tests cluster aggregation and warning/critical threshold detection."""
    reset_simulated_clusters()

    encounters = [
        {"chief_complaint": "Watery diarrhea and vomiting", "pin_code": "754213"},
        {"chief_complaint": "Loose stool and dehydration", "pin_code": "754213"},
        {"chief_complaint": "Severe acute diarrhea", "pin_code": "754213"},
    ]

    report = detect_outbreak_clusters(encounters)
    assert report["has_active_outbreak"] is True
    assert report["total_alerts_count"] >= 1

    alert = next((a for a in report["alerts"] if a["block_name"] == "Marshaghai"), None)
    assert alert is not None
    assert alert["syndrome_code"] == "ADD"
    assert alert["case_count"] == 3
    assert alert["risk_level"] == "WARNING"
    assert "Rapid Response" in alert["action_plan"]

    # Clean up
    reset_simulated_clusters()


@pytest.mark.asyncio
async def test_admin_footfall_and_outbreak_endpoints():
    """Integration test for Administrator Footfall, Surveillance, and Anonymized CSV."""
    reset_simulated_clusters()
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Admin Login (A-002, Dr. Subhransu Sekhar Mishra)
        login_res = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "A-002", "password": "9900"},
        )
        assert login_res.status_code == 200
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 2. Test Live Footfall Endpoint
        footfall_res = await client.get("/api/v1/admin/footfall", headers=headers)
        assert footfall_res.status_code == 200
        f_data = footfall_res.json()
        assert f_data["status"] == "OPERATIONAL"
        assert "summary" in f_data
        assert "registered_today" in f_data["summary"]
        assert "tiers" in f_data
        assert "hourly_arrivals" in f_data
        assert len(f_data["hourly_arrivals"]) >= 4

        # 3. Test Outbreak Alerts Baseline
        alerts_res = await client.get("/api/v1/admin/outbreak-alerts", headers=headers)
        assert alerts_res.status_code == 200
        alerts_data = alerts_res.json()
        assert "blocks" in alerts_data
        assert len(alerts_data["blocks"]) == 9  # All 9 Kendrapara blocks

        # 4. Test Simulate Outbreak Cluster (5 Cholera cases in Marshaghai)
        sim_payload = {
            "syndrome_code": "ADD",
            "block_pincode": "754213",
            "case_count": 5,
        }
        sim_res = await client.post(
            "/api/v1/admin/outbreak-alerts/simulate",
            json=sim_payload,
            headers=headers,
        )
        assert sim_res.status_code == 200
        sim_data = sim_res.json()
        assert sim_data["status"] == "CLUSTER_SIMULATED"
        report = sim_data["surveillance_report"]
        assert report["has_active_outbreak"] is True

        # Check Marshaghai raised CRITICAL alert
        critical_alert = next((a for a in report["alerts"] if a["block_name"] == "Marshaghai"), None)
        assert critical_alert is not None
        assert critical_alert["risk_level"] == "CRITICAL"
        assert critical_alert["case_count"] >= 5

        # 5. Test Reset Outbreak Clusters
        reset_res = await client.post("/api/v1/admin/outbreak-alerts/reset", headers=headers)
        assert reset_res.status_code == 200

        # Verify alerts returned to baseline
        verify_reset = await client.get("/api/v1/admin/outbreak-alerts", headers=headers)
        assert verify_reset.json()["simulated_events_active"] == 0

        # 6. Test DPDP Act Anonymized CSV Export
        csv_res = await client.get("/api/v1/admin/export/csv", headers=headers)
        assert csv_res.status_code == 200
        assert "text/csv" in csv_res.headers["content-type"]
        assert "Token_Number,Department,Triage_Tier" in csv_res.text


@pytest.mark.asyncio
async def test_patient_wallet_and_adherence_endpoints():
    """Integration test for Patient Digital Health Wallet & Medication Toggles."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Fetch Patient Wallet by Token 24
        wallet_res = await client.get("/api/v1/patient/wallet/24")
        assert wallet_res.status_code == 200
        w_data = wallet_res.json()
        assert w_data["status"] == "SUCCESS"

        # Verify Patient Profile
        assert "patient" in w_data
        assert w_data["patient"]["name"] != ""
        assert "mrn" in w_data["patient"]
        assert "*****" in w_data["patient"]["phone_masked"]

        # Verify Active Visit Tracker
        assert "active_visit" in w_data
        assert w_data["active_visit"]["token_number"] == 24
        assert w_data["active_visit"]["token_display"] == "GM-024"
        assert w_data["active_visit"]["queue_position"] >= 1
        assert w_data["active_visit"]["estimated_wait_minutes"] >= 4

        # Verify Prescriptions with Trilingual Voice Support
        assert "prescriptions" in w_data
        assert len(w_data["prescriptions"]) >= 1
        rx = w_data["prescriptions"][0]
        assert "audio_summary" in rx
        assert "en" in rx["audio_summary"]
        assert "or" in rx["audio_summary"]
        assert "hi" in rx["audio_summary"]

        # Verify Lab Reports with Reference Ranges
        assert "lab_reports" in w_data
        assert len(w_data["lab_reports"]) >= 1
        cbc = next((l for l in w_data["lab_reports"] if "Complete Blood Count" in l["test_name"]), None)
        assert cbc is not None

        # Verify Health Records & ABHA
        assert "health_records" in w_data
        assert "abha_number" in w_data["health_records"]
        assert "allergies" in w_data["health_records"]

        # 2. Test Medication Adherence Check-off Toggle
        toggle_res = await client.post(
            "/api/v1/patient/wallet/24/medication-toggle",
            json={"slot": "night", "taken": True},
        )
        assert toggle_res.status_code == 200
        toggle_data = toggle_res.json()
        assert toggle_data["status"] == "ADHERENCE_UPDATED"
        assert toggle_data["slot"] == "night"
        assert toggle_data["taken"] is True

        # Verify Wallet returns updated adherence
        wallet_res2 = await client.get("/api/v1/patient/wallet/24")
        night_med = next((m for m in wallet_res2.json()["today_medicines"] if m["slot"] == "night"), None)
        assert night_med is not None
        assert night_med["taken"] is True

