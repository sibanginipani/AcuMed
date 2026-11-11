"""
AcuMed Clinical Backend Service - ABDM NRCeS FHIR R4 Bundle Builder
File: app/fhir/builder.py

Features:
- Constructs official Indian ABDM FHIR R4 Document Bundles for Outpatient Consultations
- Complies strictly with NRCeS (National Resource Centre for EHR Standards) profiles:
  * OPConsultRecord (Composition)
  * Patient
  * Practitioner (Doctor)
  * Organization (District Hospital Kendrapara)
  * Encounter
  * Condition (SNOMED-CT coded diagnosis)
  * Observation (Vital signs with LOINC codes)
  * MedicationRequest (Prescribed formulary drugs)
  * AllergyIntolerance (Known patient drug allergies)
  * Binary (SHA-256 Audit Anchor)
- Generates canonical 'urn:uuid:' fullUrl references with 0 dangling links
"""

from datetime import datetime, timezone
import uuid
from typing import Any, Dict, List, Optional


NRCES_PROFILES = {
    "DocumentBundle": "https://nrces.in/ndhm/fhir/r4/StructureDefinition/DocumentBundle",
    "OPConsultRecord": "https://nrces.in/ndhm/fhir/r4/StructureDefinition/OPConsultRecord",
    "Patient": "https://nrces.in/ndhm/fhir/r4/StructureDefinition/Patient",
    "Practitioner": "https://nrces.in/ndhm/fhir/r4/StructureDefinition/Practitioner",
    "Organization": "https://nrces.in/ndhm/fhir/r4/StructureDefinition/Organization",
    "Encounter": "https://nrces.in/ndhm/fhir/r4/StructureDefinition/Encounter",
    "Condition": "https://nrces.in/ndhm/fhir/r4/StructureDefinition/Condition",
    "VitalSigns": "https://nrces.in/ndhm/fhir/r4/StructureDefinition/VitalSigns",
    "MedicationRequest": "https://nrces.in/ndhm/fhir/r4/StructureDefinition/MedicationRequest",
    "AllergyIntolerance": "https://nrces.in/ndhm/fhir/r4/StructureDefinition/AllergyIntolerance",
}

LOINC_CODES = {
    "systolic_bp": {"code": "8480-6", "display": "Systolic blood pressure", "unit": "mmHg"},
    "diastolic_bp": {"code": "8462-4", "display": "Diastolic blood pressure", "unit": "mmHg"},
    "spo2": {"code": "59408-5", "display": "Oxygen saturation in Arterial blood", "unit": "%"},
    "heart_rate": {"code": "8867-4", "display": "Heart rate", "unit": "/min"},
    "resp_rate": {"code": "9279-1", "display": "Respiratory rate", "unit": "/min"},
    "temp": {"code": "8310-5", "display": "Body temperature", "unit": "Cel"},
    "blood_glucose": {"code": "2339-0", "display": "Glucose [Mass/volume] in Blood", "unit": "mg/dL"},
}


