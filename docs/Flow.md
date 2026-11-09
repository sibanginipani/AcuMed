# 🔄 AcuMed Execution & Data Flow Architecture (Flow.md)

This document maps how execution travels across files, components, state management, and clinical engines in AcuMed. Use this as the primary reference when tracing how a user action propagates through the codebase.

---

## 1. High-Level End-to-End System Journey

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              PATIENT KIOSK (430px Frame)                               │
│                                                                                        │
│ ┌────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ [0. PatientHomeCompanion.tsx] (Daily Personal Health Companion & Medication Hub)   │ │
│ │  • Take Medicine: Morning, Afternoon, Night adherence check-off & 6-day streak     │ │
│ │  • Health Stats: BP (128/82 mmHg), Blood Sugar/GRBS (142 mg/dL), SpO2, Pulse       │ │
│ │  • Active Prescriptions & Doctor Consultations                                     │ │
│ │  • Elevated Center '+' Action Button ────────────────────────┐                     │ │
│ └──────────────────────────────────────────────────────────────┼─────────────────────┘ │
│                                                                │                       │
│               ┌────────────────────────────────────────────────┴───────────┐           │
│               ▼ [OPD Check-In]                            ▼ [Emergency]   │           │
│ [1. WelcomeLanguage] ──► [2. PrivacyConsent] ──► [3. VisitProxy] ──► [4. Reg]│           │
│                                                                           ││           │
│ [5. UniversalSafety] ◄────────────────────────────────────────────────────┘│           │
│        ▲                                                                   │           │
│        └───────────────────────────────────────────────────────────────────┘           │
│        │                                                                               │
│        ├─► [Red Flag Fired (U1-U8)] ──► [EmergencyHandoff] ──► (Instant Staff Alert)   │
│        │                                                                               │
│        └─► [All Negative] ──► [6. ComplaintSelection]                                  │
│                                      │                                                 │
│                                      ▼                                                 │
│                             [7. PainScale (0-10)]                                      │
│                                      │                                                 │
│                                      ▼                                                 │
│                             [8. VoiceStory]                                            │
│                                      │                                                 │
│                                      ▼                                                 │
│                            [9. DocumentUpload] (Prescription OCR)                      │
│                                      │                                                 │
│                                      ▼                                                 │
│                            [10. ReadBackReview]                                        │
│                                      │                                                 │
│                                      ▼                                                 │
│                            [11. PatientQueueStatus] ◄─► [12. PatientWallet]            │
└──────────────────────────────────────┬─────────────────────────────────────────────────┘
                                       ▲
                                       │ Real-Time Bidirectional Event Bus
                                       │ `BroadcastChannel('acumed_clinical_bus')`
                                       ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        HOSPITAL STAFF PORTAL (1440px Shell at /staff)                  │
│                                                                                        │
│ 1. [StaffSignIn.tsx] ──► Authenticates Role (NURSE / DOCTOR / ADMIN / IT)              │
│                                                                                        │
│ 2. [NurseQueueBoard.tsx]                                                               │
│    ├── Reads prioritized queue via Fair Queue Algorithm (`src/engine/queue.ts`)       │
│    ├── Listens for instant `RED_FLAG_ALERT` (Urgent siren banner)                      │
│    └── Opens [NurseVitalsModal.tsx]:                                                   │
│         ├── Input: SpO2, SBP/DBP, Heart Rate, Respiration Rate, Blood Glucose          │
│         └── Triggers Stage 2 Triage Recalculation (`src/engine/triage.ts`)             │
│                                                                                        │
│ 3. [DoctorCockpit.tsx]                                                                 │
│    ├── Displays 1-page clinical summary (Chief complaint, vitals, lab trends)         │
│    ├── Executes [Contradiction Engine]:                                                │
│    │    └── Cross-checks patient claims vs. OCR medications & vitals                   │
│    └── Action: [Open SOAP Note]                                                        │
│                                                                                        │
│ 4. [DoctorSoapWorkspace.tsx]                                                           │
│    ├── [S] Subjective: Sentences linked to verified `ClinicalFact` IDs (F01..F06)      │
│    │    └── Hover/Click ──► Triggers [ProvenancePopover] (Voice clip / OCR crop)       │
│    ├── [O] Objective: Auto-generated from Nurse vitals & verified lab values          │
│    ├── [A & P]: Clinician authored + DDI Safety Screening Gate                         │
│    ├── Action: [Review & Sign] ──► Locks versioned snapshot                            │
│    └── Action: [Export FHIR R4] ──► Generates ABDM-compliant JSON document bundle      │
│                                                                                        │
│ 5. [AdminDashboard.tsx] ──► Real-time footfall, wait time analytics, outbreak monitor │
│                                                                                        │
│ 6. [ItComplianceWorkspace.tsx] ──► Cryptographic SHA-256 audit block chain validator   │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. File & Component Execution Map

