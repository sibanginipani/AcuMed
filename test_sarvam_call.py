import os
import base64
from pathlib import Path

# Read key from .env file
env_path = Path(__file__).resolve().parent / ".env"
if env_path.exists():
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            if line.startswith("SARVAM_API_KEY="):
                os.environ["SARVAM_API_KEY"] = line.strip().split("=", 1)[1]

api_key = os.environ.get("SARVAM_API_KEY")
if not api_key:
    print("Error: SARVAM_API_KEY not found in environment.")
    exit(1)

from sarvamai import SarvamAI

client = SarvamAI(api_subscription_key=api_key)

# 1. Text-to-Speech (TTS)
print("1. Calling Sarvam AI Text-to-Speech API (Bulbul in Odia)...")
tts_response = client.text_to_speech.convert(
    text="ନମସ୍କାର, ଆକୁମେଡ୍ ଜିଲ୍ଲା ଚିକିତ୍ସାଳୟ କେନ୍ଦ୍ରପଡ଼ାକୁ ସ୍ୱାଗତ।",
    language_code="od-IN",
)

out_file = Path("sarvam_sample_output.wav")
if tts_response and tts_response.audios:
    audio_base64 = tts_response.audios[0]
    audio_bytes = base64.b64decode(audio_base64)
    with open(out_file, "wb") as f:
        f.write(audio_bytes)
    print(f"   [SUCCESS] Received audio from Sarvam AI ({len(audio_bytes)} bytes).")
    print(f"   Saved to: {out_file.name}")

# 2. Speech-to-Text (STT)
print("\n2. Calling Sarvam AI Speech-to-Text API (Saaras in Odia)...")
with open(out_file, "rb") as audio_file:
    stt_response = client.speech_to_text.transcribe(
        file=audio_file,
        language_code="od-IN",
        model="saaras:v3",
    )
    print(f"   [SUCCESS] Transcript returned by Saaras STT:")
    print(f"   \"{stt_response.transcript}\"")
    print(f"   Language Code: {stt_response.language_code}")
