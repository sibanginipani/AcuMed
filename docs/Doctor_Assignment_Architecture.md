# Kendrapara District Hospital: Doctor Assignment Architecture & Revamped Clinical Cockpits

## 1. Operational Realities & Hospital Chamber Topology

District Hospital Kendrapara (DHH Kendrapara, Odisha) handles between 700 and 1,100 outpatient visits every morning. The Outpatient Department opens at 8:00 AM. Patients from rural blocks across the district—Rajkanika, Pattamundai, Mahakalapada, and Aul—board shared auto-rickshaws or public buses before dawn to reach the hospital counter. By 8:30 AM, more than eighty patients stand outside the General Medicine corridor, clutching stamped paper slips. 

```
                                  +------------------------------------------+
                                  | Central Waiting Shed & Digital Kiosks    |
                                  | Token Generation (Token GM-001 - GM-999) |
                                  +------------------------------------------+
                                                       |
                                                       v
                                  +------------------------------------------+
                                  | Stage 1 Central Triage Queue             |
                                  | Status: WAITING_NURSE                    |
                                  +------------------------------------------+
                                                       |
                                                       v
                                  +------------------------------------------+
                                  | Nurse Triage Station (Counter 1 & 2)     |
                                  | Objective Vitals + MTS Protocol Checks   |
                                  +------------------------------------------+
                                                       |
                        +------------------------------+------------------------------+
                        |                                                             |
                        v                                                             v
             [RED or ORANGE Acuity]                                        [YELLOW or GREEN Acuity]
                        |                                                             |
                        v                                                             v
+-----------------------------------------------+             +-----------------------------------------------+
| Chamber 1: Emergency Resuscitation            |             | Dynamic Load Balancing & Specialty Check      |
| Attending: Duty Emergency Physician, MD       |             +-----------------------------------------------+
| Target: Immediate Resuscitation & Stabilization|                                     |
+-----------------------------------------------+                      +--------------+--------------+
                                                                       |                             |
                                                                       v                             v
                                                +-------------------------------+ +-------------------------------+
                                                | Chamber 2: Chronic Care       | | Chamber 3: General Medicine   |
                                                | Attending: Dr. A. K. Mishra   | | Attending: Dr. D. P. Jena     |
                                                | Focus: HTN, T2DM, Geriatric   | | Focus: Acute Infections, OPD  |
                                                +-------------------------------+ +-------------------------------+
```

The clinical team cannot afford chaotic paper-based routing. Without automated triaging, patients with acute chest pain, silent hypoxemia, or malignant hypertension sit for two hours in the heat alongside mild upper respiratory infections. AcuMed replaces this unstructured queue with a deterministic, two-stage triage routing system mapped to three dedicated consultation chambers:

### Chamber Specialization & Staffing Model

1. **Chamber 1 — Emergency Resuscitation & Acute Triage (`Chamber 1 (Emergency)`)**
   - **Lead Clinician:** Duty Emergency Physician, MD.
   - **Clinical Scope:** Resuscitation, acute coronary syndromes, severe respiratory distress, unstable vitals, altered mental status, and anaphylaxis.
   - **Infrastructure:** Direct oxygen manifold lines, 12-lead ECG cart, defibrillator, emergency crash cart, and immediate stretcher access.
   - **Queue Routing Rule:** Any patient flagged as **RED** (Immediate) or **ORANGE** (Very Urgent) by either kiosk red-flag algorithms or nurse physiological assessment auto-locks to this chamber. Routine patients cannot be routed here.

2. **Chamber 2 — Chronic Disease & Geriatric Care (`Chamber 2 (Dr. Mishra)`)**
   - **Lead Clinician:** Dr. A. K. Mishra, MD (Senior Specialist in Internal Medicine).
   - **Clinical Scope:** Long-term non-communicable diseases (NCDs), type-2 diabetes mellitus follow-ups, complicated hypertension, chronic kidney disease (CKD), polypharmacy reconciliation, and elderly patients requiring historical chart review.
   - **Infrastructure:** Dual-screen display for longitudinal EHR lab tracking, digitized OCR prescription viewer, and automated BSKY medicine replenishment verification.
   - **Queue Routing Rule:** Assigned to stable **YELLOW** and **GREEN** tier patients, prioritized for elderly individuals with chronic disease histories or when Chamber 3 reaches queue capacity.