### Phase A: Patient Intake Flow (`src/components/patient/`)

| Step # | Screen Name | Component File | Key State / Prop Handlers | Next Route / Target |
| :---: | :--- | :--- | :--- | :--- |
| **0** | **Health Companion (Home)** | `PatientHomeCompanion.tsx` | `medications[]`, `bpSystolic/Diastolic`, `bloodSugar`, `onStartHospitalVisit()` | `'+' Action Sheet` $\rightarrow$ `WELCOME` or `SAFETY` |
| **1** | Welcome & Language | `WelcomeLanguage.tsx` | `currentLanguage: 'or' \| 'hi' \| 'en'` | `CONSENT` (or `ELDERLY` if toggled) |
| **2** | Privacy Consent | `PrivacyConsent.tsx` | `onAgree()`, `onDecline()` | `PROXY` on agree; Front desk on decline |
| **3** | Visit & Proxy | `VisitProxy.tsx` | `isProxy`, `proxyRelation` | `CHILD` if child; `REGISTRATION` if self |
| **4** | Quick Registration | `PatientRegistration.tsx` | `fullName`, `yearOfBirth`, `phone`, `sex` | `SAFETY` |
| **5** | Universal Safety | `UniversalSafety.tsx` | Evaluates U1–U8 questions | `EMERGENCY` if any YES; `COMPLAINT` if all NO |
| **6** | Complaint Selection | `ComplaintSelection.tsx` | `selectedCategory`, `durationDays` | **`PAIN_SCALE` (Direct transition)** |
| **7** | 6-Face Pain Scale | `PainScale.tsx` | `initialScore` (0, 2, 4, 6, 8, 10) | `VOICE` (Back: `COMPLAINT`) |
| **8** | Voice Story & Duration| `VoiceStory.tsx` | Web Audio API / Push-to-Talk audio | `DOCUMENT` |
| **9** | Document Capture | `DocumentUpload.tsx` | Prescription / Lab photo upload & crop | `READ_BACK` |
| **10**| Read-Back Review | `ReadBackReview.tsx` | Synthesized voice check of 4 cards | `QUEUE` |
| **11**| Emergency Handoff | `EmergencyHandoff.tsx` | Displays Token #, alerts nurse station | Counter 1 Nurse Desk |
| **12**| Queue Status | `PatientQueueStatus.tsx`| Live calling token, wait estimate | `WALLET` |
| **13**| Patient Wallet | `PatientWallet.tsx` | Sun/Moon medication schedule, aftercare | Home / Reset |
| **14**| Elderly Intake | `ElderlyIntake.tsx` | 22px font, 72px buttons, simplified flow | `SAFETY` |
| **15**| Child Intake | `ChildIntake.tsx` | Parent-guided IMNCI pediatric danger signs | `SAFETY` |

---

### Phase B: Staff Clinical Workspace (`src/components/staff/`)

