"""
AcuMed Clinical Backend Service - Base Model & Helpers
File: app/models/base.py
"""

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, String
from app.core.database import Base


def generate_uuid_str() -> str:
    """Generates a unique string identifier (UUID4/UUID7 format)."""
    return str(uuid.uuid4())


def utc_now() -> datetime:
    """Returns current timezone-aware UTC datetime."""
    return datetime.now(timezone.utc)

