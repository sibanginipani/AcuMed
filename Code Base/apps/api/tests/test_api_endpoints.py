"""
Integration Tests for FastAPI REST Endpoints & Cryptographic Ledger
File: tests/test_api_endpoints.py
"""

import pytest
from httpx import ASGITransport, AsyncClient
from app.main import app


@pytest.mark.asyncio
async def test_health_endpoints():
    """Verify root and /healthz endpoints respond successfully."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res_root = await client.get("/")
        assert res_root.status_code == 200
        data_root = res_root.json()
        assert data_root["status"] == "ONLINE"
        assert "District Hospital, Kendrapara" in data_root["hospital"]

        res_health = await client.get("/healthz")
        assert res_health.status_code == 200
        assert res_health.json()["status"] == "HEALTHY"


@pytest.mark.asyncio
async def test_staff_login_and_auth():
    """Verify staff authentication with seed account, pin, and default passwords."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Standard seed password
        login_res = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "D-003", "password": "doctorpassword123"},
        )
        assert login_res.status_code == 200
        data = login_res.json()
        assert "access_token" in data
        assert data["role"] == "DOCTOR"
        assert "Dr. Debi Prasad Jena" in data["full_name"]

        # 2. Station PIN login
        pin_res = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "D-003", "password": "4242"},
        )
        assert pin_res.status_code == 200
        assert "access_token" in pin_res.json()

        # 3. Senior nurse seed login
        sn_res = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "SN-002", "password": "2044"},
        )
        assert sn_res.status_code == 200
        assert sn_res.json()["role"] == "SENIOR_NURSE"


@pytest.mark.asyncio
async def test_kiosk_intake_and_token_allocation():
    """Verify complete kiosk intake generates patient, token, facts, and audit log."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        intake_payload = {
            "patient": {
                "full_name": "Anil Pradhan",
                "year_of_birth": 1968,
                "biological_sex": "MALE",
                "phone": "9876543210",
                "preferred_language": "en",
            },
            "chief_complaint": "Chest discomfort and pressure",
            "complaint_title": "Chest discomfort",
            "duration": "DAYS",
            "pain_score": 8,
            "is_emergency": False,
        }
        res = await client.post("/api/v1/intake/submit", json=intake_payload)
        assert res.status_code == 200
        data = res.json()
        assert data["token_number"] >= 24
        assert data["triage_tier"] in ["RED", "ORANGE"]
        assert "MED-GM-" in data["mrn"]

        # Verify queue reflects the new token
        queue_res = await client.get("/api/v1/queue?department=General%20Medicine")
        assert queue_res.status_code == 200
        queue_data = queue_res.json()
        assert any(item["token_number"] == data["token_number"] for item in queue_data)


@pytest.mark.asyncio
async def test_audit_chain_verification():
    """Verify cryptographic audit ledger integrity check."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # First obtain compliance officer token
        login_res = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "IT-004", "password": "auditpassword123"},
        )
        token = login_res.json()["access_token"]

        headers = {"Authorization": f"Bearer {token}"}
        verify_res = await client.get("/api/v1/audit/verify-chain", headers=headers)
        assert verify_res.status_code == 200
        verify_data = verify_res.json()
        assert verify_data["is_valid"] is True
        assert verify_data["total_entries"] >= 1