| Workspace Tab | Component File | Clinical Responsibility | Execution Inputs & Triggers |
| :--- | :--- | :--- | :--- |
| **Auth Provider** | `AuthContext.tsx` | Supabase Auth JWT session, auto-refresh, role sync | `@supabase/supabase-js`, `staff_profiles` table, JWT claims |
| **Staff Auth Gate** | `StaffSignIn.tsx` | Role authentication & security barrier | Supabase Auth (`signInWithPassword`), PIN / Email; maps to `UserRole` |
| **Role Guard Barrier** | `ProtectedRoute.tsx` | DPDP Act privilege boundary enforcement | Checks active `UserRole` vs `allowedRoles[]`, renders access alerts |
| **Triage Queue** | `NurseQueueBoard.tsx` | Live emergency triage & queue management | Sorts by `QueueItem.score`; displays overdue badges |
| **Vitals Entry** | `NurseVitalsModal.tsx` | Rapid physiological vital sign logging | Inputs $\text{SpO}_2$, BP, HR, RR, Temp, Glucose $\implies$ **Recalculates Stage 2 Triage** |
| **Doctor Cockpit** | `DoctorCockpit.tsx` | 1-page clinical command center ($\le 15\text{s}$ review) | Flags red alerts, contradiction callouts, recent lab sparklines |
| **SOAP Studio** | `DoctorSoapWorkspace.tsx`| Traceable clinical note authoring & export | Provenance popover, DDI screening gate, FHIR R4 bundle generation |
| **Front Desk** | `FrontDeskKiosk.tsx` | Assisted registration & volunteer desk | Desk-issued token, manual patient lookup |
| **Hospital Admin** | `AdminDashboard.tsx` | Operational KPIs & disease cluster detection | Hourly footfall counts, waiting times, shift summaries |
| **IT & Compliance**| `ItComplianceWorkspace.tsx`| Audit governance & legal compliance | Evaluates SHA-256 hash chains; logs break-glass access |

---

## 3. Core Engine Call Chains

### 3.1 Triage Evaluation Execution Chain
```
[User Input Event] (Touch Answer in Safety / Complaint / Nurse Vitals)
         │
         ▼
`evaluateTriageRules(encounterData, vitalsData?)`
         │
         ├──► 1. Evaluate Stage 1 Red Flags (U1–U8 history rules)
         │       • RF_ACS_01 (Chest pain + diaphoresis/radiation)
         │       • RF_STROKE_01 (FAST symptoms)
         │       • RF_RESP_01 (Breathlessness)
         │       • RF_SEPSIS_01 (Fever + shock signs)
         │       • RF_OB_01 (Pregnancy bleeding)
         │
         ├──► 2. Evaluate Stage 2 Physiological Vitals (if vitals logged)
         │       • SpO2 < 92% ──────────────► Escalate to RED
         │       • SpO2 92–94% ─────────────► Escalate to ORANGE
         │       • SBP < 90 or SBP >= 180 ──► Escalate to RED/ORANGE
         │       • Resp Rate > 30 ──────────► Escalate to RED
         │
         └──► 3. Safety Guardrail Resolution:
                 • Software NEVER lowers urgency.
                 • final_tier = max_urgency(stage1_tier, stage2_tier, previous_tier).
                 • Returns `{ calculatedTier, firedRules[], explanation }`.
```

### 3.2 Fair Queue Scoring Execution Chain
```
`calculateQueueScore(patient, waitMinutes)`
         │
         ▼
1. Base score by tier:
   • RED:    100,000 (Always immediate)
   • ORANGE: 1,000
   • YELLOW: 500
   • GREEN:  100
         │
         ▼
2. Dynamic time aging:
   • cappedWait = min(waitMinutes, 240)
   • boost = boostRate[tier] * cappedWait
         │
         ▼
3. Vulnerability adjustment:
   • +35 points if age >= 75 OR age < 2 OR pregnant
         │
         ▼
4. Tier Ceiling Clamp:
   • Green score capped at 999.
   • Yellow score capped at 999.
   • Orange score capped at 9,999.
   *(Result: Green/Yellow can NEVER pass a new Orange)*
```