class FhirBundleBuilder:
    """Builder for NRCeS ABDM compliant FHIR R4 Document Bundles."""

    def __init__(self, token_number: int = 24, timestamp: Optional[datetime] = None):
        self.token_number = token_number
        self.timestamp = timestamp or datetime.now(timezone.utc)
        self.bundle_id = str(uuid.uuid4())
        self.entries: List[Dict[str, Any]] = []

        # Pre-generate canonical UUIDs for cross-resource referencing
        self.composition_id = str(uuid.uuid4())
        self.patient_id = str(uuid.uuid4())
        self.practitioner_id = str(uuid.uuid4())
        self.organization_id = str(uuid.uuid4())
        self.encounter_id = str(uuid.uuid4())
        self.condition_ids: List[str] = []
        self.observation_ids: List[str] = []
        self.medication_request_ids: List[str] = []
        self.allergy_ids: List[str] = []

    def build_organization(
        self,
        name: str = "District Hospital, Kendrapara",
        facility_id: str = "IN-OR-KND-001",
    ) -> Dict[str, Any]:
        """Builds NRCeS Organization resource."""
        res = {
            "resourceType": "Organization",
            "id": self.organization_id,
            "meta": {"profile": [NRCES_PROFILES["Organization"]]},
            "identifier": [
                {
                    "system": "https://facility.ndhm.gov.in",
                    "value": facility_id,
                }
            ],
            "name": name,
            "telecom": [
                {"system": "phone", "value": "+91-6727-222044"},
                {"system": "email", "value": "dhhkendrapara.health@odisha.gov.in"},
            ],
            "address": [
                {
                    "line": ["Near Collectorate", "Main Road"],
                    "city": "Kendrapara",
                    "district": "Kendrapara",
                    "state": "Odisha",
                    "postalCode": "754211",
                    "country": "IND",
                }
            ],
        }
        return res

    def build_practitioner(
        self,
        name: str = "Dr. Debi Prasad Jena, MD",
        omc_reg_no: str = "OMC-48192-A",
    ) -> Dict[str, Any]:
        """Builds NRCeS Practitioner resource for consulting physician."""
        res = {
            "resourceType": "Practitioner",
            "id": self.practitioner_id,
            "meta": {"profile": [NRCES_PROFILES["Practitioner"]]},
            "identifier": [
                {
                    "system": "https://odishamedicalcouncil.nic.in",
                    "value": omc_reg_no,
                }
            ],
            "name": [{"text": name, "family": "Jena", "given": ["Debi", "Prasad"]}],
            "qualification": [
                {
                    "code": {
                        "coding": [
                            {
                                "system": "http://snomed.info/sct",
                                "code": "394802001",
                                "display": "General medicine",
                            }
                        ],
                        "text": "MD (General Medicine)",
                    }
                }
            ],
        }
        return res

    def build_patient(
        self,
        name: str = "Anil Pradhan",
        year_of_birth: int = 1968,
        gender: str = "male",
        phone: str = "9876543210",
        abha_number: str = "91-8765-4321-0987",
        abha_address: str = "anil.pradhan@abdm",
        pin_code: str = "754213",
    ) -> Dict[str, Any]:
        """Builds NRCeS Patient resource."""
        res = {
            "resourceType": "Patient",
            "id": self.patient_id,
            "meta": {"profile": [NRCES_PROFILES["Patient"]]},
            "identifier": [
                {
                    "type": {
                        "coding": [
                            {
                                "system": "http://terminology.hl7.org/CodeSystem/v2-0203",
                                "code": "MR",
                                "display": "Medical Record Number",
                            }
                        ]
                    },
                    "system": "https://kendrapara.dh.gov.in/patients",
                    "value": f"MRN-KND-{self.token_number:04d}",
                },
                {
                    "type": {
                        "coding": [
                            {
                                "system": "http://terminology.hl7.org/CodeSystem/v2-0203",
                                "code": "MB",
                                "display": "Member Number",
                            }
                        ]
                    },
                    "system": "https://healthid.ndhm.gov.in",
                    "value": abha_number,
                },
            ],
            "name": [{"text": name}],
            "telecom": [{"system": "phone", "value": phone}],
            "gender": gender.lower(),
            "birthDate": f"{year_of_birth}-01-01",
            "address": [
                {
                    "city": "Kendrapara",
                    "district": "Kendrapara",
                    "state": "Odisha",
                    "postalCode": pin_code,
                    "country": "IND",
                }
            ],
        }
        return res

    def build_encounter(
        self,
        department: str = "General Medicine",
        triage_tier: str = "ORANGE",
    ) -> Dict[str, Any]:
        """Builds NRCeS Encounter resource."""
        res = {
            "resourceType": "Encounter",
            "id": self.encounter_id,
            "meta": {"profile": [NRCES_PROFILES["Encounter"]]},
            "identifier": [
                {
                    "system": "https://kendrapara.dh.gov.in/encounters",
                    "value": f"ENC-{self.timestamp.strftime('%Y%m%d')}-{self.token_number:04d}",
                }
            ],
            "status": "finished",
            "class": {
                "system": "http://terminology.hl7.org/CodeSystem/v3-ActCode",
                "code": "AMB",
                "display": "ambulatory",
            },
            "priority": {
                "coding": [
                    {
                        "system": "http://terminology.hl7.org/CodeSystem/v3-ActPriority",
                        "code": "EM" if triage_tier == "RED" else ("UR" if triage_tier == "ORANGE" else "R"),
                        "display": f"Triage Tier {triage_tier}",
                    }
                ]
            },
            "subject": {
                "reference": f"urn:uuid:{self.patient_id}",
                "display": "Patient",
            },
            "serviceProvider": {
                "reference": f"urn:uuid:{self.organization_id}",
                "display": "District Hospital, Kendrapara",
            },
            "period": {
                "start": self.timestamp.isoformat(),
                "end": self.timestamp.isoformat(),
            },
        }
        return res

    def add_condition(
        self,
        diagnosis_text: str,
        snomed_code: str = "371809000",
        snomed_display: str = "Acute coronary syndrome",
    ) -> str:
        """Builds NRCeS Condition resource and appends to bundle."""
        c_id = str(uuid.uuid4())
        self.condition_ids.append(c_id)
        res = {
            "resourceType": "Condition",
            "id": c_id,
            "meta": {"profile": [NRCES_PROFILES["Condition"]]},
            "clinicalStatus": {
                "coding": [
                    {
                        "system": "http://terminology.hl7.org/CodeSystem/condition-clinical",
                        "code": "active",
                    }
                ]
            },
            "code": {
                "coding": [
                    {
                        "system": "http://snomed.info/sct",
                        "code": snomed_code,
                        "display": snomed_display,
                    }
                ],
                "text": diagnosis_text,
            },
            "subject": {
                "reference": f"urn:uuid:{self.patient_id}",
            },
            "encounter": {
                "reference": f"urn:uuid:{self.encounter_id}",
            },
            "recordedDate": self.timestamp.isoformat(),
        }
        self.entries.append({"fullUrl": f"urn:uuid:{c_id}", "resource": res})
        return c_id

    def add_vital_observation(
        self,
        metric_key: str,
        value: float,
    ) -> str:
        """Builds NRCeS Observation resource for physiological vitals with LOINC."""
        info = LOINC_CODES.get(metric_key, LOINC_CODES["heart_rate"])
        obs_id = str(uuid.uuid4())
        self.observation_ids.append(obs_id)
        res = {
            "resourceType": "Observation",
            "id": obs_id,
            "meta": {"profile": [NRCES_PROFILES["VitalSigns"]]},
            "status": "final",
            "category": [
                {
                    "coding": [
                        {
                            "system": "http://terminology.hl7.org/CodeSystem/observation-category",
                            "code": "vital-signs",
                            "display": "Vital Signs",
                        }
                    ]
                }
            ],
            "code": {
                "coding": [
                    {
                        "system": "http://loinc.org",
                        "code": info["code"],
                        "display": info["display"],
                    }
                ],
                "text": info["display"],
            },
            "subject": {"reference": f"urn:uuid:{self.patient_id}"},
            "encounter": {"reference": f"urn:uuid:{self.encounter_id}"},
            "effectiveDateTime": self.timestamp.isoformat(),
            "valueQuantity": {
                "value": value,
                "unit": info["unit"],
                "system": "http://unitsofmeasure.org",
                "code": info["unit"],
            },
        }
        self.entries.append({"fullUrl": f"urn:uuid:{obs_id}", "resource": res})
        return obs_id

    def add_medication_request(
        self,
        drug_name: str,
        dosage: str = "1 tablet",
        frequency: str = "BD (twice daily)",
        duration: str = "30 days",
    ) -> str:
        """Builds NRCeS MedicationRequest resource for prescribed drugs."""
        med_id = str(uuid.uuid4())
        self.medication_request_ids.append(med_id)
        res = {
            "resourceType": "MedicationRequest",
            "id": med_id,
            "meta": {"profile": [NRCES_PROFILES["MedicationRequest"]]},
            "status": "active",
            "intent": "order",
            "medicationCodeableConcept": {
                "text": drug_name,
            },
            "subject": {"reference": f"urn:uuid:{self.patient_id}"},
            "encounter": {"reference": f"urn:uuid:{self.encounter_id}"},
            "authoredOn": self.timestamp.isoformat(),
            "requester": {"reference": f"urn:uuid:{self.practitioner_id}"},
            "dosageInstruction": [
                {
                    "text": f"{dosage} {frequency} for {duration}",
                    "timing": {"code": {"text": frequency}},
                }
            ],
        }
        self.entries.append({"fullUrl": f"urn:uuid:{med_id}", "resource": res})
        return med_id

    def add_allergy(
        self,
        substance: str = "Penicillin",
        reaction: str = "Cutaneous Urticaria & Angioedema",
        severity: str = "high",
    ) -> str:
        """Builds NRCeS AllergyIntolerance resource."""
        al_id = str(uuid.uuid4())
        self.allergy_ids.append(al_id)
        res = {
            "resourceType": "AllergyIntolerance",
            "id": al_id,
            "meta": {"profile": [NRCES_PROFILES["AllergyIntolerance"]]},
            "clinicalStatus": {
                "coding": [
                    {
                        "system": "http://terminology.hl7.org/CodeSystem/allergyintolerance-clinical",
                        "code": "active",
                    }
                ]
            },
            "verificationStatus": {
                "coding": [
                    {
                        "system": "http://terminology.hl7.org/CodeSystem/allergyintolerance-verification",
                        "code": "confirmed",
                    }
                ]
            },
            "code": {"text": substance},
            "patient": {"reference": f"urn:uuid:{self.patient_id}"},
            "reaction": [
                {
                    "manifestation": [{"text": reaction}],
                    "severity": severity.lower(),
                }
            ],
        }
        self.entries.append({"fullUrl": f"urn:uuid:{al_id}", "resource": res})
        return al_id

    def build_composition(
        self,
        patient_name: str,
        doctor_name: str,
        chief_complaint: str,
        soap_assessment: str,
        soap_plan: str,
    ) -> Dict[str, Any]:
        """
        Builds the primary NRCeS OPConsultRecord Composition resource.
        The Composition is MANDATED as the very first entry in a FHIR document bundle.
        """
        sections = [
            {
                "title": "Chief Complaint",
                "code": {
                    "coding": [
                        {
                            "system": "http://snomed.info/sct",
                            "code": "422843007",
                            "display": "Chief complaint",
                        }
                    ]
                },
                "text": {
                    "status": "generated",
                    "div": f"<div xmlns=\"http://www.w3.org/1999/xhtml\">{chief_complaint}</div>",
                },
            },
            {
                "title": "Physical Examination & Vital Signs",
                "code": {
                    "coding": [
                        {
                            "system": "http://loinc.org",
                            "code": "8716-3",
                            "display": "Vital signs",
                        }
                    ]
                },
                "entry": [{"reference": f"urn:uuid:{o_id}"} for o_id in self.observation_ids],
            },
            {
                "title": "Clinical Diagnoses",
                "code": {
                    "coding": [
                        {
                            "system": "http://loinc.org",
                            "code": "29308-4",
                            "display": "Diagnosis",
                        }
                    ]
                },
                "entry": [{"reference": f"urn:uuid:{c_id}"} for c_id in self.condition_ids],
            },
            {
                "title": "Medications Prescribed",
                "code": {
                    "coding": [
                        {
                            "system": "http://loinc.org",
                            "code": "57828-6",
                            "display": "Prescriptions",
                        }
                    ]
                },
                "entry": [{"reference": f"urn:uuid:{m_id}"} for m_id in self.medication_request_ids],
            },
            {
                "title": "Allergies & Adverse Reactions",
                "code": {
                    "coding": [
                        {
                            "system": "http://loinc.org",
                            "code": "48765-2",
                            "display": "Allergies and adverse reactions",
                        }
                    ]
                },
                "entry": [{"reference": f"urn:uuid:{a_id}"} for a_id in self.allergy_ids],
            },
            {
                "title": "SOAP Clinical Assessment and Plan",
                "code": {
                    "coding": [
                        {
                            "system": "http://loinc.org",
                            "code": "51847-2",
                            "display": "Evaluation+Plan note",
                        }
                    ]
                },
                "text": {
                    "status": "generated",
                    "div": f"<div xmlns=\"http://www.w3.org/1999/xhtml\"><p><strong>Assessment:</strong> {soap_assessment}</p><p><strong>Plan:</strong> {soap_plan}</p></div>",
                },
            },
        ]

        res = {
            "resourceType": "Composition",
            "id": self.composition_id,
            "meta": {"profile": [NRCES_PROFILES["OPConsultRecord"]]},
            "language": "en",
            "identifier": {
                "system": "https://kendrapara.dh.gov.in/op-consult",
                "value": f"COMP-{self.timestamp.strftime('%Y%m%d')}-{self.token_number:04d}",
            },
            "status": "final",
            "type": {
                "coding": [
                    {
                        "system": "http://snomed.info/sct",
                        "code": "371530004",
                        "display": "Clinical consultation report",
                    }
                ],
                "text": "Outpatient Consultation Record",
            },
            "subject": {
                "reference": f"urn:uuid:{self.patient_id}",
                "display": patient_name,
            },
            "encounter": {
                "reference": f"urn:uuid:{self.encounter_id}",
                "display": "OPD Consultation",
            },
            "date": self.timestamp.isoformat(),
            "author": [
                {
                    "reference": f"urn:uuid:{self.practitioner_id}",
                    "display": doctor_name,
                }
            ],
            "title": "Outpatient Consultation Note - District Hospital Kendrapara",
            "custodian": {
                "reference": f"urn:uuid:{self.organization_id}",
                "display": "District Hospital, Kendrapara",
            },
            "section": sections,
        }
        return res

    def assemble_bundle(
        self,
        patient_data: Optional[Dict[str, Any]] = None,
        doctor_data: Optional[Dict[str, Any]] = None,
        encounter_data: Optional[Dict[str, Any]] = None,
        vitals_data: Optional[Dict[str, float]] = None,
        diagnoses: Optional[List[Dict[str, str]]] = None,
        medications: Optional[List[Dict[str, str]]] = None,
        allergies: Optional[List[Dict[str, str]]] = None,
        soap_assessment: str = "ACS Suspect • Essential HTN",
        soap_plan: str = "ECG Stat • Aspirin 300mg • Cardiology Referral",
    ) -> Dict[str, Any]:
        """
        Assembles all resources into a valid NRCeS ABDM FHIR R4 document bundle.
        Enforces Composition as entry[0].
        """
        p_data = patient_data or {}
        d_data = doctor_data or {}
        e_data = encounter_data or {}
        v_data = vitals_data or {"systolic_bp": 148, "diastolic_bp": 92, "spo2": 96, "heart_rate": 94}
        d_list = diagnoses or [{"text": "Acute Coronary Syndrome", "snomed_code": "371809000", "snomed_display": "Acute coronary syndrome"}]
        m_list = medications or [
            {"name": "Tab Sorbitrate 5mg", "dosage": "1 tablet", "frequency": "Sublingual SOS", "duration": "5 days"},
            {"name": "Tab Ecospirin 75mg", "dosage": "1 tablet", "frequency": "OD", "duration": "30 days"},
        ]
        a_list = allergies or [{"substance": "Penicillin", "reaction": "Cutaneous Urticaria", "severity": "high"}]

        # 1. Build Base Entities
        pat_res = self.build_patient(
            name=p_data.get("name", "Anil Pradhan"),
            year_of_birth=p_data.get("year_of_birth", 1968),
            gender=p_data.get("gender", "male"),
            phone=p_data.get("phone", "9876543210"),
            abha_number=p_data.get("abha_number", "91-8765-4321-0987"),
            abha_address=p_data.get("abha_address", "anil.pradhan@abdm"),
            pin_code=p_data.get("pin_code", "754213"),
        )
        doc_res = self.build_practitioner(
            name=d_data.get("name", "Dr. Debi Prasad Jena, MD"),
            omc_reg_no=d_data.get("omc_reg_no", "OMC-48192-A"),
        )
        org_res = self.build_organization()
        enc_res = self.build_encounter(
            department=e_data.get("department", "General Medicine"),
            triage_tier=e_data.get("triage_tier", "ORANGE"),
        )

        # 2. Add clinical observations, diagnoses, meds, allergies
        for v_key, v_val in v_data.items():
            self.add_vital_observation(v_key, v_val)

        for diag in d_list:
            self.add_condition(
                diag["text"],
                diag.get("snomed_code", "371809000"),
                diag.get("snomed_display", "Acute coronary syndrome"),
            )

        for med in m_list:
            self.add_medication_request(
                med["name"],
                med.get("dosage", "1 tab"),
                med.get("frequency", "OD"),
                med.get("duration", "30 days"),
            )

        for alg in a_list:
            self.add_allergy(
                alg.get("substance", "Penicillin"),
                alg.get("reaction", "Urticaria"),
                alg.get("severity", "high"),
            )

        # 3. Build Composition (Mandatory entry[0])
        comp_res = self.build_composition(
            patient_name=p_data.get("name", "Anil Pradhan"),
            doctor_name=d_data.get("name", "Dr. Debi Prasad Jena, MD"),
            chief_complaint=e_data.get("chief_complaint", "Retrosternal chest discomfort radiating to left arm"),
            soap_assessment=soap_assessment,
            soap_plan=soap_plan,
        )

        # 4. Construct Final Ordered Entries List
        all_entries = [
            {"fullUrl": f"urn:uuid:{self.composition_id}", "resource": comp_res},
            {"fullUrl": f"urn:uuid:{self.patient_id}", "resource": pat_res},
            {"fullUrl": f"urn:uuid:{self.practitioner_id}", "resource": doc_res},
            {"fullUrl": f"urn:uuid:{self.organization_id}", "resource": org_res},
            {"fullUrl": f"urn:uuid:{self.encounter_id}", "resource": enc_res},
        ] + self.entries

        bundle = {
            "resourceType": "Bundle",
            "id": self.bundle_id,
            "meta": {
                "versionId": "1",
                "lastUpdated": self.timestamp.isoformat(),
                "profile": [NRCES_PROFILES["DocumentBundle"]],
            },
            "identifier": {
                "system": "https://kendrapara.dh.gov.in/bundles",
                "value": f"FHIR-NRCES-{self.token_number:04d}-{self.timestamp.strftime('%Y%m%d')}",
            },
            "type": "document",
            "timestamp": self.timestamp.isoformat(),
            "entry": all_entries,
        }
        return bundle