3. **Chamber 3 — General Medicine Outpatient Consultation (`Chamber 3 (Dr. Jena)`)**
   - **Lead Clinician:** Dr. Debi Prasad Jena, MD (Attending Physician).
   - **Clinical Scope:** Acute undifferentiated febrile illnesses (malaria, dengue, enteric fever), respiratory infections, acute gastroenteritis, non-cardiac chest discomfort, and primary outpatient consultations.
   - **Infrastructure:** Integrated AcuMed Doctor Cockpit, real-time voice-to-text consultation microphone, stat lab dispatch interface, and digital prescription generator.
   - **Queue Routing Rule:** Primary destination for routine ambulatory **YELLOW** and **GREEN** encounters, dynamically balancing load with Chamber 2.

---

## 2. Dual-Layer Synchronization Architecture

A major challenge in Kendrapara District Hospital is unreliable local infrastructure. Internet connectivity across government networks (such as SWAN or BSNL fiber) drops unexpectedly during coastal thunderstorms, yet clinical consultations cannot stall. AcuMed uses a hybrid synchronization architecture combining a zero-latency local broadcast bus with resilient cloud persistence.

```
+---------------------------------------------------------------------------------------------------+
|                                          CLIENT BROWSER INSTANCES                                 |
|                                                                                                   |
|   +-----------------------+     +--------------------------+     +----------------------------+   |
|   | Patient Kiosk / App   |     | Nurse Queue Board        |     | Doctor Clinical Cockpit    |   |
|   | Token Generation      |     | Stage 2 Vitals Modal     |     | Summon & SOAP Studio       |   |
|   +-----------------------+     +--------------------------+     +----------------------------+   |
|               ^                              ^                                 ^                  |
|               |                              |                                 |                  |
|               +------------------------------+---------------------------------+                  |
|                                              |                                                    |
|                                              v                                                    |
|                       +---------------------------------------------+                             |
|                       |  Browser BroadcastChannel API               |                             |
|                       |  Channel: 'acumed_clinical_bus'             |                             |
|                       |  (Instant peer-to-peer cross-tab sync)      |                             |
|                       +---------------------------------------------+                             |
|                                              |                                                    |
|                                              v                                                    |
|                       +---------------------------------------------+                             |
|                       |  HTML5 LocalStorage Engine                  |                             |
|                       |  Key: 'acumed_live_queue_v1'                |                             |
|                       |  (Survives reloads & offline kiosk cycles)  |                             |
|                       +---------------------------------------------+                             |
+----------------------------------------------+----------------------------------------------------+
                                               |
                          Dual Network Handoff | (WebSocket + REST APIs)
                                               v
+---------------------------------------------------------------------------------------------------+
|                                       BACKEND & CLOUD SERVICES                                    |
|                                                                                                   |
|   +---------------------------------------------+     +---------------------------------------+   |
|   | FastAPI Backend Service (Uvicorn / Python)  |     | Supabase Cloud PostgreSQL 16          |   |
|   | Endpoints:                                  |     | Tables:                               |   |
|   | - /api/v1/clinical/intake                   |     | - public.encounters (Row Level Sec)   |   |
|   | - /api/v1/clinical/vitals                   |     | - public.audit_logs (DPDP Ledger)     |   |
|   | - /api/v1/clinical/call-patient             |     | Realtime:                             |   |
|   | Live WebSocket: /ws/clinical-stream         |     | - channel('public:encounters')        |   |
|   +---------------------------------------------+     +---------------------------------------+   |
+---------------------------------------------------------------------------------------------------+
```

### Local Peer-to-Peer Bus (`acumed_clinical_bus`)
- Implemented in `src/services/clinicalStore.ts` via the browser's native `BroadcastChannel` API.
- Enables zero-latency state synchronization across all hospital computers connected within the OPD intranet or across multiple tabs on shared workstations.
- When a nurse saves vitals or a doctor clicks "Call Next Patient", the event propagates in less than four milliseconds without waiting for server round-trips.
- An event listener bound to `window.addEventListener('storage', ...)` serves as an automatic fallback for legacy browsers or strict isolation sandboxes.

### Cloud Persistence & Realtime PostgreSQL Channel
- Configured in `src/lib/supabase.ts` against Supabase PostgreSQL.
- Database changes trigger `postgres_changes` events on the `public:encounters` table, automatically updating connected remote terminals throughout the hospital.
- Every state shift produces an immutable audit record in `public.audit_logs` detailing the clinician's name, role, timestamp, token number, and action, satisfying India's Digital Personal Data Protection (DPDP) Act requirements.
- Parallel REST pipelines (`apiSubmitIntake`, `apiLogVitals`, `apiCallPatient`) send data asynchronously to the FastAPI backend, updating queuing metrics without blocking the frontend UI.

---

