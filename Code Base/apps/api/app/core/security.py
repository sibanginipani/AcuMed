"""
AcuMed Clinical Backend Service - Security & Cryptographic Engine
File: app/core/security.py

Implements:
1. Staff password hashing with Bcrypt
2. JWT issuance and verification for role-based clinical staff sessions
3. SHA-256 tamper-evident hash chaining for audit logs (DPDP Act & ISO 13485)
"""

import json
import hashlib
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional, Union
import bcrypt
import jwt
from app.core.config import settings


def get_password_hash(password: str) -> str:
    """Computes a secure bcrypt hash for a plain password."""
    pwd_bytes = password.encode("utf-8")[:72]  # Truncate at standard bcrypt 72-byte boundary
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(pwd_bytes, salt).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifies a plain password against a stored bcrypt hash."""
    pwd_bytes = plain_password.encode("utf-8")[:72]
    try:
        hashed_bytes = hashed_password.encode("utf-8")
        return bcrypt.checkpw(pwd_bytes, hashed_bytes)
    except Exception:
        return False


def create_access_token(
    subject: Union[str, Any],
    role: str,
    full_name: str,
    department: Optional[str] = None,
    expires_delta: Optional[timedelta] = None,
) -> str:
    """
    Creates an encrypted JWT access token containing staff identity, role, and department.
    """
    now = datetime.now(timezone.utc)
    if expires_delta:
        expire = now + expires_delta
    else:
        expire = now + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode: Dict[str, Any] = {
        "sub": str(subject),
        "role": role,
        "name": full_name,
        "department": department or "General Medicine OPD",
        "iat": int(now.timestamp()),
        "exp": int(expire.timestamp()),
        "iss": "AcuMed Kendrapara Clinical Core",
    }

    encoded_jwt = jwt.encode(
        to_encode,
        settings.JWT_SECRET_KEY,
        algorithm=settings.JWT_ALGORITHM,
    )
    return encoded_jwt


def decode_access_token(token: str) -> Dict[str, Any]:
    """
    Decodes and validates a JWT access token.
    Raises jwt.PyJWTError if invalid or expired.
    """
    payload = jwt.decode(
        token,
        settings.JWT_SECRET_KEY,
        algorithms=[settings.JWT_ALGORITHM],
        issuer="AcuMed Kendrapara Clinical Core",
    )
    return payload


def compute_audit_hash(prev_hash: str, row_content: Dict[str, Any]) -> str:
    """
    Computes a cryptographic SHA-256 hash for a tamper-evident audit ledger row:
    row_hash = SHA-256(prev_hash + canonical_json(row_content))

    Guarantees mathematical integrity of the immutable audit trail.
    """
    canonical_json = json.dumps(row_content, sort_keys=True, separators=(',', ':'))
    raw_payload = f"{prev_hash}|{canonical_json}"
    return hashlib.sha256(raw_payload.encode('utf-8')).hexdigest()
