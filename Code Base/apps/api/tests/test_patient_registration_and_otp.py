"""
Integration Tests for Patient Registration, Mobile OTP Verification, and Backwards Compatibility
File: tests/test_patient_registration_and_otp.py
"""

import pytest
from httpx import ASGITransport, AsyncClient
from app.main import app


@pytest.mark.asyncio
async def test_send_otp():
    """Verify POST /api/v1/auth/send-otp issues sandbox OTP 4242."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.post(
            "/api/v1/auth/send-otp",
            json={"phone": "9876543299"},
        )
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "SUCCESS"
        assert data["message"] == "OTP sent successfully"
        assert data["phone"] == "9876543299"
        assert data["otp"] == "4242"
        assert data["simulated_otp"] == "4242"


@pytest.mark.asyncio
async def test_verify_otp_valid_and_invalid():
    """Verify POST /api/v1/auth/verify-otp handles valid bypass/stored OTP and rejects invalid code."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # First send OTP
        send_res = await client.post(
            "/api/v1/auth/send-otp",
            json={"phone": "9876543288"},
        )
        assert send_res.status_code == 200

        # Valid OTP check (sandbox 4242)
        valid_res = await client.post(
            "/api/v1/auth/verify-otp",
            json={"phone": "9876543288", "otp": "4242"},
        )
        assert valid_res.status_code == 200
        data = valid_res.json()
        assert data["status"] == "SUCCESS"
        assert data["message"] == "OTP verified successfully"
        assert data["verified"] is True
        assert data["phone"] == "9876543288"

        # Invalid OTP check
        invalid_res = await client.post(
            "/api/v1/auth/verify-otp",
            json={"phone": "9876543288", "otp": "9999"},
        )
        assert invalid_res.status_code == 400
        assert "Invalid or expired OTP" in invalid_res.json()["detail"]


@pytest.mark.asyncio
async def test_patient_registration_full_lifecycle():
    """
    Verify POST /api/v1/auth/patient-register creates Patient, Encounter,
    and returns PatientLoginResponse with access token.
    """
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        reg_payload = {
            "full_name": "Sarat Chandra Nayak",
            "phone": "9876543277",
            "year_of_birth": 1965,
            "biological_sex": "MALE",
            "preferred_language": "or",
            "village_or_block": "Pattamundai",
            "bsky_card_no": "BSKY-OD-987701",
            "abha_id": "91-8877-6655-4433",
        }
        res = await client.post("/api/v1/auth/patient-register", json=reg_payload)
        assert res.status_code == 200
        data = res.json()

        # Check PatientLoginResponse contract
        assert data["full_name"] == "Sarat Chandra Nayak"
        assert data["phone"] == "9876543277"
        assert data["sex"] == "MALE"
        assert data["preferred_language"] == "or"
        assert data["village_or_block"] == "Pattamundai"
        assert data["bsky_card_no"] == "BSKY-OD-987701"
        assert data["abha_id"] == "91-8877-6655-4433"
        assert data["age"] == 2026 - 1965
        assert data["token_number"] >= 24
        assert "access_token" in data
        assert len(data["access_token"]) > 20
        assert data["department"] == "General Medicine"
        assert data["status"] in ["WAITING_NURSE", "WAITING_CONSULTATION"]

        # Verify that verify-otp now reports is_registered as True
        verify_res = await client.post(
            "/api/v1/auth/verify-otp",
            json={"phone": "9876543277", "otp": "4242"},
        )
        assert verify_res.status_code == 200
        assert verify_res.json()["is_registered"] is True


