"""
AcuMed Clinical Backend Service - Master V1 API Router
File: app/api/v1/router.py
"""

from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.intake import router as intake_router
from app.api.v1.queue import router as queue_router
from app.api.v1.vitals import router as vitals_router
from app.api.v1.triage import router as triage_router
from app.api.v1.doctor import router as doctor_router
from app.api.v1.audit import router as audit_router
from app.api.v1.documents import router as documents_router
from app.api.v1.admin import router as admin_router
from app.api.v1.wallet import router as wallet_router
from app.api.v1.abdm import router as abdm_router
from app.api.v1.evaluation import router as evaluation_router
from app.api.v1.voice import router as voice_router
from app.api.v1.insurance import router as insurance_router
from app.api.v1.ws import router as ws_router

api_v1_router = APIRouter()

# Mount feature routers
api_v1_router.include_router(auth_router)
api_v1_router.include_router(intake_router)
api_v1_router.include_router(queue_router)
api_v1_router.include_router(vitals_router)
api_v1_router.include_router(triage_router)
api_v1_router.include_router(doctor_router)
api_v1_router.include_router(audit_router)
api_v1_router.include_router(documents_router)
api_v1_router.include_router(admin_router)
api_v1_router.include_router(wallet_router)
api_v1_router.include_router(insurance_router)
api_v1_router.include_router(abdm_router)
api_v1_router.include_router(evaluation_router)
api_v1_router.include_router(voice_router)
api_v1_router.include_router(ws_router)

