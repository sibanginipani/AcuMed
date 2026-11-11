"""
AcuMed Clinical Backend Service - Synthetic ABDM Patient Dataset
File: app/fhir/synthetic_dataset.py

Purpose:
Generates 10 diverse, clinician-approved synthetic patient consultation encounters
for District Hospital Kendrapara. Used for automated ABDM NRCeS FHIR R4 compliance
auditing and college presentation evaluation.
"""

from typing import Any, Dict, List
from app.fhir.builder import FhirBundleBuilder

SYNTHETIC_COHORT = [
    {
        "token_number": 24,
        "patient": {"name": "Anil Pradhan", "year_of_birth": 1968, "gender": "male", "phone": "9876543210", "pin_code": "754213", "abha_number": "91-8765-4321-0987"},
        "encounter": {"department": "General Medicine", "triage_tier": "ORANGE", "chief_complaint": "Acute retrosternal chest tightness with diaphoresis"},
        "vitals": {"systolic_bp": 148, "diastolic_bp": 92, "spo2": 96, "heart_rate": 94, "blood_glucose": 142},
        "diagnoses": [{"text": "Acute Coronary Syndrome Suspect", "snomed_code": "371809000", "snomed_display": "Acute coronary syndrome"}],
        "medications": [
            {"name": "Tab Sorbitrate 5mg", "dosage": "1 tablet", "frequency": "Sublingual SOS", "duration": "5 days"},
            {"name": "Tab Ecospirin 75mg", "dosage": "1 tablet", "frequency": "OD", "duration": "30 days"},
            {"name": "Tab Atorva 20mg", "dosage": "1 tablet", "frequency": "HS", "duration": "30 days"},
        ],
        "allergies": [{"substance": "Penicillin", "reaction": "Cutaneous Urticaria", "severity": "high"}],
        "soap_assessment": "Possible unstable angina or non-ST elevation ACS.",
        "soap_plan": "Stat 12-lead ECG. Aspirin 300mg chewable. Urgent cardiology transfer.",
    },
    {
        "token_number": 25,
        "patient": {"name": "Bichitra Behera", "year_of_birth": 1980, "gender": "female", "phone": "9876543211", "pin_code": "754215", "abha_number": "91-8765-4321-0988"},
        "encounter": {"department": "General Medicine", "triage_tier": "GREEN", "chief_complaint": "Routine follow-up for uncontrolled high blood sugars and polydipsia"},
        "vitals": {"systolic_bp": 130, "diastolic_bp": 82, "spo2": 98, "heart_rate": 78, "blood_glucose": 184},
        "diagnoses": [{"text": "Type 2 Diabetes Mellitus", "snomed_code": "44054006", "snomed_display": "Type 2 diabetes mellitus"}],
        "medications": [
            {"name": "Tab Metformin 500mg", "dosage": "1 tablet", "frequency": "BD with meals", "duration": "60 days"},
            {"name": "Tab Glimepiride 1mg", "dosage": "1 tablet", "frequency": "OD before breakfast", "duration": "60 days"},
        ],
        "allergies": [],
        "soap_assessment": "Type 2 Diabetes Mellitus with sub-optimal glycemic control.",
        "soap_plan": "Up-titrate Metformin. Order HbA1c and Serum Creatinine. Dietary counseling.",
    },
    {
        "token_number": 26,
        "patient": {"name": "Subash Chandra Jena", "year_of_birth": 1962, "gender": "male", "phone": "9876543212", "pin_code": "754211", "abha_number": "91-8765-4321-0989"},
        "encounter": {"department": "General Medicine", "triage_tier": "ORANGE", "chief_complaint": "Exertional dyspnea and productive cough for 4 days"},
        "vitals": {"systolic_bp": 136, "diastolic_bp": 84, "spo2": 91, "heart_rate": 102, "resp_rate": 26},
        "diagnoses": [{"text": "Chronic Obstructive Pulmonary Disease Exacerbation", "snomed_code": "195951007", "snomed_display": "Acute exacerbation of COPD"}],
        "medications": [
            {"name": "Inhaler Salbutamol 100mcg", "dosage": "2 puffs", "frequency": "QID", "duration": "14 days"},
            {"name": "Tab Doxycycline 100mg", "dosage": "1 capsule", "frequency": "BD", "duration": "5 days"},
        ],
        "allergies": [],
        "soap_assessment": "Acute infective exacerbation of COPD with mild hypoxemia.",
        "soap_plan": "Supplemental oxygen 2 L/min via nasal cannula. Nebulization with Duolin. Chest X-ray PA view.",
    },
    {
        "token_number": 27,
        "patient": {"name": "Gitanjali Das", "year_of_birth": 1994, "gender": "female", "phone": "9876543213", "pin_code": "754213", "abha_number": "91-8765-4321-0990"},
        "encounter": {"department": "General Medicine", "triage_tier": "YELLOW", "chief_complaint": "Multiple episodes of watery diarrhea and vomiting since morning"},
        "vitals": {"systolic_bp": 106, "diastolic_bp": 68, "spo2": 98, "heart_rate": 96, "temp": 37.8},
        "diagnoses": [{"text": "Acute Gastroenteritis with Dehydration", "snomed_code": "154269000", "snomed_display": "Acute gastroenteritis"}],
        "medications": [
            {"name": "Oral Rehydration Salts (ORS)", "dosage": "1 sachet in 1L water", "frequency": "Ad libitum", "duration": "3 days"},
            {"name": "Tab Ondansetron 4mg", "dosage": "1 tablet", "frequency": "TDS before meals", "duration": "3 days"},
            {"name": "Tab Ciprofloxacin 500mg", "dosage": "1 tablet", "frequency": "BD", "duration": "5 days"},
        ],
        "allergies": [],
        "soap_assessment": "Acute gastroenteritis with mild-moderate volume depletion.",
        "soap_plan": "Aggressive oral rehydration. Stool examination. Return if vomiting persists or sunken eyes.",
    },
    {
        "token_number": 28,
        "patient": {"name": "Pravakar Nayak", "year_of_birth": 1974, "gender": "male", "phone": "9876543214", "pin_code": "754208", "abha_number": "91-8765-4321-0991"},
        "encounter": {"department": "General Medicine", "triage_tier": "YELLOW", "chief_complaint": "Occipital throbbing headache and elevated home blood pressure"},
        "vitals": {"systolic_bp": 164, "diastolic_bp": 100, "spo2": 97, "heart_rate": 82},
        "diagnoses": [{"text": "Essential Hypertension Stage 2", "snomed_code": "38341003", "snomed_display": "Hypertensive disorder"}],
        "medications": [
            {"name": "Tab Telmisartan 40mg", "dosage": "1 tablet", "frequency": "OD at night", "duration": "30 days"},
            {"name": "Tab Amlodipine 5mg", "dosage": "1 tablet", "frequency": "OD in morning", "duration": "30 days"},
        ],
        "allergies": [],
        "soap_assessment": "Stage 2 essential hypertension without hypertensive emergency.",
        "soap_plan": "Initiate dual anti-hypertensive therapy. Sodium restriction. Fundoscopy and Renal Function tests.",
    },
    {
        "token_number": 29,
        "patient": {"name": "Minati Sahoo", "year_of_birth": 1998, "gender": "female", "phone": "9876543215", "pin_code": "754215", "abha_number": "91-8765-4321-0992"},
        "encounter": {"department": "General Medicine", "triage_tier": "YELLOW", "chief_complaint": "High fever with chills, body aches, and retro-orbital pain"},
        "vitals": {"systolic_bp": 114, "diastolic_bp": 74, "spo2": 99, "heart_rate": 108, "temp": 39.1},
        "diagnoses": [{"text": "Acute Febrile Illness / Dengue Suspect", "snomed_code": "38362002", "snomed_display": "Dengue"}],
        "medications": [
            {"name": "Tab Paracetamol 650mg", "dosage": "1 tablet", "frequency": "SOS max 4 times", "duration": "5 days"},
        ],
        "allergies": [{"substance": "Aspirin", "reaction": "Bronchospasm", "severity": "high"}],
        "soap_assessment": "Acute febrile illness, suspected dengue or malaria in endemic block.",
        "soap_plan": "Dengue NS1 Ag rapid test and Peripheral Smear for Malarial Parasite. Strictly avoid NSAIDs.",
    },
    {
        "token_number": 30,
        "patient": {"name": "Kalandi Charan Mallik", "year_of_birth": 1955, "gender": "male", "phone": "9876543216", "pin_code": "754224", "abha_number": "91-8765-4321-0993"},
        "encounter": {"department": "General Medicine", "triage_tier": "ORANGE", "chief_complaint": "Recurrent angina on walking 50 meters, relieved by rest"},
        "vitals": {"systolic_bp": 142, "diastolic_bp": 88, "spo2": 95, "heart_rate": 72},
        "diagnoses": [{"text": "Chronic Stable Angina / Ischemic Heart Disease", "snomed_code": "225566008", "snomed_display": "Ischemic heart disease"}],
        "medications": [
            {"name": "Tab Sorbitrate 5mg", "dosage": "1 tablet", "frequency": "Sublingual before exertion", "duration": "30 days"},
            {"name": "Tab Metoprolol 25mg", "dosage": "1 tablet", "frequency": "OD", "duration": "30 days"},
            {"name": "Tab Atorvastatin 40mg", "dosage": "1 tablet", "frequency": "HS", "duration": "30 days"},
        ],
        "allergies": [],
        "soap_assessment": "Known CAD with Canadian Cardiovascular Society Class II angina.",
        "soap_plan": "Optimize medical therapy. Schedule 2D Echocardiogram. Advise on avoiding PDE5 inhibitors.",
    },
    {
        "token_number": 31,
        "patient": {"name": "Suryakanti Parida", "year_of_birth": 1987, "gender": "female", "phone": "9876543217", "pin_code": "754225", "abha_number": "91-8765-4321-0994"},
        "encounter": {"department": "General Medicine", "triage_tier": "GREEN", "chief_complaint": "Dysuria, burning micturition, and suprapubic discomfort for 3 days"},
        "vitals": {"systolic_bp": 118, "diastolic_bp": 76, "spo2": 99, "heart_rate": 84, "temp": 37.2},
        "diagnoses": [{"text": "Uncomplicated Acute Cystitis / Urinary Tract Infection", "snomed_code": "68566005", "snomed_display": "Urinary tract infection"}],
        "medications": [
            {"name": "Tab Nitrofurantoin 100mg", "dosage": "1 tablet", "frequency": "BD with food", "duration": "7 days"},
            {"name": "Syrup Citralka", "dosage": "2 teaspoons in water", "frequency": "TDS", "duration": "5 days"},
        ],
        "allergies": [],
        "soap_assessment": "Acute uncomplicated bacterial cystitis.",
        "soap_plan": "Urine Routine and Microscopy. Hydration > 2.5L/day. Finish full antibiotic course.",
    },
    {
        "token_number": 32,
        "patient": {"name": "Duryodhan Rout", "year_of_birth": 1971, "gender": "male", "phone": "9876543218", "pin_code": "754219", "abha_number": "91-8765-4321-0995"},
        "encounter": {"department": "General Medicine", "triage_tier": "GREEN", "chief_complaint": "Chronic lower back ache radiating to right buttock, aggravated by bending"},
        "vitals": {"systolic_bp": 126, "diastolic_bp": 80, "spo2": 98, "heart_rate": 74},
        "diagnoses": [{"text": "Lumbar Spondylosis with Sciatica", "snomed_code": "279039007", "snomed_display": "Lumbar spondylosis"}],
        "medications": [
            {"name": "Tab Paracetamol 500mg + Tramadol 37.5mg", "dosage": "1 tablet", "frequency": "BD SOS", "duration": "5 days"},
            {"name": "Tab Pregabalin 75mg", "dosage": "1 tablet", "frequency": "HS", "duration": "14 days"},
        ],
        "allergies": [],
        "soap_assessment": "Lumbar radiculopathy L5-S1 nerve root irritation.",
        "soap_plan": "Physiotherapy core strengthening. Lumbo-sacral support belt. Avoid heavy weight lifting.",
    },
    {
        "token_number": 33,
        "patient": {"name": "Sanatan Sethi", "year_of_birth": 1978, "gender": "male", "phone": "9876543219", "pin_code": "754227", "abha_number": "91-8765-4321-0996"},
        "encounter": {"department": "General Medicine", "triage_tier": "GREEN", "chief_complaint": "Epigastric burning sensation, sour eructations, and retrosternal pyrosis"},
        "vitals": {"systolic_bp": 122, "diastolic_bp": 78, "spo2": 98, "heart_rate": 76},
        "diagnoses": [{"text": "Gastroesophageal Reflux Disease / Acid Peptic Disease", "snomed_code": "235595009", "snomed_display": "Gastroesophageal reflux disease"}],
        "medications": [
            {"name": "Tab Pantoprazole 40mg", "dosage": "1 tablet", "frequency": "OD 30 mins before breakfast", "duration": "30 days"},
            {"name": "Gel Mucaine", "dosage": "2 teaspoons", "frequency": "TDS after meals", "duration": "7 days"},
        ],
        "allergies": [],
        "soap_assessment": "Acid peptic disease / non-ulcer dyspepsia.",
        "soap_plan": "Proton pump inhibitor course. Dietary lifestyle modification (avoid spicy food and late night meals).",
    },
]


def generate_synthetic_bundles() -> List[Dict[str, Any]]:
    """Builds full NRCeS FHIR R4 Document Bundles for all 10 synthetic patients."""
    bundles = []
    for spec in SYNTHETIC_COHORT:
        builder = FhirBundleBuilder(token_number=spec["token_number"])
        bundle = builder.assemble_bundle(
            patient_data=spec["patient"],
            encounter_data=spec["encounter"],
            vitals_data=spec["vitals"],
            diagnoses=spec["diagnoses"],
            medications=spec["medications"],
            allergies=spec["allergies"],
            soap_assessment=spec["soap_assessment"],
            soap_plan=spec["soap_plan"],
        )
        bundles.append(bundle)
    return bundles

