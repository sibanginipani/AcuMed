# 🏥 AcuMed — Complete Project Features & UI Design Showcase

> **Clinical Decision Support, Multimodal Patient Triage & Lifelong Health Companion**  
> *Developed for District Hospitals, Community Health Centres & Primary Care under ABDM & DPDP Act 2023 standards.*

---

## 📌 Executive Summary

**AcuMed** is a unified, dual-sided digital health platform bridging the gap between patients and hospital care teams:
1. **Patient Web Application & Kiosk Gateway (`/`)**: A responsive mobile-first digital health companion providing daily medication adherence, vitals tracking (Blood Pressure, Blood Glucose, SpO₂, Pulse), and an immediate elevated gateway to hospital OPD registration and emergency triage.
2. **Hospital Staff Clinical Portal (`/staff`)**: A secure, role-based desktop workspace for OPD Physicians, Triage Nurses, Hospital Administrators, and Compliance Officers, featuring two-stage clinical triage, automated SOAP note generation, CDSS drug-interaction screening, and an immutable cryptographic audit trail.

---

## 📐 System Architecture & Real-Time Synchronization

```mermaid
flowchart TD
    subgraph PatientApp["📱 Patient Web App & Kiosk (Mobile / Responsive)"]
        A[Daily Health Companion] --> B{Action Gateway}
        B -->|Everyday Use| C[Medication Adherence & Stats]
        B -->|'+' Tap: Hospital Visit| D[Action Sheet Modal]
        D -->|Regular OPD| E[15-Step Multimodal Intake]
        D -->|Emergency Triage| F[Emergency Red-Flag Handoff]
    end

    subgraph ClinicalSync["⚡ Shared Clinical Store (clinicalStore.ts)"]
        CS[(BroadcastChannel / Cross-Tab Bus)]
    end

    subgraph StaffPortal["🖥️ Hospital Staff Portal (/staff)"]
        G[Role-Aware Sign-In] --> H[Triage Nurse Queue]
        G --> I[Doctor Clinical Cockpit]
        G --> J[Admin Operations Dashboard]
        G --> K[IT & Cryptographic Compliance]
        H --> L[Stage-2 Vitals Entry & Overrides]
        I --> M[SOAP Notes & CDSS Prescription Signer]
    end

    E -->|PATIENT_INTAKE_SUBMITTED| CS
    F -->|RED_FLAG_ALERT| CS
    CS -->|Real-time prepend| H
    CS -->|Real-time prepend| I
    L -->|VITALS_LOGGED| CS
    CS -->|Update Priority & Wait Time| E
    I -->|PATIENT_CALLED| CS
    CS -->|Audio/Visual Alert: Proceed to Room| E
```

---

## 🌟 Module 1: Patient Daily Health Companion

The primary everyday home screen for patients on their personal smartphones. It turns AcuMed from a one-off episodic hospital intake kiosk into an indispensable lifelong healthcare partner.

### ✨ Key Features Implemented:
* **Daily Medication Adherence Schedule**: Segmented Morning, Afternoon, and Night cards showing prescribed dosages, intake instructions, and interactive check-off toggles with tactile completion feedback.
* **Adherence Streak Counter**: Gamified streak tracker (e.g. `🔥 6-day adherence streak`) encouraging chronic disease medication compliance.
* **Personal Health Stats Grid**: Real-time display of Blood Pressure (Systolic/Diastolic), Blood Sugar (GRBS), Blood Oxygen (SpO₂), and Pulse rate with dynamic clinical status badges (`Normal`, `Elevated`, `Under Control`).
* **+ Log Reading Modal**: Allows patients to log or update their daily BP and blood glucose readings directly.
* **Text-to-Speech Health Summary**: Built-in voice synthesizer reading out today's routine and stats for low-literacy or visually impaired patients.
* **Dynamic Internationalization**: Instant multi-language switching between English (`EN`), Odia (`ଓଡ଼ିଆ`), and Hindi (`हिंदी`). Default is pure English.

### 🖼️ UI Design Screenshot:
![01 Patient Health Companion](./docs/screenshots/01_patient_health_companion.png)

---