## 3. The 3-Step Clinical Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Patient as Rural Patient / Attendant
    participant Kiosk as Self-Service OPD Kiosk
    participant Bus as Clinical Event Bus
    actor Nurse as Triage Nurse (Counter 1)
    participant NBoard as Nurse Queue Board
    actor Doctor as Attending Doctor (Chamber 3)
    participant DCockpit as Doctor Cockpit Desk

    Note over Patient,Kiosk: STEP 1: Registration & Token Issuance
    Patient->>Kiosk: Select language (Odia) & speak complaint ("chhati batti")
    Kiosk->>Kiosk: Manchester Triage Stage 1 rule check
    Kiosk->>Bus: submitPatientIntake() -> Event: PATIENT_INTAKE_SUBMITTED
    Kiosk-->>Patient: Dispense Token GM-024 (Queued in WAITING_NURSE)

    Note over Nurse,NBoard: STEP 2: Nurse Physiological Triage
    Bus-->>NBoard: Queue updated with Token #24
    Nurse->>NBoard: Clicks Token #24 -> Opens NurseVitalsModal
    Nurse->>NBoard: Inputs SpO2 (91%), BP (154/96), Pulse (104 bpm)
    NBoard->>NBoard: Re-evaluates MTS rules (SpO2 91% -> Tier ORANGE)
    NBoard->>NBoard: Auto-suggests Chamber 1 Emergency (Acuity lock)
    Nurse->>NBoard: Selects Chamber & Clicks "Save Vitals & Dispatch"
    NBoard->>Bus: saveNurseVitals() -> Event: VITALS_LOGGED (status: QUEUED_FOR_DOCTOR)

    Note over Doctor,DCockpit: STEP 3: Doctor Summoning & Consultation
    Bus-->>DCockpit: Patient appears in Chamber Queue
    Doctor->>DCockpit: Clicks "Call Next Patient 🔔"
    DCockpit->>Bus: callPatient(24, "Chamber 3 (Dr. Jena)")
    Bus-->>Patient: Audio chime: "Token 24, proceed to Chamber 3"
    DCockpit->>DCockpit: Status changes to IN_CONSULTATION
    Doctor->>DCockpit: Reviews BSKY pass, vitals & OCR medicines
    Doctor->>DCockpit: Orders Stat ECG & launches SOAP Studio
    Doctor->>DCockpit: Clicks "Complete & Call Next →"
    DCockpit->>Bus: completeConsultation(24) -> Event: QUEUE_UPDATED (status: COMPLETED)
