"""
AcuMed Clinical Backend Service - Application Factory
File: app/main.py

FastAPI production core for District Hospital, Kendrapara.
Features:
- Deterministic Manchester Triage System & AcuMed Clinical Rules
- RESTful v1 Endpoints & Real-time WebSockets
- PostgreSQL 16 Persistence with Supabase & SQLite Fallback
- ISO 13485 & DPDP Act 2023 Compliant Audit Ledger
"""

import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.core.config import settings
from app.core.database import check_db_connection, init_db
from app.api.v1.router import api_v1_router

# Configure logging
logging.basicConfig(
    level=logging.INFO if not settings.DEBUG else logging.DEBUG,
    format="%(asctime)s [%(levelname)s] %(name)s - %(message)s",
)
logger = logging.getLogger("acumed.main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application startup and shutdown lifecycle manager.
    Verifies database tables and connections upon initialization.
    """
    logger.info(f"Starting {settings.PROJECT_NAME} v{settings.VERSION} [{settings.ENVIRONMENT}]")
    try:
        await init_db()
        db_ok = await check_db_connection()
        if db_ok:
            logger.info("Database connectivity verified successfully.")
        else:
            logger.warning("Database connection check failed - operating in fallback mode.")
    except Exception as ex:
        logger.error(f"Error during database initialization: {ex}")

    yield

    logger.info("AcuMed Clinical Backend Service shutting down gracefully.")


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Multimodal AI-Powered Patient Intake & Clinical Decision Support Service for District Hospital, Kendrapara.",
    version=settings.VERSION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS Policy - Supports localhost, mobile LAN IPs, and hospital kiosk clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=r"^https?://.*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routers
app.include_router(api_v1_router, prefix=settings.API_V1_PREFIX)


@app.get("/", tags=["Health & Status"])
async def root_status():
    """Service status and hospital identity endpoint."""
    return {
        "status": "ONLINE",
        "service": settings.PROJECT_NAME,
        "hospital": settings.HOSPITAL_NAME,
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
        "docs": "/docs",
    }


@app.get("/healthz", tags=["Health & Status"])
async def health_check():
    """Production health check probe for Docker / Kubernetes."""
    db_alive = await check_db_connection()
    status_code = status.HTTP_200_OK if db_alive else status.HTTP_503_SERVICE_UNAVAILABLE
    return JSONResponse(
        status_code=status_code,
        content={
            "status": "HEALTHY" if db_alive else "DEGRADED",
            "database_connected": db_alive,
            "version": settings.VERSION,
        },
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=settings.DEBUG)

