# 🏥 AcuMed Clinical Backend API Service (`apps/api`)

FastAPI production backend for District Hospital, Kendrapara, implementing clinical triage, queue management, electronic medical records (EMR), and tamper-evident audit logging.

---

## 🎯 Architecture & Safety Core

* **Pure Python Deterministic Triage Engine (`app/engine/triage_scorer.py`)**:
  * Evaluates Stage-1 (subjective symptoms & Wong-Baker pain scale) and Stage-2 (objective nurse vitals).
  * **Strict Safety Invariant**: Zero LLM / AI calls inside the clinical decision engine.
* **Fair Mathematical Queue Priority (`app/engine/queue_manager.py`)**:
  * Clinical acuity tier weights + elapsed waiting age-boosting.
  * Strict tier ceilings (Green max 999, Yellow max 4,999, Orange max 99,999) preventing starvation while guaranteeing emergencies (Red = 100,000) are served immediately.
* **Deterministic 6-Point SOAP Verifier (`app/engine/soap_verifier.py`)**:
  * Validates Subjective and Objective note sentences against atomic clinical facts (V1–V6).
  * Reverts ungrounded text to safe clinical templates to eliminate hallucinations.
* **Cryptographic Tamper-Evident Audit Ledger (`app/models/audit.py`, `app/api/v1/audit.py`)**:
  * SHA-256 hash chaining: `row_hash = SHA256(prev_hash + canonical_json(row))`.
  * Verifies that no database rows were modified or deleted (DPDP Act 2023 & ISO 13485).
* **Real-Time WebSockets (`app/api/v1/ws.py`)**:
  * Publishes live clinical events (`PATIENT_REGISTERED`, `QUEUE_UPDATED`, `VITALS_RECORDED`, `RED_FLAG_ALERT`, `PATIENT_CALLED`) across kiosks, nurse stations, and doctor cockpits.

---

## 🚀 Quickstart & Development

### 1. Setup Virtual Environment
```bash
cd "Code Base/apps/api"
python -m venv .venv
# Windows PowerShell
.venv\Scripts\Activate.ps1
# Linux / macOS
source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Configure Environment (`.env`)
```bash
cp .env.example .env
```
Default `.env` uses SQLite async fallback (`sqlite+aiosqlite:///./acumed_dev.db`) for instant offline testing, or connect directly to PostgreSQL / Supabase pooler:
```ini
DATABASE_URL=postgresql+asyncpg://postgres:password@localhost:5432/acumed
```

### 3. Run Development Server
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
Interactive API Documentation:
* Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)
* ReDoc: [http://localhost:8000/redoc](http://localhost:8000/redoc)
* Health Check: [http://localhost:8000/healthz](http://localhost:8000/healthz)

### 4. Run Test Suite
```bash
pytest -v
```
All 16 unit and integration tests run in under 2 seconds.

---

## 📡 API Endpoints Overview

| Method | Endpoint | Description | Role / Auth |
|---|---|---|---|
| `GET` | `/` | Service health & hospital identity | Public |
| `GET` | `/healthz` | Kubernetes / Docker health probe | Public |
| `POST` | `/api/v1/auth/login` | Staff role-aware sign-in (JWT) | Public |
| `GET` | `/api/v1/auth/me` | Authenticated staff profile | Bearer Token |
| `POST` | `/api/v1/intake/submit` | 12-Step Kiosk intake submission | Public / Kiosk |
| `GET` | `/api/v1/queue` | Live department queue (sorted) | Staff / Kiosk |
| `POST` | `/api/v1/queue/call-next` | Doctor / Nurse summons patient | Doctor / Nurse |
| `POST` | `/api/v1/vitals/{encounter_id}` | Nurse logs objective vitals | Nurse / Doctor |
| `POST` | `/api/v1/triage/override/{encounter_id}` | Clinician tier override with rationale | Doctor / Sr Nurse |
| `GET` | `/api/v1/doctor/cockpit/{encounter_id}` | Pre-cached 1-page clinical cockpit | Doctor / Admin |
| `PUT` | `/api/v1/doctor/soap/{encounter_id}` | Update working draft SOAP note | Doctor |
| `POST` | `/api/v1/doctor/soap/{encounter_id}/sign`| Sign & freeze SOAP snapshot | Doctor |
| `GET` | `/api/v1/audit/logs` | Compliance officer audit ledger | IT / Admin |
| `GET` | `/api/v1/audit/verify-chain` | Cryptographic SHA-256 chain verification | IT / Admin |
| `WS` | `/api/v1/ws/clinical-events` | Real-time WebSocket pub/sub bus | Kiosks & Staff |

