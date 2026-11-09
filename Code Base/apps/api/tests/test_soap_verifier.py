"""
Unit Tests for Deterministic SOAP Verifier
File: tests/test_soap_verifier.py
"""

from app.engine.soap_verifier import SoapVerifier


def test_soap_verifier_passes_valid_sentence():
    """Sentence citing valid facts without extra numbers or negated terms passes V1-V6."""
    fact_registry = {
        "fact-01": {"raw_value": "Chest discomfort for 2 days", "numeric_value": 2, "is_negated": False},
        "fact-02": {"raw_value": "Pain scale 8", "numeric_value": 8, "is_negated": False},
    }
    sentence = "Patient reports chest discomfort for 2 days with pain level 8."
    template = "Patient presented with chest discomfort for 2 days. Pain score is 8."

    final_text, passed, violations = SoapVerifier.verify_sentence(
        sentence=sentence,
        source_fact_ids=["fact-01", "fact-02"],
        fact_registry=fact_registry,
        template_fallback=template,
    )
    assert passed is True
    assert len(violations) == 0
    assert final_text == sentence


def test_soap_verifier_fails_on_missing_fact_id():
    """Sentence citing non-existent fact ID must fail V1 and revert to template."""
    fact_registry = {
        "fact-01": {"raw_value": "Fever", "is_negated": False},
    }
    sentence = "Patient reports high fever and cough."
    template = "Patient reports fever."

    final_text, passed, violations = SoapVerifier.verify_sentence(
        sentence=sentence,
        source_fact_ids=["fact-01", "fact-missing-99"],
        fact_registry=fact_registry,
        template_fallback=template,
    )
    assert passed is False
    assert final_text == template
    assert any("V1_FAIL" in v for v in violations)


def test_soap_verifier_fails_on_invented_numbers():
    """Sentence containing ungrounded numbers (e.g. invented blood pressure) must fail V2."""
    fact_registry = {
        "fact-01": {"raw_value": "Headache", "is_negated": False},
    }
    sentence = "Patient reports headache with blood pressure 180 over 100."
    template = "Patient reports headache."

    final_text, passed, violations = SoapVerifier.verify_sentence(
        sentence=sentence,
        source_fact_ids=["fact-01"],
        fact_registry=fact_registry,
        template_fallback=template,
    )
    assert passed is False
    assert final_text == template
    assert any("V2_FAIL" in v for v in violations)

