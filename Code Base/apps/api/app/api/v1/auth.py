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
from app.models.user import User
from app.schemas.auth import LoginRequest, TokenResponse, UserProfileResponse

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

