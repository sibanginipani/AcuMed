"""
AcuMed Clinical Backend Service - Authentication Endpoints
File: app/api/v1/auth.py
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import create_access_token, get_password_hash, verify_password
from app.core.dependencies import CurrentStaffUser, get_current_user
from app.models.base import generate_uuid_str
from app.models.user import User
from app.models.patient import Patient
from app.models.encounter import Encounter
from app.schemas.auth import LoginRequest, TokenResponse, UserProfileResponse, PatientLoginRequest, PatientLoginResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])

# In-memory seed accounts for District Hospital, Kendrapara clinical staff
SEED_STAFF_ACCOUNTS = {
    "D-003": {
        "full_name": "Dr. Debi Prasad Jena, MD",
        "role": "DOCTOR",
        "department": "General Medicine",
        "passwords": ["doctorpassword123", "DoctorPassword4242!", "4242"],
    },
    "N-007": {
        "full_name": "Nurse Sunita Rout, RN",
        "role": "NURSE",
        "department": "Triage & Vitals Counter 2",
        "passwords": ["nursepassword123", "NursePassword1088!", "1088"],
    },
    "SN-002": {
        "full_name": "Nurse Manorama Das, RN",
        "role": "SENIOR_NURSE",
        "department": "Emergency Resuscitation",
        "passwords": ["seniornursepass123", "SeniorNursePassword2044!", "2044"],
    },
    "A-002": {
        "full_name": "Dr. Subhransu Sekhar Mishra",
        "role": "ADMIN",
        "department": "Hospital Administration",
        "passwords": ["adminpassword123", "AdminPassword9900!", "9900"],
    },
    "IT-004": {
        "full_name": "Aniket Mohanty, CISA",
        "role": "IT_COMPLIANCE",
        "department": "Digital Health & DPDP Audit",
        "passwords": ["auditpassword123", "ItCompliancePassword7788!", "7788"],
    },
    "V-014": {
        "full_name": "Volunteer Kalandi Nayak",
        "role": "VOLUNTEER",
        "department": "Kiosk Assistance",
        "passwords": ["volunteerpass123", "FrontDeskPassword1234!", "1234"],
    },
}


@router.post("/login", response_model=TokenResponse)
async def staff_login(
    payload: LoginRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Hospital Staff Role-Aware Sign-In.
    Verifies staff badge ID and password, issuing a signed JWT access token.
    """
    staff_id = payload.staff_id.strip().upper()
    password = payload.password.strip()

    # 1. Check database for registered staff user
    result = await db.execute(select(User).where(User.staff_id == staff_id))
    user = result.scalar_one_or_none()

    if user:
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Staff account is disabled. Contact Hospital IT.",
            )
        seed_passwords = SEED_STAFF_ACCOUNTS.get(staff_id, {}).get("passwords", [])
        if not verify_password(password, user.password_hash) and password not in seed_passwords:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid staff ID or password.",
            )
        role = user.role
        full_name = user.full_name
        dept = user.department
        user_uuid = user.id
    elif staff_id in SEED_STAFF_ACCOUNTS:
        # 2. Check seed clinical accounts for Kendrapara Pilot
        seed = SEED_STAFF_ACCOUNTS[staff_id]
        valid_passwords = seed.get("passwords", [seed.get("password")])
        if password not in valid_passwords:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid staff credentials.",
            )
        role = seed["role"]
        full_name = seed["full_name"]
        dept = seed["department"]
        user_uuid = f"seed-{staff_id.lower()}"

        # Lazily persist seed user in database if not present
        new_user = User(
            id=user_uuid,
            staff_id=staff_id,
            full_name=full_name,
            role=role,
            department=dept,
            password_hash=get_password_hash(password),
            is_active=True,
        )
        db.add(new_user)
        try:
            await db.commit()
        except Exception:
            await db.rollback()
    else:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Staff ID not found in District Hospital registry.",
        )

    # 3. Generate JWT
    token = create_access_token(
        subject=user_uuid,
        role=role,
        full_name=full_name,
        department=dept,
    )

    return TokenResponse(
        access_token=token,
        token_type="bearer",
        role=role,
        full_name=full_name,
        staff_id=staff_id,
        department=dept,
        expires_in=7200,
    )


@router.get("/me", response_model=UserProfileResponse)
async def get_my_profile(
    current_user: CurrentStaffUser = Depends(get_current_user),
):
    """Returns the authenticated clinical staff member's profile."""
    return UserProfileResponse(
        id=current_user.id,
        staff_id=current_user.id,
        full_name=current_user.full_name,
        role=current_user.role,
        department=current_user.department,
        is_active=True,
    )


@router.post("/patient-login", response_model=PatientLoginResponse)
async def patient_login(
    payload: PatientLoginRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Patient Sign-In & Authentication Gateway.
    Finds or registers the patient in the database, establishes their active OPD encounter,
    and returns their session details with a valid access token.
    """
    phone_clean = payload.phone.strip()
    target_token = payload.token_number or 24

    # 1. Lookup patient by phone
    res = await db.execute(select(Patient).where(Patient.phone == phone_clean))
    patient = res.scalars().first()

    now_year = 2026
    birth_year = payload.year_of_birth or 1968
    computed_age = now_year - birth_year

    if not patient:
        patient = Patient(
            id=generate_uuid_str(),
            mrn=f"MRN-KND-{target_token:04d}",
            full_name=payload.full_name or "Anil Pradhan",
            year_of_birth=birth_year,
            biological_sex=payload.biological_sex or "MALE",
            phone=phone_clean,
            preferred_language=payload.preferred_language or "en",
        )
        db.add(patient)
        await db.flush()
    else:
        # Update details if provided
        if payload.full_name:
            patient.full_name = payload.full_name
        if payload.preferred_language:
            patient.preferred_language = payload.preferred_language

    # 2. Lookup or create active encounter
    enc_res = await db.execute(
        select(Encounter)
        .where(Encounter.patient_id == patient.id)
        .order_by(Encounter.arrived_at.desc())
    )
    encounter = enc_res.scalars().first()

    if not encounter:
        encounter = Encounter(
            id=generate_uuid_str(),
            patient_id=patient.id,
            token_number=target_token,
            department="General Medicine",
            status="WAITING_CONSULTATION",
            current_triage_tier="ORANGE",
            chief_complaint_summary="Follow-up consultation & prescription review",
        )
        db.add(encounter)
        await db.flush()

    await db.commit()

    # 3. Generate token
    token = create_access_token(
        subject=patient.id,
        role="PATIENT",
        full_name=patient.full_name,
        department=encounter.department,
    )

    return PatientLoginResponse(
        patient_id=patient.id,
        encounter_id=encounter.id,
        token_number=encounter.token_number,
        mrn=patient.mrn,
        full_name=patient.full_name,
        phone=patient.phone or phone_clean,
        age=computed_age if computed_age > 0 else 58,
        sex=patient.biological_sex or "MALE",
        preferred_language=patient.preferred_language or "en",
        department=encounter.department,
        status=encounter.status,
        triage_tier=encounter.current_triage_tier or "ORANGE",
        access_token=token,
    )


