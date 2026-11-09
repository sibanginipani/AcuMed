"""
AcuMed Clinical Backend Service - Document AI & Prescription / Lab OCR API
File: app/api/v1/documents.py

Handles medical document uploads (prescriptions, lab reports, OPD slips),
executes Gemini 2.5 Flash / Sarvam AI OCR with offline Kendrapara fallback,
and commits atomic clinical facts with audit logging.
"""

import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.clinical_fact import ClinicalFact
from app.models.encounter import find_encounter_by_identifier
from app.schemas.document import DocumentFactItem, DocumentParseResponse
from app.engine.document_ocr import process_document_and_register_facts

logger = logging.getLogger("acumed.documents_api")

router = APIRouter(prefix="/documents", tags=["Document AI & Clinical OCR"])

ALLOWED_MIME_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/bmp",
    "application/pdf",
}
MAX_FILE_SIZE = 15 * 1024 * 1024  # 15 MB limit


@router.post("/parse", response_model=DocumentParseResponse)
async def parse_document_endpoint(
    file: UploadFile = File(...),
    encounter_id: Optional[str] = Form(None),
    db: AsyncSession = Depends(get_db),
):
    """
    Upload and parse a medical prescription or diagnostic laboratory slip.
    Uses Gemini 2.5 Flash Vision (or offline Kendrapara fallback).
    If encounter_id is provided, atomic clinical facts are saved to the patient record.
    """
    # 1. Validate MIME type
    content_type = file.content_type or "image/jpeg"
    if content_type.lower() not in ALLOWED_MIME_TYPES and not file.filename.lower().endswith(
        (".jpg", ".jpeg", ".png", ".webp", ".pdf")
    ):
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported file format '{content_type}'. Please upload a JPEG, PNG, WEBP, or PDF.",
        )

    # 2. Read bytes with size check
    try:
        content = await file.read()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to read uploaded file: {str(e)}",
        )

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File size exceeds the 15 MB limit.",
        )

    filename = file.filename or "prescription_document.jpg"

    # 3. Process document through OCR engine
    try:
        result = await process_document_and_register_facts(
            db=db,
            image_bytes=content,
            filename=filename,
            mime_type=content_type,
            encounter_id=encounter_id,
        )
        return result
    except Exception as exc:
        logger.error(f"Error executing document OCR: {exc}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Document parsing error: {str(exc)}",
        )


@router.get("/encounter/{encounter_id}", response_model=List[DocumentFactItem])
async def get_encounter_document_facts(
    encounter_id: str,
    db: AsyncSession = Depends(get_db),
):
    """
    Returns all atomic clinical facts extracted from OCR documents for an encounter.
    """
    enc = await find_encounter_by_identifier(db, encounter_id)
    if not enc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Encounter '{encounter_id}' not found.",
        )

    result = await db.execute(
        select(ClinicalFact)
        .where(
            ClinicalFact.encounter_id == enc.id,
            ClinicalFact.source_type == "OCR_DOCUMENT",
        )
        .order_by(ClinicalFact.created_at.asc())
    )
    facts = result.scalars().all()

    return [
        DocumentFactItem(
            id=f.id,
            encounter_id=f.encounter_id,
            patient_id=f.patient_id,
            fact_category=f.fact_category,
            display_name=f.display_name,
            raw_value=f.raw_value,
            numeric_value=f.numeric_value,
            unit=f.unit,
            is_red_flag_relevant=f.is_red_flag_relevant,
            confidence=f.confidence,
        )
        for f in facts
    ]
