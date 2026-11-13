"""
AcuMed Clinical Backend Service - Database Engine & Session Manager
File: app/core/database.py

Configures asynchronous SQLAlchemy 2.0 session factory for PostgreSQL 16
(compatible with Supabase Session/Transaction poolers and SQLite dev fallback).
"""

import logging
from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import declarative_base
from app.core.config import settings

logger = logging.getLogger("acumed.database")

# Build async engine with connection pooling
engine_kwargs = {
    "echo": settings.DEBUG and settings.ENVIRONMENT == "dev",
    "future": True,
}

# Add pool parameters only for non-sqlite connections
if not settings.DATABASE_URL.startswith("sqlite"):
    engine_kwargs.update({
        "pool_size": 15,
        "max_overflow": 25,
        "pool_timeout": 30,
        "pool_pre_ping": True,
    })

engine = create_async_engine(settings.DATABASE_URL, **engine_kwargs)

# Async session factory
AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
)

# Declarative base for SQLAlchemy models
Base = declarative_base()


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """
    FastAPI dependency that provides an asynchronous database session.
    Automatically handles commit/rollback and ensures session teardown.
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception as ex:
            await session.rollback()
            logger.error(f"Database session rollback triggered due to error: {ex}")
            raise
        finally:
            await session.close()


async def check_db_connection() -> bool:
    """
    Healthcheck probe to verify active database connectivity.
    """
    try:
        from sqlalchemy import text
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
        return True
    except Exception as ex:
        logger.error(f"Database health check failed: {ex}")
        return False


async def init_db() -> None:
    """
    Initializes database schema. In development, creates any missing tables.
    """
    async with engine.begin() as conn:
        # Import models so Base metadata is populated
        import app.models  # noqa: F401
        await conn.run_sync(Base.metadata.create_all)

        from sqlalchemy import text
        for col_def in [
            "ALTER TABLE patients ADD COLUMN village_or_block VARCHAR(100)",
            "ALTER TABLE patients ADD COLUMN bsky_card_no VARCHAR(64)",
            "ALTER TABLE patients ADD COLUMN password_hash VARCHAR(255)",
        ]:
            try:
                await conn.execute(text(col_def))
            except Exception:
                pass
    logger.info("AcuMed database tables verified/created successfully.")
