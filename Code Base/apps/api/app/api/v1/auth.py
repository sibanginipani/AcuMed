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
        "password": "doctorpassword123",
    },
    "N-007": {
        "full_name": "Nurse Smita Mohanty, B.Sc",
        "role": "NURSE",
        "department": "Triage & Vitals Counter 2",
        "password": "nursepassword123",
    },
    "A-002": {
        "full_name": "R. K. Panda (Administrator)",
        "role": "ADMIN",
        "department": "Hospital Administration",
        "password": "adminpassword123",
    },
    "IT-004": {
        "full_name": "P. Swain (Compliance Lead)",
        "role": "IT_COMPLIANCE",
        "department": "Digital Health & DPDP Audit",
        "password": "auditpassword123",
    },
    "V-014": {
        "full_name": "Alok Nayak (Volunteer)",
        "role": "VOLUNTEER",
        "department": "Kiosk Assistance",
        "password": "volunteerpass123",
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
        if not verify_password(password, user.password_hash):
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
        if password != seed["password"]:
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
