"""
AcuMed Clinical Backend Service - Academic Clinical Evaluation Endpoints
File: app/api/v1/evaluation.py

Features:
- Executes the 80-case Locked Blind Vignette Test Set
- Generates 4x4 Confusion Matrix and emergency recall metrics
- Evaluates SOAP note citation rates and unsupported claim audits
- Exports academic Markdown evaluation report for college presentation
"""

from typing import Any, Dict
from fastapi import APIRouter, Response
from app.engine.clinical_evaluation import (
    run_clinical_triage_evaluation,
    run_soap_faithfulness_audit,
    generate_evaluation_markdown_report,
)

router = APIRouter(prefix="/evaluation", tags=["Clinical Hardening & Evaluation"])


@router.post("/run-suite")
async def run_evaluation_suite() -> Dict[str, Any]:
    """
    Executes the formal Milestone 13 evaluation suite across all 80 locked blind vignettes.
    Calculates 4x4 confusion matrix, Emergency Recall, Under-triage rate, and Wilson 95% CI.
    """
    triage_results = run_clinical_triage_evaluation()
    soap_results = run_soap_faithfulness_audit()

    return {
        "status": "COMPLETED",
        "milestone": "Milestone 13 - Hardening & Clinical Evaluation",
        "triage_evaluation": triage_results,
        "soap_audit": soap_results,
    }


@router.get("/latest")
async def get_latest_evaluation_scorecard() -> Dict[str, Any]:
    """
    Returns summary scorecard of clinical evaluation metrics.
    """
    triage_results = run_clinical_triage_evaluation()
    soap_results = run_soap_faithfulness_audit()

    return {
        "facility": "District Hospital, Kendrapara",
        "total_vignettes": triage_results["total_cases_evaluated"],
        "emergency_recall": triage_results["emergency_safety"]["emergency_recall_percent"],
        "emergency_recall_ci_95": triage_results["emergency_safety"]["confidence_interval_95"],
        "passed_safety_target": triage_results["emergency_safety"]["passed_safety_target"],
        "under_triage_rate": triage_results["emergency_safety"]["under_triage_rate_percent"],
        "over_triage_rate": triage_results["emergency_safety"]["over_triage_rate_percent"],
        "exact_concordance": triage_results["exact_tier_concordance"],
        "soap_citation_rate": soap_results["citation_rate_percent"],
        "soap_unsupported_claim_rate": soap_results["unsupported_claim_rate_percent"],
        "confusion_matrix": triage_results["confusion_matrix"],
    }


@router.get("/report-markdown")
async def get_evaluation_markdown():
    """
    Returns formal Markdown report for college viva, thesis dissertation, and project defense.
    """
    report_md = generate_evaluation_markdown_report()
    return Response(
        content=report_md,
        media_type="text/markdown",
        headers={"Content-Disposition": "inline; filename=acumed_clinical_evaluation_report.md"},
    )

