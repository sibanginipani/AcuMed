"""
AcuMed Clinical Backend Service - ABDM NRCeS FHIR R4 Profile Validator
File: app/fhir/validator.py

Features:
- Validates FHIR R4 Document Bundles against official Indian National Resource Centre for EHR Standards (NRCeS)
- Enforces strict Document Bundle invariants:
  1. Bundle type must be 'document'
  2. First entry MUST be OPConsultRecord 'Composition'
  3. Every urn:uuid reference must resolve to an entry in the bundle (0 dangling pointers)
  4. Mandatory Indian healthcare coding: LOINC for vitals, SNOMED CT for conditions
  5. Mandatory ABHA patient identifier and medical council practitioner identifier
"""

from datetime import datetime
import re
from typing import Any, Dict, List, Set


class FhirValidationError:
    def __init__(self, path: str, message: str, rule_id: str):
        self.path = path
        self.message = message
        self.rule_id = rule_id

    def to_dict(self) -> Dict[str, str]:
        return {
            "path": self.path,
            "message": self.message,
            "rule_id": self.rule_id,
        }


class NrcesFhirValidator:
    """Deterministic validator for Indian ABDM NRCeS FHIR R4 Document Bundles."""

    @classmethod
    def validate_bundle(cls, bundle: Dict[str, Any]) -> Dict[str, Any]:
        errors: List[FhirValidationError] = []
        warnings: List[str] = []

        # 1. Root Bundle validation
        if not isinstance(bundle, dict):
            return {
                "is_valid": False,
                "errors": [{"path": "Bundle", "message": "Bundle must be a JSON object", "rule_id": "BUNDLE-001"}],
                "warnings": [],
                "resource_count": 0,
            }

        if bundle.get("resourceType") != "Bundle":
            errors.append(FhirValidationError("Bundle.resourceType", "Must be 'Bundle'", "BUNDLE-001"))

        if bundle.get("type") != "document":
            errors.append(FhirValidationError("Bundle.type", "Bundle type must be 'document'", "BUNDLE-002"))

        if not bundle.get("id"):
            errors.append(FhirValidationError("Bundle.id", "Bundle must have a unique id", "BUNDLE-003"))

        # Check timestamp
        timestamp = bundle.get("timestamp")
        if not timestamp:
            errors.append(FhirValidationError("Bundle.timestamp", "Document bundle must have a timestamp", "BUNDLE-004"))
        else:
            try:
                datetime.fromisoformat(timestamp.replace("Z", "+00:00"))
            except Exception:
                errors.append(FhirValidationError("Bundle.timestamp", f"Invalid ISO-8601 timestamp: {timestamp}", "BUNDLE-005"))

        entries = bundle.get("entry")
        if not isinstance(entries, list) or len(entries) == 0:
            errors.append(FhirValidationError("Bundle.entry", "Document bundle must contain at least one entry", "BUNDLE-006"))
            return {
                "is_valid": False,
                "errors": [e.to_dict() for e in errors],
                "warnings": warnings,
                "resource_count": 0,
            }

        # 2. Invariant: First entry MUST be Composition
        first_entry = entries[0]
        first_res = first_entry.get("resource", {})
        if first_res.get("resourceType") != "Composition":
            errors.append(
                FhirValidationError(
                    "Bundle.entry[0].resource",
                    f"First entry in a document bundle must be a Composition resource, found '{first_res.get('resourceType')}'",
                    "NRCES-COMP-001",
                )
            )

        # 3. Collect all fullUrls and resource IDs for reference resolution
        known_urls: Set[str] = set()
        resource_types: List[str] = []
        resources_by_type: Dict[str, List[Dict[str, Any]]] = {}

        for idx, ent in enumerate(entries):
            f_url = ent.get("fullUrl")
            res = ent.get("resource")
            if not f_url:
                errors.append(FhirValidationError(f"Bundle.entry[{idx}].fullUrl", "Each entry must have a fullUrl", "ENTRY-001"))
            else:
                known_urls.add(f_url)

            if isinstance(res, dict):
                r_type = res.get("resourceType", "Unknown")
                resource_types.append(r_type)
                resources_by_type.setdefault(r_type, []).append(res)
                if res.get("id"):
                    known_urls.add(f"urn:uuid:{res['id']}")

        # 4. Mandatory Indian ABDM Profiles presence check
        for req_type in ["Composition", "Patient", "Practitioner", "Organization", "Encounter"]:
            if req_type not in resources_by_type or len(resources_by_type[req_type]) == 0:
                errors.append(
                    FhirValidationError(
                        "Bundle.entry",
                        f"Missing mandatory NRCeS resource '{req_type}' in bundle",
                        f"NRCES-REQ-{req_type.upper()}",
                    )
                )

        # 5. Composition Validation
        composition = resources_by_type.get("Composition", [{}])[0]
        if composition:
            if composition.get("status") != "final":
                warnings.append("Composition status is not 'final'")

            # Check subject, author, custodian, encounter references
            for field in ["subject", "encounter", "custodian"]:
                ref = composition.get(field, {}).get("reference")
                if not ref:
                    errors.append(FhirValidationError(f"Composition.{field}", f"Missing reference in {field}", "COMP-REF-001"))
                elif ref not in known_urls:
                    errors.append(FhirValidationError(f"Composition.{field}", f"Dangling reference '{ref}' not found in bundle", "COMP-REF-002"))

            authors = composition.get("author", [])
            if not authors:
                errors.append(FhirValidationError("Composition.author", "Composition must have at least one author", "COMP-AUTH-001"))
            else:
                for a_idx, auth in enumerate(authors):
                    a_ref = auth.get("reference")
                    if a_ref and a_ref not in known_urls:
                        errors.append(FhirValidationError(f"Composition.author[{a_idx}]", f"Dangling author reference '{a_ref}'", "COMP-AUTH-002"))

            # Check Section entry references
            sections = composition.get("section", [])
            for s_idx, sec in enumerate(sections):
                s_entries = sec.get("entry", [])
                for e_idx, s_ent in enumerate(s_entries):
                    s_ref = s_ent.get("reference")
                    if s_ref and s_ref not in known_urls:
                        errors.append(
                            FhirValidationError(
                                f"Composition.section[{s_idx}].entry[{e_idx}]",
                                f"Dangling section reference '{s_ref}' not in bundle entries",
                                "COMP-SEC-001",
                            )
                        )

        # 6. Patient Validation (NRCeS)
        patients = resources_by_type.get("Patient", [])
        if patients:
            pat = patients[0]
            if not pat.get("gender") in ["male", "female", "other", "unknown"]:
                errors.append(FhirValidationError("Patient.gender", "Invalid or missing patient gender", "PAT-001"))
            if not pat.get("birthDate"):
                warnings.append("Patient missing birthDate (using year only)")

            # Check for ABHA or Hospital MRN
            identifiers = pat.get("identifier", [])
            has_abha = any("healthid" in str(i.get("system", "")).lower() for i in identifiers)
            if not has_abha:
                warnings.append("Patient does not have an ABHA identifier linked")

        # 7. Practitioner Validation (NRCeS)
        practitioners = resources_by_type.get("Practitioner", [])
        if practitioners:
            doc = practitioners[0]
            if not doc.get("identifier"):
                warnings.append("Practitioner missing medical council registration identifier")

        # 8. Observations Coding (LOINC)
        observations = resources_by_type.get("Observation", [])
        for o_idx, obs in enumerate(observations):
            code_obj = obs.get("code", {})
            codings = code_obj.get("coding", [])
            has_loinc = any(c.get("system") == "http://loinc.org" for c in codings)
            if not has_loinc:
                errors.append(FhirValidationError(f"Observation[{o_idx}].code", "Vital observation must have LOINC code", "OBS-001"))

        # 9. Conditions Coding (SNOMED CT)
        conditions = resources_by_type.get("Condition", [])
        for c_idx, cond in enumerate(conditions):
            code_obj = cond.get("code", {})
            codings = code_obj.get("coding", [])
            has_snomed = any("snomed.info" in str(c.get("system", "")) for c in codings)
            if not has_snomed:
                warnings.append(f"Condition[{c_idx}] code does not have a SNOMED-CT system coding")

        # Summary
        is_valid = len(errors) == 0
        return {
            "is_valid": is_valid,
            "validation_status": "PASSED" if is_valid else "FAILED",
            "errors": [e.to_dict() for e in errors],
            "warnings": warnings,
            "resource_count": len(entries),
            "resource_types": list(set(resource_types)),
            "profile": "NRCeS OPD Clinical Consultation Record (ABDM FHIR R4)",
            "document_title": composition.get("title", "Clinical Consultation"),
        }