```

### Step 1: Patient Kiosk Check-In & Token Issuance
1. **Self-Service Multilingual Registration:**
   The patient or their attendant approaches the self-service touch kiosk in the main hospital waiting hall. The interface supports Odia, Hindi, and English. For patients who cannot read, large microphone touch targets enable natural speech input. A patient reporting chest pain in colloquial Odia (*"Mo chhati re dui dina hela prabala batti heuchi"*) is analyzed by local phonetic and intent-matching models.
2. **Deterministic Stage 1 Triage Check:**
   The client executes Manchester Triage System (MTS) presentation rules directly on the device. Algorithms inspect both selected complaints and spoken transcripts for cardinal red flags:
   - Crushing retrosternal chest pain with diaphoresis or radiation.
   - Severe breathlessness at rest or audible stridor.
   - Sudden unilateral weakness or slurred speech.
   - Acute massive hemorrhage or unresponsive collapse.
3. **Token Allocation & Initial Pool:**
   If a red flag fires, the patient is flagged as `RED` immediately, triggering a prominent `RED_FLAG_ALERT` across all nurse consoles. Non-emergency cases receive an initial tier based on pain severity (`ORANGE` if pain ≥ 8/10, otherwise `YELLOW` or `GREEN`). The system generates a formatted token (e.g., `GM-024`), registers the encounter with status `WAITING_NURSE`, and places the patient in the central triage queue.

### Step 2: Nurse Triage & Acuity Routing (`NurseVitalsModal`)
The patient steps from the waiting lounge to Nurse Triage Counter 1. Nurse Sunita Rout opens the patient's card, displaying the `NurseVitalsModal` component (`src/components/staff/NurseVitalsModal.tsx`).

```
+---------------------------------------------------------------------------------------------------+
|  Nurse Triage & Vitals Check  --  Token #24 (Anil Pradhan, 58y, M)                               |
+---------------------------------------------------------------------------------------------------+
|  Intake Acuity: [ ORANGE * Very Urgent ]      Trigger: Chest Pain Protocol (Pain 8/10)            |
+---------------------------------------------------------------------------------------------------+
|  1. OBJECTIVE PHYSIOLOGICAL READINGS                                                              |
|                                                                                                   |
|  SpO2 (% Oxygen)       Pulse / HR (bpm)      Resp. Rate (cpm)    Systolic BP (mmHg)  Diastolic BP |
|  [ 91 ] [Hypoxic]      [ 104 ]               [ 24 ]              [ 154 ] [Elevated]  [ 96 ]       |
+---------------------------------------------------------------------------------------------------+
|  2. ASSIGN DOCTOR CONSULTATION CHAMBER                                                            |
|                                                                                                   |
|  +--------------------------------+  +-------------------------------+  +-----------------------+ |
|  | [*] Chamber 1 (Emergency)      |  | [ ] Chamber 2 (Dr. Mishra)    |  | [ ] Chamber 3         | |
|  | Duty Emergency MD              |  | Chronic & Geriatric Care      |  | Dr. D. P. Jena        | |
|  | Auto-Locked: RED / ORANGE      |  | Stable Follow-ups             |  | General Medicine OPD  | |
|  +--------------------------------+  +-------------------------------+  +-----------------------+ |
+---------------------------------------------------------------------------------------------------+
|  [ Save Vitals & Dispatch to Chamber 1 (Emergency) ]                                              |
+---------------------------------------------------------------------------------------------------+
```

1. **Objective Physiological Capture:**
   The nurse records six vital signs:
   - Peripheral Oxygen Saturation ($\text{SpO}_2$) via pulse oximeter.
   - Heart Rate (bpm).
   - Respiratory Rate (breaths/minute).
   - Non-Invasive Blood Pressure (Systolic and Diastolic mmHg).
   - Body Temperature (°C) via infrared temporal thermometer.
   - Random Blood Glucose (mg/dL) via fingerstick glucometer.

2. **Automated MTS Rule Re-evaluation:**
   As numbers are entered, the modal runs live validation:
   - $\text{SpO}_2 < 90\% \implies \text{Acuity locked to } \mathbf{RED}$ (Immediate life threat).
   - $90\% \le \text{SpO}_2 \le 93\% \implies \text{Acuity elevated to } \mathbf{ORANGE}$ (Very urgent).
   - $\text{Systolic BP} \ge 180\text{ mmHg} \implies \text{Acuity elevated to } \mathbf{ORANGE}$ (Hypertensive urgency).
   - **Monotonic Safety Principle:** The system enforces an architectural constraint: *an automated algorithm cannot reduce a triage tier below its intake value without explicit nurse clinical override*. If a patient entered as `ORANGE` from chest pain, normal vitals will not demote them to `GREEN`.

3. **Routing Decision Matrix & Load Balancing:**
   The assignment engine evaluates the target room:
   - **Emergency Lock (RED / ORANGE):** If the calculated tier is `RED` or `ORANGE`, the modal locks selection to **Chamber 1 (Emergency)**. The option displays a distinct crimson badge indicating priority routing.
   - **Load Balanced Distribution (YELLOW / GREEN):** For non-critical patients, the engine inspects active queue sizes in `clinicalStore.getQueue()`:
     $$\text{Target} = \begin{cases} \text{Chamber 2 (Dr. Mishra)}, & \text{if } N(\text{Chamber 2}) < N(\text{Chamber 3}) \\ \text{Chamber 3 (Dr. Jena)}, & \text{otherwise} \end{cases}$$
   - **Clinician Override:** The nurse can manually redirect the patient to any chamber with a single click if specific clinical criteria apply (such as sending a diabetic nephropathy patient directly to Dr. Mishra).
4. **Dispatch:**
   Clicking **"Save Vitals & Dispatch"** updates the encounter status to `QUEUED_FOR_DOCTOR`, saves vitals to local and remote databases, logs the nurse's digital signature, and alerts the doctor's cockpit.

### Step 3: Doctor Cockpit Summoning, Active Consultation & Disposition
Inside Chamber 3, Dr. Debi Prasad Jena manages the consultation desk via the AcuMed Doctor Cockpit (`src/components/staff/DoctorCockpit.tsx`).

1. **Chamber Queue Visibility:**
   The left-hand navigator displays patients assigned specifically to Chamber 3, arranged strictly by Manchester Triage priority score and arrival timestamp. A chamber selector dropdown allows Dr. Jena to view other chambers if providing cross-coverage during lunch hours or emergency surges.
2. **Audio Chime & Patient Summoning:**
   When ready for the next patient, the doctor clicks **"Call Next Patient 🔔"**. The system executes three linked actions:
   - Updates the encounter status to `IN_CONSULTATION` and sets `calledAt` to the current timestamp.
   - Transmits a `PATIENT_CALLED` event across the clinical bus, updating the public OPD display boards and the patient's smartphone status screen.
   - Triggers the browser Speech Synthesis API, broadcasting a bilingual audio announcement over the waiting lounge speakers:
     > *"Token number 24, Anil Pradhan, please proceed to Chamber 3, Dr. Jena."*
3. **Comprehensive Patient Review:**
   The active chart loads the patient's clinical summary:
   - **BSKY Cashless Verification:** Displays the green shield badge verifying active enrollment in the Biju Swasthya Kalyan Yojana, confirming an available balance of ₹5,00,000 for cashless diagnostics and surgical procedures.
   - **Vernacular Audio Provenance:** Provides the original Odia voice transcript (*"chhati batti"*) alongside standardized clinical English translations, preserving original nuances.
   - **Nurse Vitals Quad-Card:** Displays color-coded gauges for $\text{SpO}_2$, blood pressure, pulse, and temperature. Low oxygen ($<93\%$) or severe hypertension highlights automatically in high-contrast red.
   - **Digitized Medication History (Gemini OCR):** Lists medications extracted from past prescriptions (e.g., *Tab Metformin 500mg BD*, *Tab Telmisartan 40mg OD*) along with highlighted lab abnormalities (e.g., *Serum Creatinine: 1.5 mg/dL*).
4. **Clinical Action Suite:**
   The bottom control bar provides rapid actions:
   - **Order Stat ECG ⚡:** Dispatches an immediate 12-lead ECG request to Nurse Counter 1, triggering an amber visual indicator on the nurse console.
   - **Transfer to Chamber 1 (Emergency):** If the patient shows signs of acute decompensation during examination, a single click transfers the record to the emergency team and fires an audio alarm.
   - **Launch SOAP Studio 📝:** Opens the clinical documentation workspace, allowing the physician to review AI-generated subjective notes, add exam findings, prescribe medicines, and sign digital prescriptions.
   - **Complete & Call Next →:** Concludes the encounter, archives the record as `COMPLETED`, signs the audit log, and loads the next patient in the queue.

---

## 4. Revamped Nurse Queue Board Component Architecture

The Nurse Queue Board (`src/components/staff/NurseQueueBoard.tsx`) serves as the central command console for OPD flow management.

```
+---------------------------------------------------------------------------------------------------+
| Nurse Triage Station & OPD Dispatch                [● Clinical Bus Active]     [ Refresh Queue ]  |
| Kendrapara District Hospital -- Central OPD Waiting Shed & Triage Desk                            |
+---------------------------------------------------------------------------------------------------+
| [!] CRITICAL INCOMING EMERGENCY * TOKEN #18 -- Anil Pradhan (Acute Chest Pain)  [Direct to Ch.1 ↗]|
+---------------------------------------------------------------------------------------------------+
| TOTAL IN QUEUE       ACUTE EMERGENCIES        PENDING VITALS           CHAMBER LOAD               |
| [  32  ]             [   2   ]                [   5   ]                Ch.1: [ 2 ]                |
| General Medicine     Direct to Chamber 1      Stage 2 Screening        Ch.2: [ 14 ]  Ch.3: [ 16 ] |
+---------------------------------------------------------------------------------------------------+
| [ All Patients (32) ] [ Chamber 1 * Emergency (2) ] [ Chamber 2 (14) ] [ Chamber 3 (16) ] [Needs]|
+---------------------------------------------------------------------------------------------------+
| Token | Patient Name       | Urgency Badge   | Concern        | Vitals Status | Chamber   | Action|
|-------+--------------------+-----------------+----------------+---------------+-----------+-------|
| #024  | Anil Pradhan (58M) | [ORANGE * Urgent]| Severe chest.. | SpO2: 91%     |[Chamber 1]| [Dbg] |
| #025  | Basanti Dash (49F) | [YELLOW * Prio] | High fever 4d  | [Record Vitals]|[Chamber 3]| [Call]|
| #026  | Kulamani Pal (64M) | [GREEN * Std]   | T2DM refill    | BP: 130/84    |[Chamber 2]| [Call]|
+---------------------------------------------------------------------------------------------------+
```

### Executive Metric Cards
The top metrics section gives the charge nurse an instant summary of departmental flow:
- **Total In Queue:** Shows the total count of active, uncompleted encounters across all chambers.
- **Acute Emergencies:** Highlights the count of active `RED` and `ORANGE` patients. When greater than zero, the card shifts from neutral slate to a bold red background with a pulsing alert icon.
- **Pending Vitals:** Tracks patients who have completed registration but lack objective physiological screening.
- **Chamber Load:** Displays real-time patient counts for Chamber 1, Chamber 2, and Chamber 3, allowing nurses to identify room congestion at a glance.

### Multi-Chamber Filtering Tabs
A tab navigation bar allows the triage team to isolate specific patient queues:
- **All Patients:** Shows the complete outpatient roster sorted by urgency score.
- **Chamber 1 • Emergency:** Displays only resuscitation cases and acute emergency referrals.
- **Chamber 2 • Dr. Mishra:** Filters to chronic disease patients queued for Room 2.
- **Chamber 3 • Dr. Jena:** Displays ambulatory consultations queued for Room 3.
- **Needs Vitals:** Isolates unscreened patients requiring physiological assessment.

### Main Dispatch Table & Accessibility
The dispatch table displays essential patient details:
- **Token Identifier:** Shows the assigned token number (e.g., `#24`). A green status indicator appears when a patient is actively in consultation with a doctor.
- **Accessible Urgency Badges:** Urgency indicators combine high-contrast colors with distinct iconography for color-blind accessibility:
  - `RED`: Hexagon stop sign (`AlertOctagon`) with high-contrast crimson styling.
  - `ORANGE`: Flashing siren (`Siren`) with vivid amber styling.
  - `YELLOW`: Clock dial (`Clock`) with warm golden styling.
  - `GREEN`: Check circle (`CheckCircle2`) with forest-emerald styling.
