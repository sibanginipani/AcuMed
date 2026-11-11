# 🏥 AcuMed — Multimodal Patient Triage & Clinical Decision Support System

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5+-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Python](https://img.shields.io/badge/Python-3.12%20%7C%203.14-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)
[![Standards: ABDM & DPDP](https://img.shields.io/badge/Standards-ABDM%20%7C%20DPDP%20Act%202023-blue?style=flat-square)](#-clinical-governance--regulatory-compliance)

> **AcuMed** is an end-to-end, multimodal clinical decision support platform and patient digital health companion engineered specifically for high-volume public Outpatient Departments (OPDs), Community Health Centres (CHCs), and District Hospitals in India.
>
> Piloted and validated for **District Hospital Kendrapara, Odisha**, AcuMed resolves chronic OPD congestion, bridges trilingual patient communication gaps (Odia `ଓଡ଼ିଆ`, Hindi `हिंदी`, and English), transcribes messy handwritten doctor prescriptions via hybrid Document AI, and delivers tamper-evident EMR provenance.

---

## 📑 Repository Documentation Index

All architectural specifications, clinical governance standards, and engineering decision logs reside in [`docs/`](./docs/):

| Document | Description |
| :--- | :--- |
| 📜 **[`docs/rule.md`](./docs/rule.md)** | **Mandatory Contributor Rules**: The 5 non-negotiable repository invariants, git feature-branching workflow, and Admin-only merge policy. |
| 🏥 **[`docs/PROJECT_FEATURES_AND_DESIGN_SHOWCASE.md`](./docs/PROJECT_FEATURES_AND_DESIGN_SHOWCASE.md)** | Visual walkthrough of all 15 patient kiosk steps and 5 staff workspaces with high-resolution interface captures. |
| 🗺️ **[`docs/Flow.md`](./docs/Flow.md)** | Architectural mapping of data lifecycles, state machines, cross-app WebSocket event bus, and SHA-256 audit chaining. |
| 📋 **[`docs/Decisions.md`](./docs/Decisions.md)** | Historical Architecture Decision Records (ADRs DEC-001 through DEC-010) explaining technical & clinical trade-offs. |
| ⏳ **[`docs/WHAT_IS_LEFT_TO_BUILD.md`](./docs/WHAT_IS_LEFT_TO_BUILD.md)** | System capability matrix auditing implemented modules against production readiness criteria. |
| 🎯 **[`docs/Plan/AcuMed_Master_Plan.md`](./docs/Plan/AcuMed_Master_Plan.md)** | Complete multi-tier master specification: clinical rule tables, database schemas, AI vendor pricing, and test plans. |

---

## 🏛️ System Architecture

AcuMed operates as a decoupled client-server architecture built on modern, lightweight, high-performance open-source foundations:

```
                                  ┌──────────────────────────────────────────────┐
                                  │      AcuMed Client (apps/web - Vite 8)      │
                                  ├───────────────────────┬──────────────────────┤
                                  │   📱 Patient Kiosk /  │   🖥️ Hospital Staff   │
                                  │   PWA Companion (/)   │   Portal (/staff)    │
                                  └───────────┬───────────┴───────────┬──────────┘
                                              │                       │
                                   REST / JSON │                       │ WebSockets
                                              ▼                       ▼
┌────────────────────────────────────────────────────────────────────────────────────────────────┐
│                           AcuMed Clinical Backend Service (apps/api)                           │
│                                       FastAPI (Python 3.12+)                                   │
├────────────────────────┬──────────────────────────┬─────────────────────────┬──────────────────┤
│ 🩺 Deterministic Triage│ 🤖 Hybrid Document AI    │ 🗣️ Indic Voice Pipeline │ 🔒 Audit Ledger   │
│ Engine (ISO 13485)     │ (Sarvam + Gemini Vision) │ (Odia / Hindi / English)│ (SHA-256 Chain)  │
│ Zero-LLM Safety Rules  │ Printed + Cursive Script │ Saaras STT + Bulbul TTS │ DPDP Act 2023    │
└───────────┬────────────┴────────────┬─────────────┴────────────┬────────────┴────────┬─────────┘
            │                         │                          │                     │
            ▼                         ▼                          ▼                     ▼
┌────────────────────────┐┌────────────────────────┐┌────────────────────────┐┌──────────────────┐
│  Async SQLAlchemy 2.0  ││   Sarvam AI & Google   ││  External ABDM / FHIR  ││ In-Memory Adhere │
│ SQLite dev / Postgres  ││   Gemini Flash Vision  ││  R4 Gateway Connector  ││ State & Sessions │
└────────────────────────┘└────────────────────────┘└────────────────────────┘└──────────────────┘
```

---

## 🌟 Core Subsystems & Innovations

### 1. 🤖 Hybrid Document AI & Handwritten Prescription OCR
* **Dual-Engine Synergistic Cascade**:
  * **Phase 1 (Sarvam Doc-AI)**: Rapidly extracts document layouts, printed letterheads, diagnostic test tables, and Odia/Hindi script blocks in ~1.5–2.0 seconds.
  * **Phase 2 (Gemini Flash Vision)**: Reads complex cursive doctor handwriting directly from high-resolution imagery, extracting medications, dosages, frequencies, vitals, clinical annotations, and follow-up dates.
  * **Phase 3 (Merge Engine)**: Fuses Sarvam's verbatim structural transcript with Gemini's deep clinical entity parsing, with an automated fallback to the offline Kendrapara OPD engine.
* **Indian Drug Normalization**: Automatically resolves proprietary Indian brand names (*Glycomet*, *Telma*, *Dolo*, *Vertin*, *Pacimol*, *Topcef*, *Dynapar*, *Ondem*, *Stemetil*, *Cilacar*) to canonical generic molecules and ATC classifications.
* **LOINC Analyte Evaluator**: Evaluates diagnostic lab results (Serum Creatinine, Fasting Blood Sugar, HbA1c, Hemoglobin, Lipid Profile) against standardized biological reference ranges to generate `HIGH` / `LOW` abnormal flags.
* **Multi-Surface OCR Display**: Raw transcribed text terminal boxes with one-click copy buttons are embedded directly into the **Prescriptions Modal**, **Health Records Modal**, **Today's Medicines Accordion**, and **Digital Health Wallet**.
* **Database Fact Provenance**: Extracted findings are stored immutably in `clinical_facts` with category `DOCUMENT_TEXT` and `source_type="OCR_DOCUMENT"` for doctor cockpit verification.

### 2. 🗣️ Trilingual Indic Voice Intake (`/voice`)
* **First-Class Indic Dialect Support**: Pure English default with instant one-tap switching to **Odia (`ଓଡ଼ିଆ`)** and **Hindi (`हिंदी`)**.
* **Voice-First Patient Narrative**: Patients or ASHA workers speak their health complaint naturally; audio is converted into structured clinical summaries via Sarvam AI Saaras STT with fallback to browser Web Speech.
* **Trilingual Voice Read-Back**: Prescriptions and triage guidance are vocalized back to illiterate or elderly patients using Sarvam Bulbul TTS.
* **DPDP Act 2023 Audio Safety**: Explicit biometric audio consent recorded upfront; raw audio buffers are automatically expunged upon consultation sign-off to uphold patient privacy.

### 3. ⚖️ Deterministic Clinical Triage & Anti-Starvation Queue
* **Strict Clinical Governance Invariant**: **Zero LLM / Black-Box AI in clinical triage decisions**.
* **Two-Stage Acuity Assessment (ISO 13485 Standard)**:
  * **Stage 1**: Patient self-reported red flags (chest pain, breathing difficulty, stroke signs) + Wong-Baker 6-face pain score.
  * **Stage 2**: Objective nurse vital signs (SpO₂, Pulse, Blood Pressure, Temperature, GRBS blood glucose).
* **Emergency Severity Index (ESI) Tiers**:
  * 🔴 **RED (Resuscitation)**: Immediate emergency buzzer, queue bypass.
  * 🟠 **ORANGE (Emergent)**: Priority 1 consultation, wait < 15 mins.
  * 🟡 **YELLOW (Urgent)**: Standard consultation, wait < 45 mins.
  * 🟢 **GREEN (Non-Urgent)**: Routine OPD consultation.
* **Mathematical Fair-Waiting Queue**: Aging factor dynamic priority boosts prevent stable patients from being perpetually starved by intermittent higher-tier walk-ins, constrained by strict tier ceilings.

### 4. 📱 Patient Everyday Health Companion & Digital Wallet (`/`)
* **Patient Sign-In Gateway**: Phone number + Token lookup with Supabase Auth integration and resilient local SQLite dev fallback.
* **Daily Medication Adherence Schedule**: Morning, Afternoon, and Night slots with interactive toggle switches and real-time streak tracking.
* **Health Stats Tracker**: In-app logging modal for Blood Pressure, Blood Sugar, SpO₂, and Pulse with instant out-of-range visual warnings.
* **Active OPD Visit Tracker**: Displays live hospital queue position, estimated wait time in minutes, assigned consulting physician, and consulting room number.
* **Digital Health Wallet Pass**:
  * Digitized prescriptions with cryptographic physician signatures (`SHA-256`).
  * Structured lab reports with reference range flags.
  * Scanned prescription transcripts and doctor notes.
  * ABHA Health ID & DPDP Act 2023 consent ledger.

### 5. 🖥️ Hospital Staff Clinical Portal (`/staff`)
* **Role-Gated Clinical Views**:
  * 🩺 **Doctor Cockpit (`D-003`)**: Patient call system, integrated vitals viewer, and structured SOAP note drafting.
  * 👩‍⚕️ **Triage Nurse Board (`N-007`)**: Queue vitals capture, rapid red-flag alert sirens, and patient prioritization.
  * 📋 **Front Desk Registration (`V-014`)**: Kiosk assist, ABHA verification, and proxy intake registration.
  * 📊 **Hospital Administrator (`A-002`)**: Departmental patient throughput, block-level disease surveillance maps (Kendrapara Sadar, Marshaghai, Pattamundai), and wait time analytics.
  * 🛡️ **IT & Compliance Workspace (`IT-004`)**: Tamper-evident cryptographic audit ledger verification.
* **SOAP Studio with Provenance Linking**: Generates structured Subjective, Objective, Assessment, and Plan notes with a 6-point deterministic verifier. Every clinical claim links via hover-to-prove evidence back to the originating audio segment or OCR snippet.
* **Cryptographic Tamper-Evident Audit Ledger**: Every encounter update, vitals record, and prescription sign-off is chained using `SHA256(prev_hash + canonical_json(entry))` to detect unauthorized tampering.
* **Real-Time WebSockets (`/api/v1/ws/clinical-events`)**: Synchronizes registration, triage updates, vitals logging, and doctor call bells instantly across all hospital devices.

---

## 🗂️ Project Directory Structure

```
Minor Project/
├── Code Base/
│   ├── apps/
│   │   ├── api/                          # FastAPI Backend Service
│   │   │   ├── app/
│   │   │   │   ├── api/v1/               # REST Endpoints (triage, wallet, ocr, voice, soap, ws)
│   │   │   │   ├── core/                 # Config, Database Engine, Security, Audit Hashes
│   │   │   │   ├── engine/               # Document OCR, Triage Scorer, Queue Manager, SOAP Verifier
│   │   │   │   ├── models/               # SQLAlchemy Models (Patient, Encounter, ClinicalFact, Audit)
│   │   │   │   └── schemas/              # Pydantic Request & Response Schemas
│   │   │   ├── tests/                    # Automated Pytest Suite (OCR, Voice, Triage, PWA)
│   │   │   ├── acumed_dev.db             # Local SQLite Development Database
│   │   │   ├── requirements.txt          # Python Dependencies
│   │   │   └── pyproject.toml            # Project Metadata & Tooling Configurations
│   │   │
│   │   └── web/                          # Vite + React Frontend Application
│   │       ├── src/
│   │       │   ├── components/
│   │       │   │   ├── patient/          # Patient Companion, Kiosk Steps, Modals, Sign-In, Wallet
│   │       │   │   ├── staff/            # Doctor Cockpit, Nurse Queue, Admin, IT Compliance, SOAP
│   │       │   │   └── common/           # Protected Routes, Offline Banners, Language Selectors
│   │       │   ├── lib/                  # API Client, Supabase Auth Context, WebSocket Hook
│   │       │   ├── types.ts              # Universal TypeScript Domain Interfaces
│   │       │   ├── App.tsx               # Root Dual-App Router (Patient vs Staff Portal)
│   │       │   └── main.tsx              # Application Entry Point
│   │       ├── package.json              # Frontend Dependencies & Scripts
│   │       └── vite.config.ts            # Vite 8 Bundler Configuration
│   │
├── docs/                                 # Architectural, Clinical & Operational Specs
│   ├── rule.md                           # Strict Contributor Governance Rules
│   ├── Flow.md                           # System Execution & Lifecycle Mapping
│   ├── Decisions.md                      # Architecture Decision Records (ADRs)
│   ├── PROJECT_FEATURES_AND_DESIGN_SHOWCASE.md # UI Showcase & Interface Screenshots
│   └── Plan/                             # Master Plan v3.0 Specification
└── README.md                             # Project Documentation (You are here)
```

---

## 🚀 Step-by-Step Guide: Running AcuMed Locally

AcuMed consists of two core services that run concurrently:
1. **Backend Service (`apps/api`)**: Python FastAPI server on **Port 8000** (REST API, WebSocket hub, Triage engine, Hybrid OCR).
2. **Frontend Application (`apps/web`)**: React 19 + TypeScript + Vite server on **Port 3000** (Patient Kiosk, PWA Companion, Staff Portal).

Follow these exact steps to run both services properly on **Windows**, **macOS**, or **Linux**.

---

### 📋 Prerequisites

Before starting, ensure you have the following installed on your machine:

| Requirement | Minimum Version | Check Installation Command |
| :--- | :--- | :--- |
| **Python** | `3.12+` or `3.14` | `python --version` *(or `python3 --version`)* |
| **Node.js** | `v18.0.0+` (LTS recommended) | `node --version` |
| **npm** or **pnpm** | `npm v9+` or `pnpm v8+` | `npm --version` |
| **Git** | `v2.30+` | `git --version` |

---

### Step 1: Clone & Open the Repository

Open your terminal or command prompt:

```bash
# Clone the repository
git clone https://github.com/sibanginipani/AcuMed.git

# Navigate into the project root directory
cd AcuMed
```

---

### Step 2: Start the FastAPI Backend (Terminal 1)

Open **Terminal 1** and run the following commands:

#### 2.1 Navigate to the API Directory
```bash
cd "Code Base/apps/api"
```

#### 2.2 Create a Python Virtual Environment
```bash
# Create a local virtual environment named .venv
python -m venv .venv
```

#### 2.3 Activate the Virtual Environment

* **On Windows (PowerShell)**:
  ```powershell
  # If PowerShell blocks script execution, first enable it for the current process:
  Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

  # Activate the virtual environment
  .venv\Scripts\Activate.ps1
  ```

* **On Windows (Command Prompt / CMD)**:
  ```cmd
  .venv\Scripts\activate.bat
  ```

* **On macOS / Linux (bash/zsh)**:
  ```bash
  source .venv/bin/activate
  ```

*(Your terminal prompt should now show `(.venv)` at the beginning).*

#### 2.4 Install Python Dependencies
```bash
pip install -r requirements.txt
```

#### 2.5 Configure the Environment File (`.env`)
Verify or create the `.env` file in `Code Base/apps/api/.env`:

```ini
# ==============================================================================
# AcuMed Clinical Backend Configuration
# ==============================================================================
ENVIRONMENT=dev
DEBUG=true
PORT=8000
HOST=0.0.0.0

# Database: Uses local SQLite dev fallback (zero database setup needed)
DATABASE_URL=sqlite+aiosqlite:///./acumed_dev.db

# AI & Document Vision OCR Providers
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-flash-latest
SARVAM_API_KEY=your_sarvam_api_key_here
DOCUMENT_OCR_PROVIDER=sarvam

# Voice STT & TTS Providers
VOICE_STT_PROVIDER=auto
VOICE_TTS_PROVIDER=auto

# Security & CORS
JWT_SECRET_KEY=acumed_kendrapara_district_hospital_secret_key_change_in_production
CORS_ORIGINS=["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000"]
```

> **Note on Database**: AcuMed defaults to `sqlite+aiosqlite:///./acumed_dev.db`. The repository includes a pre-seeded development database containing test patients (e.g. Token #24, Anil Pradhan), so **no external PostgreSQL installation is required** for development or evaluation.

#### 2.6 Start the FastAPI Server
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

#### 2.7 Verify Backend is Running
When started successfully, you will see:
```text
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
```

Test it in your browser:
* **Interactive OpenAPI Swagger Docs**: [`http://localhost:8000/docs`](http://localhost:8000/docs)
* **Alternative ReDoc API Docs**: [`http://localhost:8000/redoc`](http://localhost:8000/redoc)
* **Wallet API for Demo Patient**: [`http://localhost:8000/api/v1/patient/wallet/24`](http://localhost:8000/api/v1/patient/wallet/24)

*(Leave this Terminal 1 open and running).*

---

### Step 3: Start the React Frontend Application (Terminal 2)

Open a **new terminal window (Terminal 2)**:

#### 3.1 Navigate to the Web Directory
```bash
# From the project root
cd "Code Base/apps/web"
```

#### 3.2 Install Node Dependencies
```bash
npm install
```

#### 3.3 Verify Environment File (`.env.local`)
The web application automatically connects to the backend at `http://localhost:8000/api/v1` and WebSocket at `ws://localhost:8000/api/v1/ws/clinical-events`.

If you are using Supabase authentication, confirm `Code Base/apps/web/.env.local` exists:
```ini
VITE_SUPABASE_URL=https://xrxbpstlxvupkymfpksm.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

#### 3.4 Start the Vite Development Server
```bash
npm run dev -- --host 0.0.0.0 --port 3000
```

#### 3.5 Verify Frontend is Running
When started successfully, you will see:
```text
  VITE v8.3.4  ready in 290 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: http://192.168.x.x:3000/
```

Open your web browser and navigate to:
* 📱 **Patient App / Sign-In**: [`http://localhost:3000`](http://localhost:3000)
* 🖥️ **Hospital Staff Portal**: [`http://localhost:3000?app=staff`](http://localhost:3000?app=staff)

---

### Step 4: Step-by-Step Feature Walkthrough

Now that both servers are running, follow this test workflow to verify all features:

#### 1. Patient Sign-In & Health Companion
1. Open [`http://localhost:3000`](http://localhost:3000).
2. Enter Token Number: **`24`** and Phone Number: **`9876543210`**.
3. Click **"Verify & Open Health Pass"**.
4. You will be taken to the **Patient Home Companion**:
   * View today's medication schedule (*Metformin 500mg, Telmisartan 40mg*).
   * Tap checkboxes to toggle morning/afternoon adherence (persists to backend).
   * View live queue position (**Token GM-024**, Room 4, Dr. Debi Prasad Jena).

#### 2. Hybrid Prescription OCR Scanning
1. On the patient home screen, click **"+ Scan Prescription"** (or open the **Prescriptions** modal).
2. Upload or take a picture of any medical prescription slip (e.g. sample handwritten OPD slip).
3. The system processes the image through the **Hybrid Pipeline**:
   * **Phase 1 (Sarvam Doc-AI)** extracts printed clinic headers and table blocks.
   * **Phase 2 (Gemini Flash Vision)** decodes cursive handwriting, medications, dosages, and BP readings.
4. View the **raw extracted OCR text** in the dark terminal box with one-click copy, and see medications added to your clinical record.

#### 3. Hospital Staff Portal
1. Open [`http://localhost:3000?app=staff`](http://localhost:3000?app=staff) (or click *"Hospital Staff Portal"* in the top navigation).
2. Choose your role:
   * **Doctor Cockpit (`D-003`)**: View waiting patients, click **"Call Next Patient"** (triggers WebSocket announcement), and open the **Doctor SOAP Workspace**.
   * **Triage Nurse Board (`N-007`)**: View live priority queue sorted by ESI urgency (RED / ORANGE / YELLOW / GREEN), log vitals, and test red-flag emergency triggers.
   * **Hospital Admin Insights (`A-002`)**: View OPD load, disease surveillance across Kendrapara blocks, and wait time analytics.
   * **IT & Compliance (`IT-004`)**: Audit ledger with live cryptographic SHA-256 hash-chain verification.

---

### 🛠️ Common Troubleshooting & FAQs

#### Q1: "Running scripts is disabled on this system" (Windows PowerShell)
**Cause**: Windows restricts unsigned PowerShell scripts by default.  
**Fix**: Run this command in PowerShell before activating `.venv`:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

#### Q2: "Port 8000 or Port 3000 already in use"
**Cause**: A previous instance of uvicorn or vite is still running in the background.  
**Fix (Windows PowerShell)**:
```powershell
# Find and terminate process on Port 8000
Get-NetTCPConnection -LocalPort 8000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }

# Find and terminate process on Port 3000
Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```
**Fix (macOS / Linux)**:
```bash
lsof -ti :8000 | xargs kill -9
lsof -ti :3000 | xargs kill -9
```

#### Q3: "WebSocket connection to ws://localhost:8000/... failed"
**Cause**: Frontend started before the backend was running.  
**Fix**: Ensure Terminal 1 (uvicorn backend) is started and healthy before opening `http://localhost:3000`. The frontend auto-reconnects with exponential backoff once the backend is up.

#### Q4: "Missing API keys for Gemini / Sarvam"
**Behavior**: If no API keys are provided in `.env`, AcuMed automatically activates the **Offline Kendrapara Deterministic Fallback Engine**. All UI features, prescription models, and triage calculations continue working smoothly for offline hospital demonstrations.

---

### ⚡ One-Line Command (Running Both Together)

For developers on Windows who want to launch both services in separate windows with one command:

```powershell
# From project root in PowerShell:
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'Code Base/apps/api'; .venv/Scripts/Activate.ps1; uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'Code Base/apps/web'; npm run dev -- --host 0.0.0.0 --port 3000"
```

---

## 🌐 Application URL Directory

| Surface | URL | Description | Default Credentials / Token |
| :--- | :--- | :--- | :--- |
| **Patient Sign-In** | `http://localhost:3000` | Patient phone & token authentication gateway | Token: `24` \| Phone: `9876543210` |
| **Patient Home Companion** | `http://localhost:3000` | Medication adherence, vitals logger & hospital check-in | Active Patient: `Anil Pradhan` |
| **Digital Health Wallet** | `http://localhost:3000` *(via Wallet tab)* | ABHA pass, prescriptions, lab reports & OCR transcripts | Patient Token #24 |
| **Doctor Cockpit** | `http://localhost:3000?app=staff` | Consultation queue, patient call bell, SOAP workspace | Role: `Doctor` (Dr. Debi Prasad Jena) |
| **Nurse Triage Board** | `http://localhost:3000?app=staff` *(Care Queue)* | ESI acuity board, rapid vital logs, red-flag alert sirens | Role: `Triage Nurse` (Sister Kabita) |
| **Hospital Admin Insights**| `http://localhost:3000?app=staff` *(Insights)* | OPD throughput, Kendrapara block disease surveillance | Role: `Hospital Admin` |
| **IT & Compliance Ledger** | `http://localhost:3000?app=staff` *(Audit)* | SHA-256 tamper-evident cryptographic audit verification | Role: `IT / Compliance` |
| **Interactive API Docs** | `http://localhost:8000/docs` | Swagger UI testing all endpoints live | Public access |

---

## 🧪 Testing & Quality Assurance

AcuMed enforces strict automated testing across clinical decision engines, document OCR pipelines, and frontend compilation.

### Run Backend Unit & Integration Tests

```bash
cd "Code Base/apps/api"

# Run all test suites
pytest -v

# Run Document AI & Hybrid OCR tests
pytest tests/test_document_ai_ocr.py -v

# Run Native Indic Voice Pipeline tests
pytest tests/test_milestone7_voice_pipeline.py -v

# Run PWA Mobile & LAN accessibility tests
pytest tests/test_mobile_pwa_and_lan.py -v
```

### Run Frontend Typecheck & Production Build

```bash
cd "Code Base/apps/web"

# TypeScript strict type checking
npx tsc -b

# Production Rolldown / Vite build
npm run build
```

---

## ⚖️ Clinical Governance & Regulatory Compliance

AcuMed is built from the ground up to comply with Indian national digital health policies and international medical software standards:

1. **Digital Personal Data Protection (DPDP) Act 2023**:
   * Explicit, granular, revocable consent before capturing voice recordings or medical documents.
   * Automatic ephemeral purging of raw audio files immediately upon consultation sign-off.
   * Masked PII in all public UI surfaces (e.g. `98765*****`).
2. **Ayushman Bharat Digital Mission (ABDM) & FHIR R4**:
   * Patient identification mapped to 14-digit ABHA numbers and `@abdm` addresses.
   * Clinical data structures conform to NRCES-approved FHIR R4 Bundle specifications for interoperable health information exchange.
3. **ISO 13485 & IEC 62304 Medical Device Software Safety**:
   * All clinical triage scoring and vital signs acuity evaluations run on pure deterministic algorithms with strictly zero LLM involvement.
   * Every modification to clinical facts, vitals, or triage tiers creates an immutable cryptographic SHA-256 audit entry.

---

## 🛡️ Contributor Rules & Git Workflow

All contributors and pairing agents must strictly adhere to **[`docs/rule.md`](./docs/rule.md)**:

1. **Always Work on a Feature Branch**: Branch off `main` using `feature/<name>` or `fix/<name>`. Never commit directly to `main`.
2. **Zero Breaking Clinical Invariants**: Never replace deterministic triage rules with generative AI.
3. **Verify Before Proposing**: All backend changes must pass `pytest`; all frontend changes must pass `npm run build`.
4. **Clean Secret Hygiene**: Never commit API keys (`GEMINI_API_KEY`, `SARVAM_API_KEY`) or production database credentials to version control. Keep secrets strictly in `.env`.
5. **Admin-Only Merge Policy**: Pull requests are reviewed and merged into `main` exclusively by the repository administrator.

---

## 👥 Authors & Acknowledgments

* **Lead Developer & System Architect**: Sibangini Pani ([@sibanginipani](https://github.com/sibanginipani))
* **Clinical Setting & Validation**: District Hospital Kendrapara, Odisha, India
* **Undergraduate Minor Project**: Department of Computer Science & Engineering
* **Indic Speech & Document AI**: Powered by [Sarvam AI](https://www.sarvam.ai/) & [Google Gemini](https://ai.google.dev/)

---

<p align="center">
  <b>AcuMed</b> — Delivering Equitable, Fast, and Multimodal Clinical Care to High-Volume Public Hospitals.
</p>
