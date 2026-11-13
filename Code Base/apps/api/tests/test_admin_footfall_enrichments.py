"""
AcuMed Clinical Backend Service - Test Suite for Admin Footfall & Surveillance Enrichments
File: tests/test_admin_footfall_enrichments.py

Validates:
- GET /api/v1/admin/footfall with optional district filtering ('all', 'Kendrapara', 'Cuttack', etc.)
- district_distribution in AdminFootfallResponse (Kendrapara, Cuttack, Jajpur, Jagatsinghpur, Khordha, etc.)
- chamber_utilization live gauges (Chambers 1, 2, 3 with active loads and metrics)
- bsky_metrics (total claims auto-approved, amount authorized)
- GET /api/v1/admin/outbreak/alerts and GET /api/v1/admin/outbreak-alerts with district filtering
- 100% backwards compatibility with existing clients and schemas
"""

import pytest
from httpx import ASGITransport, AsyncClient
from app.main import app
from app.schemas.admin import AdminFootfallResponse


@pytest.mark.asyncio
async def test_admin_footfall_enrichment_schema_and_backward_compatibility():
    """Validates AdminFootfallResponse schema, enriched fields, and backward compatibility."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Admin login (A-002, 9900)
        login_res = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "A-002", "password": "9900"},
        )
        assert login_res.status_code == 200
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 1. Baseline footfall request without query parameters
        footfall_res = await client.get("/api/v1/admin/footfall", headers=headers)
        assert footfall_res.status_code == 200
        data = footfall_res.json()

        # Backward compatibility assertions
        assert data["status"] == "OPERATIONAL"
        assert "summary" in data
        assert "registered_today" in data["summary"]
        assert "seen_by_care_team" in data["summary"]
        assert "currently_waiting" in data["summary"]
        assert "median_wait_minutes" in data["summary"]
        assert "tiers" in data
        assert "hourly_arrivals" in data
        assert len(data["hourly_arrivals"]) >= 4
        assert "departments" in data

        # Enriched fields assertions
        # A. District distribution
        assert "district_distribution" in data
        dist_dist = data["district_distribution"]
        assert isinstance(dist_dist, list)
        assert len(dist_dist) >= 5
        dist_names = [d["district"] for d in dist_dist]
        assert "Kendrapara" in dist_names
        assert "Cuttack" in dist_names
        assert "Jajpur" in dist_names
        assert "Jagatsinghpur" in dist_names
        assert "Khordha" in dist_names
        for item in dist_dist:
            assert "district" in item
            assert "count" in item
            assert "percentage" in item
            assert isinstance(item["count"], int)
            assert isinstance(item["percentage"], (int, float))

        # B. Chamber utilization gauges
        assert "chamber_utilization" in data
        chambers = data["chamber_utilization"]
        assert "chamber_1" in chambers
        assert "chamber_2" in chambers
        assert "chamber_3" in chambers

        # Chamber 1 (Resuscitation)
        ch1 = chambers["chamber_1"]
        assert "Resuscitation" in ch1["name"]
        assert ch1["active_load"] >= 1
        assert ch1["capacity"] == 4
        assert ch1["avg_stabilization_time_min"] == 12.0
        assert ch1["stat_ecg_count"] == 8
        assert "metrics" in ch1
        assert ch1["metrics"]["avg_stabilization_time_min"] == 12.0

        # Chamber 2 (Chronic & Geriatric)
        ch2 = chambers["chamber_2"]
        assert "Chronic" in ch2["name"]
        assert "Dr. A. K. Mishra" in ch2["doctor"]
        assert ch2["ncd_followups"] == 34
        assert ch2["bsky_replenishment_count"] == 28
        assert "metrics" in ch2
        assert ch2["metrics"]["ncd_followups"] == 34

        # Chamber 3 (General Medicine OPD)
        ch3 = chambers["chamber_3"]
        assert "General Medicine" in ch3["name"]
        assert "Dr. Debi Prasad Jena" in ch3["doctor"]
        assert ch3["consultation_velocity_per_hr"] == 14.0
        assert "queue_depth" in ch3
        assert "metrics" in ch3

        # C. BSKY metrics
        assert "bsky_metrics" in data
        bsky = data["bsky_metrics"]
        assert "total_claims_auto_approved" in bsky
        assert "amount_authorized" in bsky
        assert bsky["total_claims_auto_approved"] > 0
        assert bsky["amount_authorized"] > 0
        assert "Biju Swasthya Kalyan Yojana" in bsky["scheme_name"]

        # Validate with Pydantic schema model
        validated = AdminFootfallResponse(**data)
        assert validated.status == "OPERATIONAL"


@pytest.mark.asyncio
async def test_admin_footfall_district_filtering():
    """Validates district query parameter filtering on GET /api/v1/admin/footfall."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        login_res = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "A-002", "password": "9900"},
        )
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Filter: All Odisha
        all_res = await client.get("/api/v1/admin/footfall?district=all", headers=headers)
        assert all_res.status_code == 200
        all_data = all_res.json()
        assert all_data["selected_district"] == "All Odisha"
        assert "Statewide" in all_data["facility"]

        # Filter: Cuttack
        cuttack_res = await client.get("/api/v1/admin/footfall?district=Cuttack", headers=headers)
        assert cuttack_res.status_code == 200
        c_data = cuttack_res.json()
        assert c_data["selected_district"] == "Cuttack"
        assert "SCB Medical College" in c_data["facility"]

        # Filter: Khordha
        khordha_res = await client.get("/api/v1/admin/footfall?district=Khordha", headers=headers)
        assert khordha_res.status_code == 200
        kh_data = khordha_res.json()
        assert kh_data["selected_district"] == "Khordha"
        assert "Capital Hospital" in kh_data["facility"]


@pytest.mark.asyncio
async def test_admin_outbreak_alerts_dual_routes_and_district_filtering():
    """Validates both /outbreak-alerts and /outbreak/alerts with district filtering."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        login_res = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "A-002", "password": "9900"},
        )
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 1. Test /outbreak/alerts (new slash-style path)
        res_slash = await client.get("/api/v1/admin/outbreak/alerts", headers=headers)
        assert res_slash.status_code == 200
        slash_data = res_slash.json()
        assert "blocks" in slash_data
        assert len(slash_data["blocks"]) == 9
        assert slash_data["selected_district"] == "Kendrapara"

        # 2. Test /outbreak-alerts (hyphenated path for backward compatibility)
        res_hyphen = await client.get("/api/v1/admin/outbreak-alerts", headers=headers)
        assert res_hyphen.status_code == 200
        hyphen_data = res_hyphen.json()
        assert len(hyphen_data["blocks"]) == 9

        # 3. Test district=Cuttack
        res_cuttack = await client.get("/api/v1/admin/outbreak/alerts?district=Cuttack", headers=headers)
        assert res_cuttack.status_code == 200
        cuttack_data = res_cuttack.json()
        assert cuttack_data["selected_district"] == "Cuttack"
        assert len(cuttack_data["blocks"]) >= 5
        block_names = [b["block_name"] for b in cuttack_data["blocks"]]
        assert "Cuttack Sadar" in block_names

        # 4. Test district=all
        res_all = await client.get("/api/v1/admin/outbreak/alerts?district=all", headers=headers)
        assert res_all.status_code == 200
        assert res_all.json()["selected_district"] == "All Odisha"