- **Inline Vitals & Direct Trigger:** Completed vitals show live oxygen saturation and blood pressure values. If vitals are missing, a prominent **"+ Record Vitals"** button opens the assessment modal immediately.
- **Inline Chamber Reassignment:** An interactive dropdown allows the nurse to move a patient to another chamber queue with one click. Selection updates local and remote stores instantly.
- **Wait Time Alert:** Highlights overdue patients in bold red when waiting times exceed clinical thresholds (15 minutes for Orange, 60 minutes for Yellow, 120 minutes for Green).
- **Public Address Audio Chime:** A dedicated speaker button (`Volume2`) broadcasts an audio chime and calls the patient to their assigned chamber.

### Emergency Alert Banner
When an incoming patient triggers critical red-flag rules at a kiosk, a full-width emergency alert banner appears at the top of the nurse board. The banner pulses, emits a synthesized voice announcement, and provides a direct button to route the patient to Chamber 1 immediately.

---

## 5. Revamped Doctor Cockpit Component Architecture

The Doctor Cockpit (`src/components/staff/DoctorCockpit.tsx`) provides an ergonomic workspace designed to reduce cognitive load during high-volume OPD shifts.

```
+---------------------------------------------------------------------------------------------------+
| [ Chamber 3 (Dr. Jena) ]  Attending: Dr. Debi Prasad Jena, MD          [ Chamber: Chamber 3 v ]   |
| Doctor Clinical Cockpit & Consultation Desk                            [ Call Next Patient 🔔 ]   |
+---------------------------------------------------------------------------------------------------+
| CHAMBER QUEUE (4 Cols)          | ACTIVE PATIENT CHART (8 Cols)                                   |
|---------------------------------+-----------------------------------------------------------------|
| #024  Anil Pradhan    [ORANGE]  | [AP] Anil Pradhan, 58y M            [BSKY Cashless Verified]    |
|       Severe chest pain (2d)    |      Token #024 (GM-024) -- Room 3  Package Balance: Rs 5,00,000 |
|       Wait: 18m -- In Chamber   +-----------------------------------------------------------------|
|                                 | CLINICAL CONTEXT CARDS                                          |
| #025  Basanti Dash    [YELLOW]  | [Presenting Complaint]   [Nurse Vitals]    [Stored OCR Meds]    |
|       High fever 4 days         | "chhati batti" (Odia)    SpO2: 91% (Low)   Tab Metformin 500mg  |
|       Wait: 12m -- Waiting      | Retrosternal burning     BP: 154/96        Tab Telmisartan 40mg |
|                                 | Pain Score: 8/10         Pulse: 104 bpm    Creatinine: 1.5 mg/dL|
| #028  Ranjan Behera   [GREEN]   +-----------------------------------------------------------------|
|       Cough & cold              | CONSULTATION QUICK CONTROLS                                     |
|       Wait: 8m -- Waiting       | [Call In / Re-announce]  [Order Stat ECG ⚡]                     |
|                                 | [Transfer to Chamber 1]  [Launch SOAP Studio 📝] [Complete & Next]|
+---------------------------------+-----------------------------------------------------------------+
```

