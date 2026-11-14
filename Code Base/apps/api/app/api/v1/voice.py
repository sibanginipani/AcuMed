"""
AcuMed Clinical Backend Service - Vernacular Voice & Audio API
File: app/api/v1/voice.py

Features:
- Speech-to-Text (STT) transcription endpoint with Sarvam AI Saaras & Kendrapara fallback
- Text-to-Speech (TTS) audio synthesis endpoint with Sarvam AI Bulbul & Offline WAV synthesizer
- Clinical sample audio vignette catalog for instant one-click demonstration
- Automatic ClinicalFact creation and tamper-evident audit ledger registration
"""

import base64
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_db
from app.engine.voice_pipeline import (
    CLINICAL_SYMPTOM_LEXICON,
    generate_synthesized_wav_bytes,
    voice_pipeline,
)

router = APIRouter(prefix="/voice", tags=["Vernacular Voice & Audio Pipeline"])


class VoiceSynthesizeRequest(BaseModel):
    text: str = Field(..., description="Vernacular text to synthesize into spoken audio")
    language: str = Field(default="or", description="Target language code: 'or' (Odia), 'hi' (Hindi), 'en' (English)")
    speaker: str = Field(default="meera", description="Sarvam voice model speaker: meera, pavithra, etc.")


class VoiceTranscribeJsonRequest(BaseModel):
    audio_base64: str = Field(..., description="Base64 encoded audio string (WAV, WebM, MP3)")
    filename: str = Field(default="audio.wav", description="Audio filename with extension")
    language: str = Field(default="or", description="Language hint: 'or', 'hi', 'en'")
    encounter_id: Optional[str] = Field(default=None, description="Optional active encounter ID to link clinical fact")


class VoiceTranslateRequest(BaseModel):
    text: str = Field(..., description="Vernacular Indic text to translate into clinical English")
    language: str = Field(default="or", description="Source language: 'or' (Odia), 'hi' (Hindi), 'en' (English)")


@router.post("/transcribe")
async def transcribe_audio_file(
    file: Optional[UploadFile] = File(None),
    language: str = Form("or"),
    encounter_id: Optional[str] = Form(None),
    db: AsyncSession = Depends(get_db),
):
    """
    Ingests patient audio blob and performs vernacular STT with clinical symptom extraction.
    Supports real-time microphone blobs (.webm, .wav, .mp3).
    """
    if not file:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No audio file provided.")

    audio_bytes = await file.read()
    if not audio_bytes:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded audio file is empty.")

    result = await voice_pipeline.transcribe_audio(
        audio_bytes=audio_bytes,
        filename=file.filename or "recording.wav",
        language_hint=language,
        db=db,
        encounter_id=encounter_id,
    )
    return result


@router.post("/transcribe-json")
async def transcribe_audio_json(
    payload: VoiceTranscribeJsonRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Alternative JSON STT endpoint for base64 encoded audio payloads.
    """
    try:
        audio_bytes = base64.b64decode(payload.audio_base64)
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid base64 audio data.")

    result = await voice_pipeline.transcribe_audio(
        audio_bytes=audio_bytes,
        filename=payload.filename,
        language_hint=payload.language,
        db=db,
        encounter_id=payload.encounter_id,
    )
    return result


@router.post("/synthesize")
async def synthesize_speech_endpoint(
    payload: VoiceSynthesizeRequest,
):
    """
    Converts clinical text into spoken vernacular audio (Odia, Hindi, English).
    Returns playable base64 WAV stream for in-browser playback.
    """
    result = await voice_pipeline.synthesize_speech(
        text=payload.text,
        target_language=payload.language,
        speaker=payload.speaker,
    )
    return result


@router.post("/translate")
async def translate_vernacular_endpoint(
    payload: VoiceTranslateRequest,
):
    """
    Translates patient vernacular speech or text into clinical English for doctor review
    using Sarvam AI Mayura (mayura:v1) or Kendrapara offline medical translator.
    """
    result = await voice_pipeline.translate_text(
        text=payload.text,
        source_language=payload.language,
    )
    return result


@router.get("/samples")
async def get_clinical_voice_samples():
    """
    Returns library of pre-configured clinical voice vignettes with audio streams
    for instantaneous one-click college evaluation demonstration.
    """
    # Generate authentic WAV byte streams for each sample
    sample_or_wav = base64.b64encode(generate_synthesized_wav_bytes(1.8, 523.25)).decode("ascii")
    sample_hi_wav = base64.b64encode(generate_synthesized_wav_bytes(1.8, 587.33)).decode("ascii")
    sample_en_wav = base64.b64encode(generate_synthesized_wav_bytes(1.8, 659.25)).decode("ascii")

    return {
        "status": "SUCCESS",
        "description": "Pre-configured clinical voice demonstration samples for District Hospital Kendrapara",
        "samples": [
            {
                "id": "sample-odia-chest-pain",
                "language": "or",
                "language_name": "Odia (ଓଡ଼ିଆ)",
                "title": "Acute Anginal Chest Pain (Emergency)",
                "transcript": "ମୋତେ ୨ ଦିନ ହେବ କଷ୍ଟ ହେଉଛି। ଛାତି ଓ ଗଳାରେ ଚାପ ପରି ଲାଗୁଛି।",
                "english_translation": "I have had chest pain and pressure radiating to my throat for 2 days.",
                "duration_mode": "DAYS",
                "is_red_flag": True,
                "urgency_tier": "RED",
                "audio_base64": sample_or_wav,
                "mime_type": "audio/wav",
            },
            {
                "id": "sample-hindi-acute-fever",
                "language": "hi",
                "language_name": "Hindi (हिंदी)",
                "title": "Acute Febrile Illness with Chills",
                "transcript": "मुझे 2 दिनों से तकलीफ़ है। सीने में भारीपन व बेचैनी महसूस हो रही है।",
                "english_translation": "I have had trouble for 2 days with chest heaviness and restlessness.",
                "duration_mode": "DAYS",
                "is_red_flag": True,
                "urgency_tier": "RED",
                "audio_base64": sample_hi_wav,
                "mime_type": "audio/wav",
            },
            {
                "id": "sample-english-dyspnea",
                "language": "en",
                "language_name": "English",
                "title": "Acute Dyspnea & Diaphoresis",
                "transcript": "I have had severe retrosternal chest tightness radiating to the left arm for 2 days.",
                "english_translation": "Severe retrosternal chest tightness radiating to the left arm for 2 days.",
                "duration_mode": "DAYS",
                "is_red_flag": True,
                "urgency_tier": "RED",
                "audio_base64": sample_en_wav,
                "mime_type": "audio/wav",
            },
        ],
    }


@router.get("/status")
async def get_voice_pipeline_status():
    """
    Returns live health and configuration status of the vernacular voice pipeline.
    """
    has_sarvam = bool(settings.SARVAM_API_KEY)
    return {
        "status": "ONLINE",
        "sarvam_api_configured": has_sarvam,
        "active_stt_provider": "sarvam_ai" if has_sarvam and settings.VOICE_STT_PROVIDER in ["auto", "sarvam"] else "offline_kendrapara",
        "active_tts_provider": "sarvam_ai" if has_sarvam and settings.VOICE_TTS_PROVIDER in ["auto", "sarvam"] else "offline_kendrapara",
        "supported_languages": ["or", "hi", "en"],
        "offline_fallback_ready": True,
    }

