"""
Pytest Configuration & Fixtures for AcuMed Backend Tests
File: tests/conftest.py
"""

import pytest_asyncio
from app.core.database import init_db


@pytest_asyncio.fixture(autouse=True)
async def setup_test_database():
    """Initializes the database schema before test execution."""
    await init_db()