### Layout Ergonomics (4-Column Queue + 8-Column Clinical Chart)
The workspace splits into a two-column desktop layout that preserves queue awareness while focusing on clinical documentation:

#### 1. Chamber Queue Navigator (Left, 4 Columns)
- Shows only patients assigned to the active chamber.
- Cards display token numbers, patient names, urgency badges, presenting complaints, and elapsed wait times.
- The active patient is highlighted with an emerald border and ring indicator.
- Clicking any card loads that patient's chart instantly without a full page refresh.

#### 2. Active Patient Clinical Chart (Right, 8 Columns)
The chart workspace presents four key clinical sections:
- **Demographic Banner & BSKY Coverage:**
  Displays the patient's name, age, gender, token code, and BSKY card verification status. A green shield badge confirms active state health insurance, assuring the physician that follow-up labs, diagnostics, and medicines will be covered without out-of-pocket costs for the patient.
- **Card 1: Presenting Concern & Vernacular Provenance:**
  Shows the patient's primary complaint alongside the original Odia speech transcription (*"Mo chhati re dui dina hela prabala batti heuchi"*). This guarantees clinical fidelity by preserving the patient's exact words rather than relying solely on summarized translations.
- **Card 2: Physiological Vitals Grid:**
  Presents four clean metric tiles for $\text{SpO}_2$, Pulse, Blood Pressure, and Temperature. Abnormally low oxygen saturation ($<93\%$) or severe hypertension ($\ge 150\text{ mmHg}$) highlights automatically in alert colors, with attribution noting the screening nurse's name and station timestamp.