## 🚨 Module 2: Elevated Hospital Check-In Gateway

Located at the center of the bottom navigation bar, the prominent elevated `+` button serves as the immediate bridge between home care and hospital admission.

### ✨ Key Features Implemented:
* **Two-Option Action Sheet**:
  1. **Regular OPD Visit / Check-In**: Launches standard patient intake for regular consultations, health check-ups, and non-acute symptoms.
  2. **Emergency Triage Check-In (RED)**: Immediately bypasses standard forms to trigger universal red-flag emergency screening for acute chest pain, severe breathlessness, trauma, or massive bleeding.
* **Instant Cancellation / Dismissal**: Safely returns the patient to their home companion if tapped accidentally.

### 🖼️ UI Design Screenshot:
![02 Hospital Visit Modal](./docs/screenshots/02_hospital_visit_modal.png)

---

## 📋 Module 3: Multimodal Patient Intake (Figma Screens 1 to 15)

When a patient begins hospital check-in, they progress through a rapid, low-friction, multi-lingual intake flow designed to be completed in under 2 minutes.

---

### Screen 1: Welcome & Language Selection
* **Features**: Tactile language switcher (Odia, Hindi, English) with voice prompt audio chimes, welcoming patients to District Hospital Kendrapara.
* **Design**: High-contrast typography, warm healthcare teal color palette, hospital header branding.

![03 Welcome & Language](./docs/screenshots/03_welcome_language.png)

---

### Screen 2: Privacy Notice & DPDP Act 2023 Consent
* **Features**: Plain-language, transparent disclosure of data processing under India's Digital Personal Data Protection (DPDP) Act 2023. Explicit toggle for ABHA health ID linking and anonymized research use.
* **Design**: Reassuring shield iconography, clear 'Agree & Continue' vs 'Assisted Front Desk' buttons.

![04 Privacy & Consent](./docs/screenshots/04_privacy_consent.png)

---

### Screen 3: Visit & Proxy Selection
* **Features**: Determines who is checking in: Self, Elderly Parent/Relative, or Child. Automatically activates large-text accessibility mode or pediatric safety triage protocols.
* **Design**: Visual avatar selection cards with tactile borders.

![05 Visit & Proxy Selection](./docs/screenshots/05_visit_proxy.png)

---

### Screen 4: Quick Patient Registration & ABHA Lookup
* **Features**: Fast demographic input (Full Name, Age, Gender, Mobile Number, ABHA ID). Demonstrates auto-fill for returning patients (e.g. Anil Pradhan, 58M).
* **Design**: Clean numeric keypads, accessible touch targets, and ABHA validation badge.

![06 Patient Registration](./docs/screenshots/06_patient_registration.png)

---

### Screen 5: Universal Safety Screening & Red-Flag Detection
* **Features**: Deterministic clinical red-flag interceptor. Checks for sudden crushing chest pain, difficulty speaking or facial drooping (stroke), severe breathlessness, or uncontrolled bleeding.
* **Safety Protocol**: Any positive answer immediately halts intake and redirects to emergency resuscitation handoff.

![07 Universal Safety Screening](./docs/screenshots/07_universal_safety.png)

---

### Screen 6: Chief Complaint Categorization
* **Features**: Categorizes primary complaints into Chest & Heart, Fever & Infection, Breathing & Cough, Stomach & Digestion, Joint & Muscle Pain, or Other.
* **Design**: Illustrated cards with clear dual-language subtitles.

![08 Complaint Selection](./docs/screenshots/08_complaint_selection.png)

---

### Screen 7: Wong-Baker 6-Face Pain Scale
* **Features**: Universal validated pediatric and adult pain intensity rating from 0 (No Hurt) to 10 (Hurts Worst).
* **Clinical Scoring**: Feeds directly into the fair-queue priority algorithm and Stage-1 triage acuity.

![09 Pain Scale](./docs/screenshots/09_pain_scale.png)

---

### Screen 8: Symptom Duration & Voice Story Recording
* **Features**: Captures duration (Hours, Days, Weeks, Months) and offers a one-tap microphone recording allowing patients to speak their condition in their native tongue with real-time waveform visualizer.
* **Design**: Pulsing audio recording animation and speech-to-text transcript preview.