### 3.3 Cryptographic Audit Hash Chain
```
`appendAuditBlock(actor, role, action, resource, metadata)`
         │
         ▼
1. Fetch `prevHash` from the latest block in the chain (or Genesis hash if block #1).
2. Construct payload string:
   `rawPayload = "${prevHash}|${actor}|${role}|${action}|${resource}|${timestamp}"`
3. Compute SHA-256:
   `rowHash = sha256(rawPayload)`
4. Store block:
   `{ id, timestamp, actor, role, action, resource, prevHash, rowHash, isValid: true }`
5. Verification function `verifyAuditChain()` re-hashes all blocks sequentially:
   If any block's computed hash != stored rowHash, flags chain broken immediately.
```

---

## 4. Real-Time Cross-Client Synchronization Flow (`clinicalStore.ts`)

```
┌─────────────────────────────────┐                 ┌─────────────────────────────────┐
│     PATIENT MOBILE / KIOSK      │                 │      HOSPITAL STAFF PORTAL      │
│      (Route: / or /patient)     │                 │         (Route: /staff)         │
└────────────────┬────────────────┘                 └────────────────┬────────────────┘
                 │                                                   │
                 │ 1. Patient Submits Intake (Screen 10 Confirm)     │
                 │    clinicalStore.submitPatientIntake(...)         │
                 ├──────────────────────────────────────────────────►│
                 │    Event: 'PATIENT_INTAKE_SUBMITTED'              │ Nurse Queue prepends patient
                 │                                                   │ Displays tier badge instantly
                 │                                                   │
                 │                                                   │ 2. Nurse Enters Vitals (SpO2, BP)
                 │                                                   │    clinicalStore.saveNurseVitals(...)
                 │◄──────────────────────────────────────────────────┤
                 │    Event: 'VITALS_LOGGED'                         │ Recalculates Stage 2 tier
                 │    Patient wait time adjusts                      │ Updates Doctor Cockpit
                 │                                                   │
                 │                                                   │ 3. Doctor/Nurse Calls Token
                 │                                                   │    clinicalStore.callPatient(24, 'Room 3')
                 │◄──────────────────────────────────────────────────┤
                 │    Event: 'PATIENT_CALLED'                        │
                 │    Flashing screen: "Proceed to Room 3"           │
                 │    Chime / Speech announcement                    │
                 │                                                   │
                 │ 4. Patient Deteriorates at Kiosk                  │
                 │    clinicalStore.publishAlert(...)                │
                 ├──────────────────────────────────────────────────►│
                 │    Event: 'RED_FLAG_ALERT'                        │ Nurse Board flashes RED banner
                 │                                                   │ Emergency audio siren triggers
                 │                                                   │
                 │                                                   │ 5. Doctor Signs Note & Rx
                 │                                                   │    clinicalStore.signDoctorPrescription(...)
                 │◄──────────────────────────────────────────────────┤
                 │    Event: 'PRESCRIPTION_SIGNED'                   │ Consultation finalized
                 │    Patient Wallet unlocks medication schedule     │ ABDM FHIR bundle exported
                 │    Sun/Moon dosage cards populated                │
```


---

## 5. Responsive Patient Web Layout & Internationalization Lifecycle

```
[Browser / Android Webview]
       │
       ▼
App.tsx (Root Provider)
  ├── Global Theme: bg-[#F8F9FA] (Zero artificial outer canvas border)
  ├── Default Language: 'en' (English standard across all modules)
  └── main.flex-1.w-full (Edge-to-edge layout, no artificial padding on mobile)
       │
       ▼
PatientHomeCompanion.tsx
  ├── Container: w-full max-w-xl mx-auto min-h-screen (Edge-to-edge on phones, centered on desktop)
  ├── Top Navigation: Clean Brand & Language Switcher (EN | हिंदी | ଓଡ଼ିଆ)
  ├── Medication Engine:
  │     MEDICATION_CATALOG -> Dynamic translation based on currentLanguage
  │     takenMedicationMap -> Tracks adherence without mutating language strings
  ├── Health Stats Grid: Blood Pressure, Blood Sugar (GRBS), SpO2, Pulse
  ├── Sticky Bottom Nav: Home | Elevated '+' Hospital Gateway | Records
  └── Action Sheet Modal:
        ├── 'Regular OPD Visit / Check-In' -> transitions to Welcome/Consent flow
        └── 'Emergency Triage Check-In (RED)' -> immediate UniversalSafety screening
```

