"""
AcuMed Clinical Backend Service - Security Dependencies & Role Guards
File: app/core/dependencies.py

Provides FastAPI dependencies for:
1. Extracting and validating JWT bearer tokens
2. Role-based access control (RBAC) for Doctors, Nurses, Admins, IT/Compliance
"""

from typing import List, Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import jwt
from app.core.security import decode_access_token

security_bearer = HTTPBearer(auto_error=False)


class CurrentStaffUser:
    """Represents an authenticated hospital staff member."""
    def __init__(self, user_id: str, role: str, full_name: str, department: str):
        self.id = user_id
        self.role = role
        self.full_name = full_name
        self.department = department

    def __repr__(self) -> str:
        return f"<StaffUser id={self.id} role={self.role} name={self.full_name}>"


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_bearer),
) -> CurrentStaffUser:
    """
    Validates the bearer token and returns the current authenticated staff user.
    Raises 401 Unauthorized if the token is missing, expired, or invalid.
    """
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required: No bearer token provided.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = credentials.credentials
    try:
        payload = decode_access_token(token)
        user_id = payload.get("sub")
        role = payload.get("role")
        full_name = payload.get("name", "Staff Member")
        department = payload.get("department", "General OPD")

        if not user_id or not role:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token claims: Missing user identity or clinical role.",
            )

        return CurrentStaffUser(
            user_id=user_id,
            role=role,
            full_name=full_name,
            department=department,
        )
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired: Please re-authenticate.",
        )
    except jwt.PyJWTError as ex:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Authentication token invalid: {str(ex)}",
        )


def require_role(allowed_roles: List[str]):
    """
    Factory dependency for role-based route protection.
    Example: Depends(require_role(["DOCTOR", "SENIOR_NURSE"]))
    """
    async def role_checker(
        current_user: CurrentStaffUser = Depends(get_current_user),
    ) -> CurrentStaffUser:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    f"Access denied: Role '{current_user.role}' is not authorized. "
                    f"Required: {', '.join(allowed_roles)}"
                ),
            )
        return current_user

    return role_checker


async def get_optional_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_bearer),
) -> Optional[CurrentStaffUser]:
    """
    Optional authentication for hybrid routes (e.g., patient kiosks assisted by staff).
    """
    if not credentials:
        return None
    try:
        return await get_current_user(credentials)
    except HTTPException:
        return None