![10 Symptom Duration & Voice](./docs/screenshots/10_symptom_duration.png)

---

### Screen 9: Optional Document & Prescription Camera Upload
* **Features**: Enables patients to capture or upload prior prescriptions, lab reports, or discharge summaries using their device camera.
* **Design**: Optical viewfinder simulation with file preview and skip option for urgent visits.

![11 Document Upload](./docs/screenshots/11_document_upload.png)

---

### Screen 10: Emergency Nurse Handoff & Red Alert Protocol
* **Features**: Activated when red flags or pain score ≥ 8 are detected. Displays immediate emergency instructions, sounds an audible chime, and flashes an emergency banner to the Nurse Station.
* **Design**: High-urgency crimson alert container, direct nurse dispatch button.

![12 Emergency Nurse Handoff](./docs/screenshots/12_emergency_handoff.png)

---

### Screen 11: Read-Back & Review (Clinical Summary Confirmation)
* **Features**: Structured clinical summary showing extracted chief complaint, pain severity, duration, and patient details before final submission.
* **Design**: Grouped review cards with individual edit buttons and audio summary playback.

![13 Read-Back Review](./docs/screenshots/13_read_back_review.png)

---

### Screen 12: Private Patient Queue Status & Wait Time
* **Features**: Displays live Token # (e.g. `Token #24`), color-coded triage tier (`RED`, `YELLOW`, `GREEN`), estimated wait time calculated via the fair-queue algorithm, and a prominent 'Condition Deteriorated' button.
* **Design**: High-visibility token badge with animated pulse and real-time calling room announcements.

![14 Queue Status](./docs/screenshots/14_queue_status.png)

---

### Screen 13: Patient Digital Health Wallet & After-Visit Pass
* **Features**: Digital patient wallet holding the active hospital visit pass, scannable QR token, recent OPD prescriptions, doctor recommendations, and ABDM FHIR bundle export.
* **Design**: Clean digital pass card with high-contrast QR code and share/download actions.

![15 Patient Wallet](./docs/screenshots/15_patient_wallet.png)

---

### Screen 14: Large-Text Elderly Assisted Intake Mode
* **Features**: Designed specifically for geriatric patients with reduced vision or dexterity. Features extra-large typography, high contrast, voice-first instructions, and simplified two-button interactions.
* **Design**: Accessibility-first layout meeting WCAG AAA contrast ratios.

![16 Elderly Assisted Intake](./docs/screenshots/16_elderly_intake.png)

---

### Screen 15: Child Pediatric Caregiver Intake Mode
* **Features**: Specialized intake workflow for parents bringing infants or young children. Collects pediatric specific red flags (inability to breastfeed/drink, continuous vomiting, lethargy, stridor).
* **Design**: Warm, comforting pediatric theme with parent-friendly phrasing.

![17 Child Intake](./docs/screenshots/17_child_intake.png)

---

## 🏥 Module 4: Hospital Staff Clinical Portal (`/staff`)

A dedicated desktop clinical workstation for healthcare providers at District Hospital Kendrapara.

---

### Staff Role-Aware Sign-In & Workspace Gate
* **Features**: Role-based access control supporting 4 distinct clinical roles:
  1. **Doctor (OPD / Emergency Physician)**
  2. **Triage Nurse**
  3. **Hospital Administrator**
  4. **IT & Compliance Officer**
* **Security**: Enforces strict session isolation, preventing patient access to clinical notes or other patients' protected health information (PHI).

![18 Staff Sign-In](./docs/screenshots/18_staff_signin.png)

---

### Doctor Clinical Cockpit & Stage-1/Stage-2 Patient Overview
* **Features**:
  * **Unified Queue Sidebar**: Live list of waiting, called, and completed patients with color-coded triage tiers.
  * **Clinical Overview**: Patient demographics, ABHA ID, Stage-1 AI intake summary, and Stage-2 nurse verified vitals.
  * **Deterministic Triage Score Card**: Shows rule triggers (e.g. `RF_ACS_01: Acute Coronary Signs`), pain score, and priority wait calculation.
  * **One-Click Call Patient**: Broadcasts `PATIENT_CALLED` event to the patient's phone and kiosk with the assigned consultation room number.