---

## 6. Production FastAPI Backend Service & Data Persistence Flow (`apps/api`)

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER (Patient Kiosk & Staff Web)                       │
│  • Patient Intake Form (Touch, Pain, Voice)   • Nurse Vitals Modal   • Doctor Cockpit │
└───────────────────────────┬──────────────────────────────────┬─────────────────────────┘
                            │ HTTPS (REST)                     │ WebSocket (/ws/clinical-events)
┌───────────────────────────▼──────────────────────────────────▼─────────────────────────┐
│                      FASTAPI PRODUCTION SERVICE (apps/api)                             │
│                                                                                        │
│ 1. [app/api/v1/auth.py]                                                                │
│    └── Verifies staff credentials -> Issues JWT Bearer Token (Role-based access)      │
│                                                                                        │
│ 2. [app/api/v1/intake.py] (POST /api/v1/intake/submit)                                 │
│    ├── Registers or updates Patient in database                                        │
│    ├── Executes [TriageScorer.evaluate_stage1_symptoms] (Zero AI Invariant)            │
│    ├── Allocates Next Sequential Token Number (e.g., GM-024)                           │
│    ├── Creates Encounter with initial status 'WAITING_NURSE'                           │
│    ├── Records atomic [ClinicalFact] rows (Complaint, Pain, Duration, Voice)           │
│    └── Appends to Cryptographic [AuditLog] with SHA-256 chain calculation              │
│                                                                                        │
│ 3. [app/api/v1/vitals.py] (POST /api/v1/vitals/{encounter_id})                         │
│    ├── Nurse inputs physiological vitals (SpO2, SBP/DBP, HR, RR, Temp, Glucose)        │
│    ├── Executes [TriageScorer.evaluate_stage2_vitals] -> Recalculates Acuity Tier      │
│    ├── Updates Encounter status to 'QUEUED_FOR_DOCTOR'                                 │
│    └── Broadcasts 'VITALS_RECORDED' & 'QUEUE_UPDATED' to all connected clients         │
│                                                                                        │
│ 4. [app/api/v1/queue.py] (GET /api/v1/queue)                                           │
│    ├── Fetches active encounters across department                                     │
│    └── Executes [QueueManager.sort_queue] (Acuity weight + elapsed waiting minutes)    │
│         └── Enforces Tier Ceilings (Green <= 999, Yellow <= 4,999, Orange <= 99,999)   │
│                                                                                        │
│ 5. [app/api/v1/doctor.py] (GET /cockpit/{id}, PUT /soap/{id}, POST /soap/{id}/sign)   │
│    ├── Serves 1-page pre-cached clinical summary                                       │
│    ├── Saves draft SOAP notes with provenance linking                                  │
│    └── [Sign Note]: Freezes immutable snapshot in [SoapVersion] & generates FHIR ID    │
│                                                                                        │
│ 6. [app/api/v1/audit.py] (GET /audit/verify-chain)                                     │
│    └── Cryptographically verifies hash continuity: row_hash = SHA256(prev_hash + row)│
└───────────────────────────┬────────────────────────────────────────────────────────────┘
                            │ Async SQLAlchemy 2.0 Engine (Connection Pooler)
┌───────────────────────────▼────────────────────────────────────────────────────────────┐
│                      DATA PERSISTENCE LAYER (PostgreSQL 16)                            │
│  • users / staff_profiles    • patients (MRN, Demographics)   • encounters             │
│  • clinical_facts            • vitals_logs                    • triage_evaluations     │
│  • alerts                    • soap_notes & soap_versions     • audit_logs & anchors   │
│  (Supports Supabase PostgreSQL, local Postgres, or offline aiosqlite dev fallback)    │
└────────────────────────────────────────────────────────────────────────────────────────┘
```
