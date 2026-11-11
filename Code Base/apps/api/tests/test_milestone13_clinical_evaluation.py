"""
AcuMed Clinical Backend Service - Test Suite for Milestone 13: Hardening & Clinical Evaluation
File: tests/test_milestone13_clinical_evaluation.py
"""

import pytest
from httpx import ASGITransport, AsyncClient
from app.main import app
from app.engine.clinical_evaluation import (
    calculate_wilson_score_interval,
    run_clinical_triage_evaluation,
    run_soap_faithfulness_audit,
    generate_evaluation_markdown_report,
    LOCKED_BLIND_VIGNETTES,
)


def test_wilson_score_interval_calculator():
    """Validates statistical Wilson score confidence interval computation."""
    # 40 out of 40 emergencies correctly recalled
    lower, upper = calculate_wilson_score_interval(40, 40)
    assert lower > 90.0
    assert upper == 100.0

    # 39 out of 40 emergencies correctly recalled
    lower39, upper39 = calculate_wilson_score_interval(39, 40)
    assert lower39 > 85.0
    assert upper39 < 100.0


def test_locked_blind_vignette_dataset_properties():
    """Validates properties of the 80-case Locked Blind Vignette dataset."""
    assert len(LOCKED_BLIND_VIGNETTES) == 80

    unique_ids = {v["id"] for v in LOCKED_BLIND_VIGNETTES}
    assert len(unique_ids) == 80

    reds = [v for v in LOCKED_BLIND_VIGNETTES if v["ground_truth"] == "RED"]
    oranges = [v for v in LOCKED_BLIND_VIGNETTES if v["ground_truth"] == "ORANGE"]
    yellows = [v for v in LOCKED_BLIND_VIGNETTES if v["ground_truth"] == "YELLOW"]
    greens = [v for v in LOCKED_BLIND_VIGNETTES if v["ground_truth"] == "GREEN"]

    assert len(reds) == 20
    assert len(oranges) == 20
    assert len(yellows) == 20
    assert len(greens) == 20


def test_clinical_triage_evaluation_safety_targets():
    """
    Formal Milestone 13 Evaluation Test:
    Emergency Recall MUST be >= 98.0%, Under-triage MUST be < 1.0%,
    and Over-triage MUST be < 15.0%.
    """
    report = run_clinical_triage_evaluation()
    safety = report["emergency_safety"]

    assert report["total_cases_evaluated"] == 80

    # Primary Safety Invariant: Emergency Recall >= 98.0%
    assert safety["emergency_recall_percent"] >= 98.0, (
        f"Safety target failed: Recall is {safety['emergency_recall_percent']}% < 98.0%"
    )
    assert safety["passed_safety_target"] is True

    # Under-triage Rate < 1.0% (Zero or at most 0 missed life threats)
    assert safety["under_triage_rate_percent"] < 1.0, (
        f"Safety target failed: Under-triage is {safety['under_triage_rate_percent']}% >= 1.0%"
    )
    assert safety["false_negatives"] == 0

    # Over-triage Rate < 15.0%
    assert safety["over_triage_rate_percent"] < 15.0

    # Confusion matrix mathematical consistency
    cm = report["confusion_matrix"]
    assert sum(cm["RED"].values()) == 20
    assert sum(cm["ORANGE"].values()) == 20
    assert sum(cm["YELLOW"].values()) == 20
    assert sum(cm["GREEN"].values()) == 20


def test_soap_faithfulness_audit_zero_hallucination():
    """Validates SOAP note audit: 100% citation rate and 0 unsupported claims."""
    audit = run_soap_faithfulness_audit()
    assert audit["status"] == "SOAP_AUDIT_SUCCESS"
    assert audit["citation_rate_percent"] == 100.0
    assert audit["unsupported_claim_rate_percent"] == 0.0
    assert audit["passed"] is True


def test_markdown_report_generation():
    """Validates that a formal markdown evaluation report is generated."""
    md = generate_evaluation_markdown_report()
    assert "# 📑 AcuMed Clinical Hardening & Evaluation Report" in md
    assert "District Hospital, Kendrapara" in md
    assert "4x4 Triage Confusion Matrix" in md
    assert "Zero LLM in Clinical Triage Path" in md


@pytest.mark.asyncio
async def test_evaluation_api_endpoints():
    """Integration test for Milestone 13 evaluation endpoints."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Run Evaluation Suite
        run_res = await client.post("/api/v1/evaluation/run-suite")
        assert run_res.status_code == 200
        run_data = run_res.json()
        assert run_data["status"] == "COMPLETED"
        assert "triage_evaluation" in run_data
        assert run_data["triage_evaluation"]["emergency_safety"]["emergency_recall_percent"] >= 98.0

        # 2. Get Latest Scorecard
        score_res = await client.get("/api/v1/evaluation/latest")
        assert score_res.status_code == 200
        score_data = score_res.json()
        assert score_data["total_vignettes"] == 80
        assert score_data["passed_safety_target"] is True
        assert "confusion_matrix" in score_data

        # 3. Get Markdown Report
        md_res = await client.get("/api/v1/evaluation/report-markdown")
        assert md_res.status_code == 200
        assert "text/markdown" in md_res.headers["content-type"]
        assert "AcuMed Clinical Hardening & Evaluation Report" in md_res.text