![19 Doctor Cockpit](./docs/screenshots/19_doctor_cockpit.png)

---

### Nurse Department Queue Board
* **Features**: Complete overview of all patients waiting in the department. Displays wait times, pain scores, vital status, and immediate red-flag deterioration alerts.
* **Actions**: Nurses can initiate vitals logging, escalate priority, or redirect patients to emergency resuscitation.

![20 Nurse Queue](./docs/screenshots/20_nurse_queue.png)

---

### Nurse Vitals Entry & Physiological Re-evaluation
* **Features**: Form for recording objective physiological measurements: Blood Pressure (Systolic/Diastolic), Pulse, SpO₂, Respiratory Rate, and Temperature.
* **Stage-2 Overrides**: Automatically recalculates triage tier based on vital signs (e.g. SpO₂ < 90% elevates patient to RED tier regardless of complaint).

![21 Nurse Vitals Entry](./docs/screenshots/21_nurse_vitals.png)

---

### Doctor SOAP Clinical Note & CDSS Prescription Signer
* **Features**:
  * **SOAP Note Editor**: Subjective, Objective, Assessment, and Plan fields with auto-fill from intake facts.
  * **Evidence Provenance**: Hyperlinks clinical assertions to the patient's exact voice recording snippet or touch selections.
  * **CDSS Drug-Drug Interaction Checker**: Real-time screening against contraindications and duplicate therapy.
  * **ABDM Digital Signature**: Generates an ABDM FHIR-compliant digital prescription package.

![22 Doctor SOAP Note](./docs/screenshots/22_doctor_soap.png)

---

### Hospital Administrator Operations Dashboard
* **Features**: Hospital-wide operations analytics: daily patient throughput, triage tier distribution (Red/Yellow/Green percentages), average OPD wait times, and department load heatmaps.
* **Data Export**: Anonymized clinical dataset export for district health reporting.

![23 Admin Dashboard](./docs/screenshots/23_admin_dashboard.png)

---

### IT & Cryptographic Compliance Workspace
* **Features**:
  * **Tamper-Evident SHA-256 Audit Trail**: Every clinical action (intake submission, vital entry, triage override, prescription signature) is hashed and linked in a cryptographic blockchain-like sequence (`auditLog.ts`).
  * **Live Chain Verification**: One-click verification validating that zero records have been altered, deleted, or backdated.

![24 IT Compliance & Audit Trail](./docs/screenshots/24_it_compliance.png)

---

## 🔒 Security, Compliance & Engineering Governance

### 1. The 5 Repository Engineering Rules
1. **Decisions.md**: Detailed log of *why* choices were made, alternatives considered, and clinical trade-offs.
2. **Flow.md**: End-to-end execution maps across files, engines, and state boundaries.
3. **Explicit Comments**: Every clinical rule, triage calculation, and security gate is documented inline.
4. **One Change Per Request**: Small, traceable, atomic iterations.
5. **Rule 5 (Admin-Only PR Merges)**: All development occurs on dedicated feature branches (`feature/...`). Never push or merge directly into `main` without explicit user verification and authorization.

### 2. Clinical Standards Compliance
* **DPDP Act 2023**: Granular consent logging, purpose limitation, right to grievance redressal.
* **Ayushman Bharat Digital Mission (ABDM)**: Standardized ABHA ID capture, FHIR bundle schema readiness.
* **ISO 13485**: Deterministic, plain-code clinical decision rules (no black-box non-deterministic AI in triage scoring).

---

## 💻 Tech Stack Summary

* **Frontend Framework**: React 18, TypeScript, Vite
* **Styling & Layout**: Vanilla Tailwind CSS, Responsive Mobile-First Container System
* **Icons & Visuals**: Lucide React
* **State & Sync**: Custom Reactive Clinical Store (`clinicalStore.ts`) with BroadcastChannel cross-tab events
* **Cryptographic Security**: Browser WebCrypto API (SHA-256) for immutable audit logging
* **Audio & Speech**: Web Speech API for multi-lingual synthesis and audio recording
