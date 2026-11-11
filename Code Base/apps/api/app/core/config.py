"""
AcuMed Clinical Backend Service - Configuration Settings
File: src/core/config.py

Reads environment variables, manages secrets, database URLs,
CORS policies, and hospital clinical defaults for District Hospital, Kendrapara.
"""

from pathlib import Path
from typing import List, Union
from pydantic import AnyHttpUrl, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Service Information
    PROJECT_NAME: str = "AcuMed Clinical Backend Service"
    HOSPITAL_NAME: str = "District Hospital, Kendrapara"
    VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api/v1"
    ENVIRONMENT: str = "dev"
    DEBUG: bool = True
    PORT: int = 8000
    HOST: str = "0.0.0.0"

    # Database Configuration (PostgreSQL 16 with async fallback)
    DATABASE_URL: str = "sqlite+aiosqlite:///./acumed_dev.db"

    @field_validator("DATABASE_URL", mode="before")
    @classmethod
    def assemble_db_connection(cls, v: str) -> str:
        if isinstance(v, str):
            # Convert standard postgres:// or postgresql:// to asyncpg driver
            if v.startswith("postgres://"):
                return v.replace("postgres://", "postgresql+asyncpg://", 1)
            elif v.startswith("postgresql://") and not v.startswith("postgresql+asyncpg://") and not v.startswith("postgresql+psycopg://"):
                return v.replace("postgresql://", "postgresql+asyncpg://", 1)
        return v

    # Supabase Credentials (optional for direct PostgREST or storage)
    SUPABASE_URL: str = "https://xrxbpstlxvupkymfpksm.supabase.co"
    SUPABASE_ANON_KEY: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""

    # AI & Document Vision OCR Providers (Gemini 3.5 Flash Free Tier + Sarvam OCR Plug)
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.5-flash"
    SARVAM_API_KEY: str = ""
    SARVAM_BASE_URL: str = "https://api.sarvam.ai"
    DOCUMENT_OCR_PROVIDER: str = "gemini"  # "gemini" | "sarvam" | "mock"
    VOICE_STT_PROVIDER: str = "auto"  # "auto" | "sarvam" | "offline"
    VOICE_TTS_PROVIDER: str = "auto"  # "auto" | "sarvam" | "offline"

    # Security & JWT Tokens
    JWT_SECRET_KEY: str = "acumed_kendrapara_district_hospital_secret_key_change_in_production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120

    # CORS Allowed Origins
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ]

    # Redis Pub/Sub (optional in local dev, utilized for multi-kiosk hospital bus)
    REDIS_URL: str = "redis://localhost:6379/0"

    # MinIO S3 Object Storage (optional in dev)
    MINIO_ENDPOINT: str = "localhost:9000"
    MINIO_ACCESS_KEY: str = "minioadmin"
    MINIO_SECRET_KEY: str = "minioadmin"
    MINIO_BUCKET_AUDIO: str = "acumed-audio"
    MINIO_BUCKET_DOCS: str = "acumed-docs"

    model_config = SettingsConfigDict(
        env_file=[
            str(Path(__file__).resolve().parent.parent.parent / ".env"),
            ".env",
            "Code Base/apps/api/.env",
        ],
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


settings = Settings()