@pytest.mark.asyncio
async def test_patient_register_idempotent_update():
    """Verify re-registering or updating details for an existing phone number updates profile cleanly."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Initial registration from Rajkanika
        res1 = await client.post(
            "/api/v1/auth/patient-register",
            json={
                "full_name": "Kamala Dei",
                "phone": "9876543266",
                "year_of_birth": 1975,
                "biological_sex": "FEMALE",
                "preferred_language": "or",
                "village_or_block": "Rajkanika",
            },
        )
        assert res1.status_code == 200
        p_id = res1.json()["patient_id"]

        # Update name and village
        res2 = await client.post(
            "/api/v1/auth/patient-register",
            json={
                "full_name": "Kamala Dei Nayak",
                "phone": "9876543266",
                "year_of_birth": 1975,
                "biological_sex": "FEMALE",
                "preferred_language": "or",
                "village_or_block": "Kendrapara Sadar",
                "bsky_card_no": "BSKY-OD-554433",
            },
        )
        assert res2.status_code == 200
        data2 = res2.json()
        assert data2["patient_id"] == p_id
        assert data2["full_name"] == "Kamala Dei Nayak"
        assert data2["village_or_block"] == "Kendrapara Sadar"
        assert data2["bsky_card_no"] == "BSKY-OD-554433"


@pytest.mark.asyncio
async def test_backwards_compatibility_existing_endpoints():
    """Verify existing /auth/login and /auth/patient-login continue to function without disruption."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Staff login
        staff_res = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "D-003", "password": "doctorpassword123"},
        )
        assert staff_res.status_code == 200
        staff_data = staff_res.json()
        assert staff_data["role"] == "DOCTOR"
        assert "access_token" in staff_data

        # 2. Staff me profile
        me_res = await client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {staff_data['access_token']}"},
        )
        assert me_res.status_code == 200
        assert me_res.json()["role"] == "DOCTOR"

        # 3. Patient login (legacy quick login)
        pat_res = await client.post(
            "/api/v1/auth/patient-login",
            json={
                "phone": "9876543210",
                "full_name": "Anil Pradhan",
                "year_of_birth": 1968,
                "biological_sex": "MALE",
                "token_number": 24,
            },
        )
        assert pat_res.status_code == 200
        pat_data = pat_res.json()
        assert pat_data["full_name"] == "Anil Pradhan"
        assert pat_data["token_number"] >= 24
        assert "access_token" in pat_data


@pytest.mark.asyncio
async def test_phone_uid_registration_and_strict_login():
    """
    Verify Phone-as-UID Registration & Authentication Flow:
    1. Register new patient without password -> auto-generates default initial_password = last 4 digits
    2. Login with unknown phone -> HTTP 404 with clear register directive
    3. Login with registered phone and wrong password -> HTTP 401 with incorrect password detail
    4. Login with registered phone and correct PIN (last 4 digits / 4242) -> HTTP 200 OK
    """
    import uuid
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        unique_suffix = f"{uuid.uuid4().int % 100000000:08d}"
        test_phone = f"98{unique_suffix}"
        expected_pin = test_phone[-4:]

        # 1. Unknown phone login -> must return 404
        unreg_res = await client.post(
            "/api/v1/auth/patient-login",
            json={"phone": test_phone, "password": "wrongpassword"},
        )
        assert unreg_res.status_code == 404
        assert "No account registered with this phone number" in unreg_res.json()["detail"]

        # 2. Register new patient without providing password
        reg_res = await client.post(
            "/api/v1/auth/patient-register",
            json={
                "full_name": "Bibhuti Bhusan Das",
                "phone": test_phone,
                "year_of_birth": 1982,
                "biological_sex": "MALE",
                "preferred_language": "or",
                "village_or_block": "Aul",
            },
        )
        assert reg_res.status_code == 200
        reg_data = reg_res.json()
        assert reg_data["full_name"] == "Bibhuti Bhusan Das"
        assert reg_data["initial_password"] == expected_pin
        assert "access_token" in reg_data

        # 3. Login with wrong password -> must return 401
        wrong_res = await client.post(
            "/api/v1/auth/patient-login",
            json={"phone": test_phone, "password": "wrongpassword999"},
        )
        assert wrong_res.status_code == 401
        assert "Incorrect password for this phone number." in wrong_res.json()["detail"]

        # 4. Login with correct default PIN (last 4 digits of phone) -> 200 OK
        ok_res = await client.post(
            "/api/v1/auth/patient-login",
            json={"phone": test_phone, "password": expected_pin},
        )
        assert ok_res.status_code == 200
        ok_data = ok_res.json()
        assert ok_data["full_name"] == "Bibhuti Bhusan Das"
        assert ok_data["initial_password"] == expected_pin
        assert "access_token" in ok_data

        # 5. Login with standard sandbox bypass code 4242 -> 200 OK
        bypass_res = await client.post(
            "/api/v1/auth/patient-login",
            json={"phone": test_phone, "password": "4242"},
        )
        assert bypass_res.status_code == 200
        assert bypass_res.json()["full_name"] == "Bibhuti Bhusan Das"

