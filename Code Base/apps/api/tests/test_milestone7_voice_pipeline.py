"""
AcuMed Clinical Backend Service - Milestone 7 Native Voice Pipeline Tests
File: tests/test_milestone7_voice_pipeline.py

Features:
- Multi-provider STT/TTS pipeline verification (Sarvam AI Saaras/Bulbul + Kendrapara Offline Fallback)
- Vernacular symptom entity extraction for Odia, Hindi, and English
- Deterministic 16-bit 16kHz PCM WAV audio generation and validation
- REST endpoints verification: /voice/status, /voice/samples, /voice/synthesize, /voice/transcribe
- Database ClinicalFact persistence and SHA-256 cryptographic audit ledger verification
"""

import base64
import wave
import io
import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app
from app.engine.voice_pipeline import (
    CLINICAL_SYMPTOM_LEXICON,
    OfflineKendraparaVoiceProvider,
    VoicePipelineOrchestrator,
    extract_clinical_facts_from_transcript,
    generate_synthesized_wav_bytes,
    normalize_sarvam_lang,
)


def test_language_code_normalizer():
    """Verify application language codes map correctly to Sarvam AI codes."""
    assert normalize_sarvam_lang("or") == "od-IN"
    assert normalize_sarvam_lang("odia") == "od-IN"
    assert normalize_sarvam_lang("hi") == "hi-IN"
    assert normalize_sarvam_lang("hindi") == "hi-IN"
    assert normalize_sarvam_lang("en") == "en-IN"
    assert normalize_sarvam_lang("english") == "en-IN"


def test_voice_lexicon_symptom_extraction_odia():
    """Verify Odia chest pain story triggers RED flag, DAYS duration, and CHEST_PAIN concept."""
    transcript = "ମୋତେ ୨ ଦିନ ହେବ କଷ୍ଟ ହେଉଛି। ଛାତି ଓ ଗଳାରେ ଚାପ ପରି ଲାଗୁଛି।"
    facts, duration_mode, has_red_flag = extract_clinical_facts_from_transcript(transcript, "or")

    assert has_red_flag is True
    assert duration_mode == "DAYS"
    assert len(facts) >= 1
    assert any(f["concept"] == "CHEST_PAIN" for f in facts)


def test_voice_lexicon_symptom_extraction_hindi():
    """Verify Hindi acute symptoms extraction and red flag escalation."""
    transcript = "मुझे 2 दिनों से तकलीफ़ है। सीने में भारीपन व बेचैनी महसूस हो रही है।"
    facts, duration_mode, has_red_flag = extract_clinical_facts_from_transcript(transcript, "hi")

    assert has_red_flag is True
    assert duration_mode == "DAYS"
    assert any(f["concept"] == "CHEST_PAIN" for f in facts)


def test_voice_lexicon_symptom_extraction_english():
    """Verify English clinical speech extraction."""
    transcript = "I have had severe retrosternal chest tightness radiating to the left arm for 2 days."
    facts, duration_mode, has_red_flag = extract_clinical_facts_from_transcript(transcript, "en")

    assert has_red_flag is True
    assert duration_mode == "DAYS"
    assert any(f["concept"] == "CHEST_PAIN" for f in facts)


def test_synthesized_wav_bytes_format():
    """Verify generated audio bytes form a valid 16kHz mono 16-bit PCM WAV file."""
    wav_bytes = generate_synthesized_wav_bytes(duration_sec=1.0, freq_hz=523.25)
    assert len(wav_bytes) > 100
    assert wav_bytes.startswith(b"RIFF")
    assert b"WAVE" in wav_bytes[:16]

    # Parse with Python standard wave library
    buffer = io.BytesIO(wav_bytes)
    with wave.open(buffer, "rb") as wf:
        assert wf.getnchannels() == 1
        assert wf.getsampwidth() == 2
        assert wf.getframerate() == 16000
        assert wf.getnframes() == 16000


@pytest.mark.asyncio
async def test_offline_kendrapara_provider_transcribe_and_synthesize():
    """Verify offline provider operates deterministically without cloud internet."""
    provider = OfflineKendraparaVoiceProvider()

    # 1. Transcribe
    dummy_audio = b"\x00" * 1024
    res = await provider.transcribe(dummy_audio, "recording.wav", "or")
    assert res["status"] == "SUCCESS"
    assert res["provider"] == "offline_kendrapara"
    assert "ଛାତି" in res["transcript"]
    assert res["is_red_flag"] is True

    # 2. Synthesize
    synth = await provider.synthesize("ଟୋକନ୍ ୨୪", "or")
    assert synth["status"] == "SUCCESS"
    assert synth["provider"] == "offline_kendrapara"
    assert synth["mime_type"] == "audio/wav"
    assert len(synth["audio_base64"]) > 50