- **Card 3: Stored Medications & Lab Alerts (Gemini OCR):**
  Displays historical medications extracted from scanned prescriptions via Gemini Vision OCR, alongside automated alerts for high-risk lab values (such as an elevated serum creatinine of $1.5\text{ mg/dL}$).
- **Consultation Quick Controls:**
  A prominent action bar at the bottom of the chart provides essential clinical functions:
  1. **Call In / Re-announce:** Triggers the bilingual synthesized voice announcement for the active patient.
  2. **Order Stat ECG ⚡:** Requests an immediate ECG from the nurse station, updating the button state to a verified amber status tag.
  3. **Transfer to Chamber 1 (Emergency):** Escalates care to the resuscitation room with a single click, publishing a critical alert across the clinical bus.
  4. **Launch SOAP Studio 📝:** Opens the clinical editor pre-populated with patient vitals, subjective notes, and AI-assisted clinical suggestions.
  5. **Complete & Call Next →:** Archives the visit as completed, signs the DPDP audit trail, and loads the next patient in line.

---

## 6. TypeScript Interfaces & Database Schemas

### TypeScript Data Structures (`src/types/index.ts`)

```typescript
export type TriageTier = 'RED' | 'ORANGE' | 'YELLOW' | 'GREEN';

export type EncounterStatus = 
  | 'WAITING_NURSE' 
  | 'QUEUED_FOR_DOCTOR' 
  | 'IN_CONSULTATION' 
  | 'COMPLETED' 
  | 'TRANSFERRED';

export interface VitalsData {
  spo2: number;
  heartRate: number;
  respirationRate: number;
  systolicBp: number;
  diastolicBp: number;
  temperatureCelsius: number;
  bloodGlucoseMgDl?: number;
  recordedAt: string;
  recordedBy: string;
}

export interface QueueItem {
  tokenNumber: number;
  patientId: string;
  name: string;
  age: number;
  sex: 'MALE' | 'FEMALE' | 'OTHER';
  arrivedTime: string;
  waitMinutes: number;
  tier: TriageTier;
  ruleId: string;
  ruleDescription: string;
  chiefComplaint: string;
  vitalsLogged: boolean;
  vitals?: VitalsData;
  score: number;
  isOverdue: boolean;
  assignedChamber?: string;
  assignedDoctorName?: string;
  status?: EncounterStatus;
  calledAt?: string;
}

export type ClinicalEventType = 
  | 'PATIENT_INTAKE_SUBMITTED'
  | 'RED_FLAG_ALERT'
  | 'VITALS_LOGGED'
  | 'PATIENT_CALLED'
  | 'PRESCRIPTION_SIGNED'
  | 'QUEUE_UPDATED';

export interface ClinicalEvent {
  type: ClinicalEventType;
  payload: any;
  timestamp: string;
}
```

### Supabase PostgreSQL Schema Definitions

