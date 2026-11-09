"""
AcuMed Clinical Backend Service - Queue Management API
File: app/api/v1/queue.py

Serves live queue boards for Triage Nurses, Doctor Cockpits, and Admin Displays.
Implements dynamic priority ranking, age-boosting, and overdue alert flagging.
"""

from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.dependencies import CurrentStaffUser, get_current_user
from app.engine.queue_manager import QueueManager
from app.models.encounter import Encounter
from app.models.patient import Patient
from app.models.vitals import VitalsLog
from app.schemas.queue import QueueItemResponse
from app.schemas.vitals import VitalsCreate
from app.api.v1.ws import ws_manager

router = APIRouter(prefix="/queue", tags=["Clinical Queue"])


@router.get("", response_model=List[QueueItemResponse])
async def get_department_queue(
    department: str = Query("General Medicine", description="OPD Department"),
    db: AsyncSession = Depends(get_db),
):
    """
    Returns the live sorted patient queue for a hospital department.
    Sorted by fair clinical score (Acuity weight + elapsed waiting minutes with ceilings).
    """
    now = datetime.now(timezone.utc)

    # Fetch active encounters (not completed or abandoned)
    query = (
        select(Encounter, Patient)
        .join(Patient, Encounter.patient_id == Patient.id)
        .where(
            Encounter.department == department,
            Encounter.status.in_(["WAITING_NURSE", "QUEUED_FOR_DOCTOR", "IN_CONSULTATION"]),
        )
    )
    result = await db.execute(query)
    rows = result.all()

    queue_list = []
    for encounter, patient in rows:
        arr_time = encounter.arrived_at
        if arr_time.tzinfo is None:
            arr_time = arr_time.replace(tzinfo=timezone.utc)
        elapsed_min = int(max(0.0, (now - arr_time).total_seconds() / 60.0))

        # Fetch latest vitals if available
        vitals_query = (
            select(VitalsLog)
            .where(VitalsLog.encounter_id == encounter.id)
            .order_by(VitalsLog.recorded_at.desc())
            .limit(1)
        )
        vitals_res = await db.execute(vitals_query)
        vitals_row = vitals_res.scalar_one_or_none()
        vitals_data = None
        if vitals_row:
            vitals_data = VitalsCreate(
                spo2_percent=vitals_row.spo2_percent,
                systolic_bp=vitals_row.systolic_bp,
                diastolic_bp=vitals_row.diastolic_bp,
                heart_rate_bpm=vitals_row.heart_rate_bpm,
                resp_rate_cpm=vitals_row.resp_rate_cpm,
                temp_celsius=vitals_row.temp_celsius,
                blood_glucose_mg_dl=vitals_row.blood_glucose_mg_dl,
                weight_kg=vitals_row.weight_kg,
            )

        item = {
            "token_number": encounter.token_number,
            "encounter_id": encounter.id,
            "patient_id": patient.id,
            "patient_name": patient.full_name,
            "mrn": patient.mrn,
            "age": patient.age,
            "biological_sex": patient.biological_sex,
            "department": encounter.department,
            "tier": encounter.current_triage_tier,
            "status": encounter.status,
            "waiting_minutes": elapsed_min,
            "chief_complaint": encounter.chief_complaint_summary,
            "pain_score": encounter.pain_score,
            "is_emergency": encounter.is_emergency,
            "vitals": vitals_data,
            "arrived_at": arr_time,
        }
        queue_list.append(item)

    # Sort using mathematical priority formula
    sorted_items = QueueManager.sort_queue(queue_list)
    return [QueueItemResponse(**item) for item in sorted_items]


@router.post("/call-next")
async def call_next_patient(
    token_number: int,
    db: AsyncSession = Depends(get_db),
    current_user: CurrentStaffUser = Depends(get_current_user),
):
    """
    Called by an attending physician or nurse to summon a patient for consultation.
    Broadcasts real-time alert to the patient kiosk and waiting room boards.
    """
    now = datetime.now(timezone.utc)
    result = await db.execute(
        select(Encounter).where(Encounter.token_number == token_number)
    )
    encounter = result.scalar_one_or_none()

    if not encounter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Token #{token_number} not found in active encounters.",
        )

    encounter.status = "IN_CONSULTATION"
    encounter.consultation_started_at = now
    await db.commit()

    # Broadcast event to patient kiosk
    await ws_manager.broadcast(
        "PATIENT_CALLED",
        {
            "tokenNumber": token_number,
            "calledBy": current_user.full_name,
            "role": current_user.role,
            "department": encounter.department,
            "timestamp": now.isoformat(),
        },
    )

    return {
        "status": "CALLED",
        "token_number": token_number,
        "called_by": current_user.full_name,
        "started_at": now,
    }