@pytest.mark.asyncio
async def test_api_voice_status_endpoint():
    """Verify GET /api/v1/voice/status returns active pipeline capabilities."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/api/v1/voice/status")
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "ONLINE"
        assert data["offline_fallback_ready"] is True
        assert "or" in data["supported_languages"]
        assert "hi" in data["supported_languages"]


@pytest.mark.asyncio
async def test_api_voice_samples_catalog():
    """Verify GET /api/v1/voice/samples returns pre-loaded clinical vignettes."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/api/v1/voice/samples")
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "SUCCESS"
        samples = data["samples"]
        assert len(samples) >= 3

        odia_sample = next((s for s in samples if s["language"] == "or"), None)
        assert odia_sample is not None
        assert "ଛାତି" in odia_sample["transcript"]
        assert odia_sample["is_red_flag"] is True
        assert len(odia_sample["audio_base64"]) > 100


@pytest.mark.asyncio
async def test_api_voice_synthesize_endpoint():
    """Verify POST /api/v1/voice/synthesize generates playable audio stream."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        payload = {
            "text": "ଆପଣଙ୍କର ଟୋକନ୍ ନମ୍ବର ୨୪ ଅଟେ। General Medicine କୁ ଯାଆନ୍ତୁ।",
            "language": "or",
            "speaker": "meera",
        }
        res = await client.post("/api/v1/voice/synthesize", json=payload)
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "SUCCESS"
        assert data["mime_type"] == "audio/wav"
        assert len(data["audio_base64"]) > 100

        # Verify decoded bytes are valid WAV
        decoded = base64.b64decode(data["audio_base64"])
        assert decoded.startswith(b"RIFF")


@pytest.mark.asyncio
async def test_api_voice_transcribe_with_encounter_persists_fact_and_audit():
    """
    Verify patient voice transcription automatically links ClinicalFact
    to active encounter and appends tamper-evident audit ledger entry.
    """
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Create Patient Encounter via Kiosk Intake
        intake_res = await client.post(
            "/api/v1/intake/submit",
            json={
                "patient": {
                    "full_name": "Sarat Chandra Nayak",
                    "year_of_birth": 1974,
                    "biological_sex": "MALE",
                    "phone": "9876543299",
                    "preferred_language": "or",
                },
                "chief_complaint": "Acute retrosternal chest discomfort",
                "pain_score": 8,
                "duration": "DAYS",
                "universal_answers": {"chest_pain": True},
            },
        )
        assert intake_res.status_code == 200
        enc_id = intake_res.json()["encounter_id"]

        # 2. Ingest Voice Recording via JSON base64
        wav_dummy = generate_synthesized_wav_bytes(duration_sec=0.5)
        wav_b64 = base64.b64encode(wav_dummy).decode("ascii")

        voice_res = await client.post(
            "/api/v1/voice/transcribe-json",
            json={
                "audio_base64": wav_b64,
                "filename": "patient_story.wav",
                "language": "or",
                "encounter_id": enc_id,
            },
        )
        assert voice_res.status_code == 200
        v_data = voice_res.json()
        assert v_data["status"] == "SUCCESS"
        assert "ଛାତି" in v_data["transcript"]
        assert v_data["is_red_flag"] is True

        # 3. Doctor Login & Verify Voice Fact Surfaces in Doctor Cockpit
        doc_login = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "D-003", "password": "4242"},
        )
        assert doc_login.status_code == 200
        d_token = doc_login.json()["access_token"]
        d_headers = {"Authorization": f"Bearer {d_token}"}

        facts_res = await client.get(f"/api/v1/doctor/facts/{enc_id}", headers=d_headers)
        assert facts_res.status_code == 200
        facts = facts_res.json()["facts"]
        voice_facts = [f for f in facts if f["source_type"] == "VOICE_EXTRACTED"]
        assert len(voice_facts) >= 1
        assert any("ଛାତି" in f["raw_value"] for f in voice_facts)

        # 4. IT Compliance Audit Ledger Verification
        it_login = await client.post(
            "/api/v1/auth/login",
            json={"staff_id": "IT-004", "password": "7788"},
        )
        assert it_login.status_code == 200
        it_token = it_login.json()["access_token"]
        it_headers = {"Authorization": f"Bearer {it_token}"}

        chain_res = await client.get("/api/v1/audit/verify-chain", headers=it_headers)
        assert chain_res.status_code == 200
        assert chain_res.json()["is_valid"] is True

