# 📋 AcuMed — What Is Left to Build (Remaining Roadmap & Engineering Backlog)

> **Document Version:** 1.0  
> **Date:** 31 October 2026  
> **Repository:** `AcuMed`  
> **Reference Document:** [AcuMed_Master_Plan.md (v3.0)](file:///A:/OneDrive/Documents/Very%20Important%20docs/Sibangini/Project/Minor%20Project/AcuMed/Plan/AcuMed_Master_Plan.md)  
> **Purpose:** This file provides a comprehensive, component-by-component inventory of everything that has already been implemented versus everything that remains to be built to achieve full production readiness and fulfill the Minor Project milestones.

---

## 📊 High-Level Implementation Status

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       ACUMED IMPLEMENTATION PROGRESS                        │
├────────────────────────────────┬───────────────────────────┬────────────────┤
│ Subsystem / Layer              │ Status                    │ Completion %   │
├────────────────────────────────┼───────────────────────────┼────────────────┤
│ 1. Frontend Web & Mobile App   │ ✅ Built & Verified       │ 95%            │
│ 2. Dual-Client Architecture    │ ✅ Built & Verified       │ 100%           │
│ 3. UI/UX (Patient & Staff Flows)│ ✅ Built & Verified       │ 100%           │
│ 4. Cross-Client Sync (Dev Bus) │ ✅ Built (BroadcastChan)  │ 90%            │
├────────────────────────────────┼───────────────────────────┼────────────────┤
│ 5. Backend API (FastAPI)       │ ⏳ Left to Build          │ 10% (Spec only)│
│ 6. PostgreSQL 16 & Redis DB    │ ⏳ Left to Build          │ 5% (Spec only) │
│ 7. MinIO Object Storage        │ ⏳ Left to Build          │ 0%             │
│ 8. Deterministic Triage Engine │ ⏳ Left to Build in Python│ 20% (TS mock)  │
│ 9. SOAP 6-Point Verifier       │ ⏳ Left to Build in Python│ 25% (TS mock)  │
│ 10. Sarvam AI Server Pipeline  │ ⏳ Left to Build          │ 15% (Client-st)│
│ 11. ABDM FHIR R4 Bundle Engine │ ⏳ Left to Build          │ 10% (Stub only)│
│ 12. Docker Compose & DevOps    │ ⏳ Left to Build          │ 0%             │
│ 13. Clinical Vignette Eval     │ ⏳ Left to Build          │ 0%             │
└────────────────────────────────┴───────────────────────────┴────────────────┘
```

---

## ✅ What Has Already Been Completed

As documented in [PROJECT_FEATURES_AND_DESIGN_SHOWCASE.md](file:///A:/OneDrive/Documents/Very%20Important%20docs/Sibangini/Project/Minor%20Project/AcuMed/PROJECT_FEATURES_AND_DESIGN_SHOWCASE.md):

1. **Patient Everyday Health Companion (`PatientHomeCompanion.tsx`)**:
   - Daily medication adherence schedule with morning, afternoon, and night cards.
   - Interactive check-off toggles and adherence streak tracking.
   - Health stats display (Blood Pressure, Blood Glucose/GRBS, SpO₂, Pulse) with direct "+ Log Reading" modal.
   - Speech synthesis summary (Web Speech API).
   - Dynamic trilingual switcher (English default, Odia, Hindi).

2. **Elevated Hospital Check-In Gateway**:
   - Elevated center `+` button with action sheet: Regular OPD Check-In vs Emergency Triage Check-In.

3. **Complete 15-Step Patient Intake Flow (`components/patient/`)**:
   - Welcome & Language, Privacy & DPDP Consent, Proxy & Child Mode, Quick Registration, Universal Red-Flag Screening, Complaint Categorization, Wong-Baker 6-Face Pain Scale, Voice Story & Duration, Document Camera Viewfinder, Emergency Nurse Red-Alert Handoff, Read-Back Clinical Summary, Private Queue Status & Wait Time, Digital Health Wallet & FHIR Pass, Large-Text Elderly Mode, Pediatric Caregiver Mode.

4. **Hospital Staff Clinical Portal (`components/staff/`)**:
   - Role-Aware Sign-In (Doctor, Nurse, Admin, IT/Compliance).
   - Doctor 1-Page Clinical Cockpit with triage overview.
   - Nurse Department Queue Board with acuity badges and deterioration sirens.
   - Nurse Vitals Entry Modal with physiological tier recalculation.
   - Doctor SOAP Clinical Note Studio with provenance popovers and drug interaction warnings.
   - Hospital Administrator Operations & Footfall Dashboard.
   - IT Cryptographic Compliance Workspace with SHA-256 tamper-evident verification.

5. **Design & Responsive Polish**:
   - Complete removal of artificial device frames, simulated clocks, and Dynamic Island cutouts.
   - Edge-to-edge responsiveness on mobile; clean centering on desktop.
   - All 24 high-resolution screenshot artifacts captured in `docs/screenshots/`.

6. **Governance Documentation**:
   - [Decisions.md](file:///A:/OneDrive/Documents/Very%20Important%20docs/Sibangini/Project/Minor%20Project/AcuMed/Decisions.md) (DEC-001 through DEC-009).
   - [Flow.md](file:///A:/OneDrive/Documents/Very%20Important%20docs/Sibangini/Project/Minor%20Project/AcuMed/Flow.md) (5 architectural lifecycles).
   - [rule.md](file:///A:/OneDrive/Documents/Very%20Important%20docs/Sibangini/Project/Minor%20Project/AcuMed/rule.md) (strict Git & push governance).

---

## ⏳ What Is Left to Build (By Component & Layer)

---

### Layer 1: Production Backend Service (`apps/api` — Python 3.12 & FastAPI)

The frontend currently uses mock data and an in-browser event bus (`clinicalStore.ts`). A dedicated production FastAPI backend must be implemented:

- [ ] **Directory Scaffolding**: Create `apps/api/` with `main.py`, `core/`, `models/`, `schemas/`, `api/v1/`, `engine/`, `ai_providers/`, `fhir/`, `workers/`, `tests/`.
- [ ] **Authentication & Session Router (`/api/v1/auth/`)**:
  - `POST /login`: Staff login with Argon2 password hashing, issuing 15-minute JWT access token + 7-day HttpOnly refresh cookie.
  - `POST /patient-init`: Patient session initialization via phone OTP (mock in dev, desk PIN in pilot) or anonymous kiosk session.
  - RBAC Middleware: Enforcing role-based access (`DOCTOR`, `NURSE`, `SENIOR_NURSE`, `ADMIN`, `VOLUNTEER`, `IT_COMPLIANCE`).
- [ ] **Intake Router (`/api/v1/intake/`)**:
  - `POST /{enc}/answer`: Processes touch answers, evaluates Stage-1 triage rules, and returns the next dynamic question in < 80 ms.
  - `POST /{enc}/voice`: Accepts raw audio upload, schedules async STT background job, returns `202 Accepted` with `job_id`.
  - `POST /{enc}/confirm`: Records read-back confirmation and enqueues patient for nurse triage.
- [ ] **Clinical Facts Router (`/api/v1/facts/`)**:
  - `PATCH /{id}`: Allows patient/nurse/doctor corrections with historical audit tracking (`superseded_by`).
- [ ] **Triage & Queue Router (`/api/v1/triage/` & `/api/v1/queue/`)**:
  - `POST /{enc}/vitals`: Records objective vitals, triggers Stage-2 physiological triage, recalculates acuity.
  - `POST /{enc}/override`: Clinician tier override requiring mandatory written rationale.
  - `GET /queue/{dept}`: Returns department queue sorted by fair-waiting score with overdue alarms.
- [ ] **Doctor & SOAP Router (`/api/v1/doctor/`)**:
  - `GET /encounters/{enc}/cockpit`: Pre-cached, fast-loading (< 200 ms) clinical dashboard data.
  - `POST /encounters/{enc}/soap/sign`: Validates DDI overrides, writes locked `soap_versions` snapshot, generates FHIR bundle.
- [ ] **Real-Time WebSocket Router (`/api/v1/ws/`)**:
  - `WS /ws/nurse-station/{dept}`: Redis-backed pub/sub pushing `RED_FLAG_ALERT`, `QUEUE_REORDERED`, `VITALS_UPDATED`, `ALERT_ESCALATED` with 10-second heartbeat and polling fallback.

---

### Layer 2: Database & Persistence Layer (PostgreSQL 16, Redis 7, MinIO)

- [ ] **PostgreSQL 16 Schema Setup**:
  - Enable extensions: `pgcrypto`, `pg_trgm`, `vector`.
  - Create Alembic migration scripts for the 16 core relational tables:
    1. `users` (Staff credentials, roles, departments, phone hash).
    2. `devices` (Registered kiosks and staff tablets).
    3. `patients` (Envelope-encrypted full name, phone, ABHA; unencrypted search HMACs).
    4. `encounters` (OPD visits with optimistic locking `version` column).
    5. `consents` (DPDP Act purpose, version, raw audio retention consent).
    6. `voice_transcripts` (Vernacular text, English text, model versions, audio key).
    7. `clinical_facts` (Atomic fact registry: symptoms, vitals, drugs, allergies).
    8. `vitals_logs` (SpO₂, BP, HR, RR, Temperature, GRBS, Weight).
    9. `uploaded_documents` (MinIO key, extracted JSON, human review flag).
    10. `rule_sets` (Versioned clinical rules with SHA-256 hash and approver metadata).
    11. `triage_evaluations` (Calculated vs assigned tiers, fired rules JSON, overrides).
    12. `alerts` (Red flag and overdue alerts with acknowledgment timestamps).
    13. `async_jobs` (STT, OCR, SOAP, FHIR job queue tracking).
    14. `soap_notes` (Draft Subjective/Objective provenance JSON, Assessment, Plan).
    15. `soap_versions` (Immutable signed snapshots linked to doctor ID and FHIR ID).
    16. `audit_logs` & `audit_anchors` (Tamper-evident hash-chained audit trail).
- [ ] **Database Integrity Trigger**:
  - Implement `block_audit_change()` trigger preventing `UPDATE` and `DELETE` operations on `audit_logs`.
- [ ] **Redis 7 Integration**:
  - Fast queue caching and pub/sub message bus for WebSocket events.
- [ ] **MinIO Object Storage**:
  - S3-compatible buckets: `acumed-audio` (short-lived patient audio clips) and `acumed-docs` (prescription/lab report images).
  - Object lock configuration for daily audit chain anchor hashes.
  - Celery Beat scheduled job for automated raw audio purging after consultation sign-off.

---

### Layer 3: Deterministic Clinical Rule Packages (`packages/clinical-rules/`)

Clinical logic must be decoupled from code into versioned, human-readable YAML files:

- [ ] **Symptom Trees (`symptom_trees/*.yaml`)**:
  - `universal_screen.yaml`: 8 red-flag screening questions (U1–U8).
  - `chest_pain.yaml`: OLDCARTS symptom tree with max 10 questions.
  - `fever_cough.yaml`: Infection, duration, sputum, temperature thresholds.
  - `stroke_signs.yaml`: FAST criteria (Face, Arms, Speech, Time).
  - `breathlessness.yaml`: Onset, orthopnea, exertion levels, stridor.
  - `pregnancy_bleeding.yaml`: Trimester, bleeding severity, pain, fetal movement.
  - *Metadata requirement*: Every tree must contain `clinical_approver`, `license_no`, `approved_date`.
- [ ] **Triage Rule Engine Tables (`triage_rules/*.yaml`)**:
  - 8 core Must-Have rules: `RF_ACS_01` (Heart attack), `RF_STROKE_01` (Stroke), `RF_RESP_01` (Respiratory failure), `RF_SEPSIS_01` (Sepsis), `RF_MENING_01` (Meningitis), `RF_OB_01` (Pregnancy emergency), `RF_PED_01` (Pediatric danger signs), `RF_PSYCH_01` (Self-harm protocol).
  - 5 Should-Have rules: `RF_SNAKE_01` (Snakebite/poisoning), `RF_ANAPH_01` (Anaphylaxis), `RF_SEIZURE_01` (Active/past seizures), `RF_BLEED_01` (Gastrointestinal/serious bleeding), `RF_GLU_01` (Hypo/hyperglycemia).
- [ ] **Physiological Thresholds (`vital_thresholds.yaml`)**:
  - Age-banded vital sign ranges for Adult, Elderly, Child (1–11), Infant, and Newborn.
- [ ] **Formulary & Interaction Datasets (`drug_formulary/`)**:
  - `indian_brand_generic_map.csv`: Mapping top Indian brands to generic INN (e.g. Dolo 650 → Paracetamol, Glycomet → Metformin, Telma → Telmisartan).
  - `ddi_pairs.csv`: ~150 hand-checked high-risk drug-drug interaction pairs with clinical citations (e.g. Warfarin + NSAID, Nitrate + PDE5 inhibitor).

---

### Layer 4: Deterministic Python Engines (`apps/api/app/engine/` — NO AI)

- [ ] **Triage Scorer (`triage_scorer.py`)**:
  - Implements Stage-1 (symptoms) and Stage-2 (vitals) rule evaluation.
  - Fail-safe handler: Any exception or timeout immediately assigns `ORANGE` acuity with "MANUAL TRIAGE NEEDED" notification.
- [ ] **Fair Queue Manager (`queue_manager.py`)**:
  - Implements the mathematical queue priority formula with tier ceilings (`GREEN` ceiling = 999, `YELLOW` ceiling = 999, `ORANGE` ceiling = 9999, `RED` = 100,000).
  - Recalculates scores every 60 seconds.
  - Overdue alarm generator (Orange > 15 min, Yellow > 60 min, Green > 120 min).
- [ ] **Clinical Checks Engine (`clinical_checks.py`)**:
  - Contradiction detector: Flags discrepancies between patient voice/touch claims and past records (e.g. "Denies diabetes" vs HbA1c 8.2%).
  - Lab normalizer: Compares lab values against LOINC reference ranges with unit conversions.
  - Drug interaction screener: Evaluates proposed prescriptions against `ddi_pairs.csv`.
- [ ] **SOAP Verifier (`soap_verifier.py`)**:
  - Deterministic 6-point verification algorithm:
    - V1 (Valid source IDs exist in registry)
    - V2 (Numbers match source facts)
    - V3 (Negation consistency)
    - V4 (Medical terms containment)
    - V5 (Zero invented drugs, symptoms, or anatomy)
    - V6 (Length constraint)
  - Automatic fallback: If any polished sentence fails V1–V6, replaces it with the deterministic template sentence without dropping clinical information.
  - Completeness checker: Guarantees 100% of red-flag symptoms and known allergies appear in the final S-section.

---

### Layer 5: Server-Side AI Integrations (`apps/api/app/ai_providers/`)

All AI calls must run exclusively on the backend via async workers with circuit-breaker fallbacks:

- [ ] **Sarvam Saaras STT (`sarvam_client.py`)**:
  - Audio transcription in `translate` mode (vernacular audio → native text + English translation).
  - Medical keyterms injection (up to 50 terms) for enhanced Odia and Hindi clinical vocabulary.
- [ ] **Sarvam Bulbul TTS**:
  - Offline pre-generation script: Generates and caches `.mp3` audio files for all fixed questions.
  - Dynamic generation endpoint for read-back confirmation summaries.
- [ ] **Sarvam Document AI (Vision 1.5)**:
  - Prescription and lab report OCR extraction (bounding boxes, field values).
  - RapidFuzz brand matching (`token_sort_ratio >= 88`).
- [ ] **OCR Local Fallback (`ocr_fallback.py`)**:
  - OpenCV image pre-processing pipeline (deskew, noise reduction, contrast enhancement).
  - Local PaddleOCR / TrOCR fallback when cloud Document AI confidence < 0.85 or connection times out.
- [ ] **Fact Extractor & S-Section Polish (`sarvam-105b`)**:
  - Strict Pydantic JSON schema extraction from speech transcripts.
  - Subjective section rewrite with prompt prefix caching.

---

### Layer 6: ABDM & FHIR Interoperability Layer (`apps/api/app/fhir/`)

- [ ] **FHIR R4 Bundle Builder**:
  - Builds complete `Bundle` containing `Composition` (OP Consultation note), `Patient`, `Encounter`, `Condition`, `Observation` (vitals & labs), `MedicationStatement`, `AllergyIntolerance`.
- [ ] **NRCeS Profile Compliance**:
  - Validates output bundles against official Indian ABDM FHIR implementation guides.
  - Milestone Target: 10 synthetic patient test encounters validated with **0 validation errors**.
- [ ] **ABHA Sandbox Stub**:
  - Mock ABHA lookup and M1/M2/M3 consent artifact simulation.

---

### Layer 7: DevOps, Deployment & Infrastructure

- [ ] **`docker-compose.yml` Multi-Container Setup**:
  - Services: `db` (Postgres 16), `redis` (Redis 7), `minio` (MinIO S3), `api` (FastAPI), `worker` (Celery), `beat` (Celery Beat), `web` (Nginx + React build).
  - Single-command spin-up: `docker compose up --build` in < 3 minutes.
- [ ] **GitHub Actions Automated CI Pipeline**:
  - Linting: `ruff` (Python), `oxlint` / `eslint` (TypeScript).
  - Type checking: `mypy --strict` and `npx tsc -b`.
  - Clinical rule validator: CI fails if any YAML rule is missing approver name, license, or valid schema.
  - Architecture Import-Lint: Enforces **zero AI library imports inside `engine/`**.
  - Triage regression test: Automatically runs dev vignette set on every PR (fails if recall < 98%).
- [ ] **Monitoring & Security**:
  - Prometheus metrics exporter + Grafana dashboard (P95 latency, triage counts, queue depths).
  - Sentry setup with automated regex scrubber ensuring zero patient names, phone numbers, or transcripts are logged.

---

### Layer 8: Clinical Testing, Validation & Evaluation (Minor Project Milestone)

- [ ] **Clinical Vignette Datasets**:
  - Dev Set: 120 synthetic cases for rule tuning.
  - Locked Blind Test Set: 80+ synthetic emergency and non-emergency cases authored independently by the clinical advisor.
- [ ] **Formal Evaluation Report Generation**:
  - Triage Recall: Documenting ≥ 98% recall on Red/Orange emergencies with 95% confidence intervals and confusion matrix.
  - SOAP Faithfulness Audit: Human audit of 100 generated notes by two clinicians measuring Unsupported Claim Rate (target: 0).
  - Speech Recognition Accuracy: Measuring Word Error Rate (WER) on 30 noisy hospital OPD Odia/Hindi clips (target < 12%).
  - Document OCR Accuracy: Measuring Character Error Rate (CER) on 50 sample prescriptions (target < 8%).
  - System Usability Scale (SUS): Administering 10-question SUS survey to volunteer cohorts (target > 80).

---

## 🚀 Future Roadmap: Major Project Scope (Part 13 of Plan)

The following items are officially scoped for the **Major Project** and should *not* block the Minor Project completion:

1. **Missed-Call IVR Telephony Intake**: Pre-hospital voice intake for non-smartphone feature phone users.
2. **Information-Gain Dynamic Question Routing**: Probabilistic symptom branching.
3. **Voice Biomarkers**: Detection of wheezing, respiratory distress, and slurred speech from raw audio.
4. **Jev AI ("System One") Safety Net**: Sub-second probability classifier for secondary review.
5. **Bluetooth IoT Vitals**: Direct wireless pairing with digital BP cuffs, pulse oximeters, and glucometers.
6. **HippoRAG 2 Graph Search**: Multi-hop complex historical query retrieval across hospital cohorts.
7. **Production ABDM Go-Live**: Formal HIP/HIU registration and government sandbox production sign-off.
8. **Pharmacist & Lab Technician Portals**: Dedicated dispensary and phlebotomy role interfaces.

---

## 🎯 Recommended Next Immediate Steps (Priority Execution)

To proceed methodically, the recommended sequence of work is:

1. **Step 1: Backend Foundation**: Initialize `apps/api/` with FastAPI, SQLAlchemy 2, Alembic, and PostgreSQL 16 schema.
2. **Step 2: Clinical Rule YAMLs**: Port the 8 Must-Have triage rules and 5 symptom trees into `packages/clinical-rules/`.
3. **Step 3: Triage Scorer & Verifier**: Write unit-tested `triage_scorer.py` and `soap_verifier.py` in plain Python.
4. **Step 4: Connect Web to API**: Wire the React frontend to live REST and WebSocket endpoints, replacing `mockData.ts`.
5. **Step 5: Docker Compose**: Package the full stack into a single reproducible `docker compose up --build`.

