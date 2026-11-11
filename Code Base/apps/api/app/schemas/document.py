"""
AcuMed Clinical Backend Service - Document AI & OCR Schemas
File: app/schemas/document.py

Pydantic schemas for prescription and lab report document parsing,
provenance tracking, entity normalization, and fact ingestion.
"""

from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class ExtractedMedication(BaseModel):
    """Structured medication item parsed from a handwritten or printed prescription."""
    brand_name: str = Field(..., description="Brand name as written on prescription, e.g. 'Glycomet-500' or 'Telma-40'")
    generic_name: Optional[str] = Field(None, description="Mapped generic active ingredient, e.g. 'Metformin' or 'Telmisartan'")
    dosage: Optional[str] = Field(None, description="Dosage strength, e.g. '500 mg', '40 mg'")
    frequency: Optional[str] = Field(None, description="Frequency convention: 'OD', 'BD', 'TDS', 'QID', 'HS', 'SOS'")
    duration: Optional[str] = Field(None, description="Course duration, e.g. '30 days', '5 days'")
    instructions: Optional[str] = Field(None, description="Clinical instructions, e.g. 'After meals', 'Morning before breakfast'")
    confidence: float = Field(0.95, ge=0.0, le=1.0, description="OCR perceptual extraction confidence score")
    needs_review: bool = Field(False, description="Flagged true if confidence < 0.85 or non-standard dosage")


class ExtractedLabResult(BaseModel):
    """Structured laboratory test analyte parsed from a diagnostic report."""
    test_name: str = Field(..., description="Standard test name, e.g. 'Serum Creatinine', 'Fasting Blood Glucose'")
    loinc_code: Optional[str] = Field(None, description="LOINC code identifier, e.g. '2160-0' for Creatinine")
    value_numeric: Optional[float] = Field(None, description="Parsed numeric analyte reading")
    value_text: str = Field(..., description="Raw text representation from slip, e.g. '1.5 mg/dL'")
    unit: Optional[str] = Field(None, description="Measurement unit, e.g. 'mg/dL', 'mmol/L', '%'")
    reference_range: Optional[str] = Field(None, description="Hospital laboratory biological reference range")
    is_abnormal: bool = Field(False, description="True if value breaches clinical reference limits")
    abnormal_flag: Optional[str] = Field(None, description="'HIGH', 'LOW', 'CRITICAL', or 'NORMAL'")
    confidence: float = Field(0.95, ge=0.0, le=1.0, description="Perceptual extraction confidence score")
    needs_review: bool = Field(False, description="Flagged true if confidence < 0.85")


class DocumentFactItem(BaseModel):
    """Clinical fact registered into the visit's immutable fact store."""
    id: str
    encounter_id: str
    patient_id: str
    fact_category: str  # 'MEDICATION', 'LAB_RESULT', 'PAST_CONDITION'
    display_name: str
    raw_value: str
    numeric_value: Optional[float] = None
    unit: Optional[str] = None
    is_red_flag_relevant: bool = False
    confidence: float = 1.0


class DocumentParseResponse(BaseModel):
    """Master response returned after parsing a clinical document."""
    document_id: str = Field(..., description="Generated UUID identifier for the parsed document session")
    filename: str = Field(..., description="Original uploaded filename")
    mime_type: str = Field(..., description="MIME content type")
    document_type: str = Field("PRESCRIPTION", description="'PRESCRIPTION', 'LAB_REPORT', 'DISCHARGE_SUMMARY', 'OTHER'")
    provider_used: str = Field("gemini-2.5-flash", description="AI Vision engine utilized ('gemini-2.5-flash', 'sarvam-doc-ai', 'offline-kendrapara-engine')")
    is_fallback: bool = Field(False, description="True if offline Kendrapara demonstration mock was used")
    patient_name_detected: Optional[str] = Field(None, description="Patient name recognized from header")
    document_date: Optional[str] = Field(None, description="Date identified on slip (e.g. '12 Apr 2026')")
    doctor_clinic: Optional[str] = Field(None, description="Treating clinician / hospital facility identified")
    summary: str = Field(..., description="Clinical prose summary of document contents")
    extracted_text: Optional[str] = Field(None, description="Raw textual transcription or lines extracted from OCR")
    medications: List[ExtractedMedication] = Field(default_factory=list)
    lab_results: List[ExtractedLabResult] = Field(default_factory=list)
    created_facts_count: int = Field(0, description="Number of atomic clinical facts registered in database")
    clinical_facts_created: List[DocumentFactItem] = Field(default_factory=list)