```sql
-- Main Clinical Encounters Table
CREATE TABLE public.encounters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    token_number INTEGER NOT NULL,
    patient_id VARCHAR(64) NOT NULL,
    name VARCHAR(255) NOT NULL,
    age INTEGER NOT NULL,
    sex VARCHAR(16) NOT NULL,
    phone VARCHAR(20),
    chief_complaint TEXT NOT NULL,
    pain_score INTEGER DEFAULT 0,
    tier VARCHAR(16) NOT NULL CHECK (tier IN ('RED', 'ORANGE', 'YELLOW', 'GREEN')),
    status VARCHAR(32) NOT NULL DEFAULT 'WAITING_NURSE' 
        CHECK (status IN ('WAITING_NURSE', 'QUEUED_FOR_DOCTOR', 'IN_CONSULTATION', 'COMPLETED', 'TRANSFERRED')),
    assigned_chamber VARCHAR(64),
    assigned_doctor_name VARCHAR(128),
    vitals_logged BOOLEAN DEFAULT FALSE,
    vitals JSONB,
    rule_id VARCHAR(64),
    rule_description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    called_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ
);

-- DPDP-Compliant Clinical Audit Trail
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_name VARCHAR(128) NOT NULL,
    actor_role VARCHAR(32) NOT NULL CHECK (actor_role IN ('PATIENT', 'NURSE', 'DOCTOR', 'ADMIN', 'SYSTEM')),
    action_type VARCHAR(64) NOT NULL,
    details TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Realtime Publication for Encounters
ALTER PUBLICATION supabase_realtime ADD TABLE public.encounters;
```

---

## 7. Practical Edge Cases & Clinical Fail-safes

Operating an emergency-capable outpatient system in a high-volume district hospital introduces edge cases that pure software abstractions often overlook:

### 1. The Monotonic Tier Safeguard
A patient registered as `ORANGE` at a kiosk due to acute chest pain might present with normal blood pressure ($120/80\text{ mmHg}$) and normal oxygen saturation ($98\%$) at the nurse station. A naive rule engine might calculate a `GREEN` score based solely on those vitals. AcuMed prevents this through a monotonic tier safeguard: the calculated tier is defined as $\max(\text{IntakeTier}, \text{VitalsTier})$. A patient's priority cannot be lowered without deliberate, authenticated clinical override by a licensed nurse or physician.

### 2. Network Isolation & The Resilient Queue Buffer
If the hospital's local area network loses its connection to the outside internet, cloud database updates will pause. The frontend continues running locally using the browser's `localStorage` and `BroadcastChannel` APIs. When internet connectivity is restored, the client automatically synchronizes pending events with Supabase via idempotency keys, avoiding duplicated tokens or missed audit records.

### 3. Speech Synthesis Audio Queuing & Debouncing
When several clinicians click "Call Next Patient" across different rooms at the same time, simultaneous synthesized voices could produce garbled audio in the waiting area. AcuMed addresses this by routing announcements through a centralized SpeechSynthesis queue, applying a 1,200 millisecond debounce interval between calls. If an emergency red-flag alert occurs, routine calling announcements are interrupted to broadcast the emergency notice immediately.

### 4. Concurrent Assessment Conflict Resolution
If a doctor opens a patient record in Chamber 3 while a nurse is entering vitals at Counter 1, the doctor's screen receives the `VITALS_LOGGED` broadcast event and updates the vitals quad-card instantly without requiring a page refresh or overwriting clinical notes in progress.

---

## 8. Verification & Operational Deployment Checklist

- [x] **Nurse Queue Board (`src/components/staff/NurseQueueBoard.tsx`):** Confirmed real-time KPI metric calculation, live incoming emergency banner, chamber filtering tabs, and inline chamber dropdown reassignment.
- [x] **Nurse Vitals Modal (`src/components/staff/NurseVitalsModal.tsx`):** Confirmed dynamic Manchester Triage evaluation, hypoxemia and hypertension alerts, emergency chamber auto-locking, and load-balanced routing suggestions.
- [x] **Doctor Clinical Cockpit (`src/components/staff/DoctorCockpit.tsx`):** Confirmed chamber queue filtering, bilingual audio announcements, BSKY card pass display, nurse vitals grid, and quick consultation actions.
- [x] **Clinical Event Bus (`src/services/clinicalStore.ts`):** Confirmed multi-tab `BroadcastChannel` communication, Supabase database persistence, DPDP audit logging, and offline local-storage fallback.
- [x] **Accessibility & Visual Ergonomics:** Confirmed color-blind accessible badges pairing high-contrast colors with distinct Lucide icons (`AlertOctagon`, `Siren`, `Clock`, `CheckCircle2`).
