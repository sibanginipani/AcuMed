# 📋 AcuMed Architecture & Engineering Decisions Log (Decisions.md)

This log documents **why** specific technical, architectural, and clinical design choices were made in AcuMed, not just *what* was implemented. Every decision records the problem context, alternatives evaluated, clinical safety considerations, and the core rationale.

---

## 🛡️ Repository Engineering Governance Rules

All automated agents, contributors, and team members must strictly adhere to the following 5 engineering rules:

1. **Decisions.md**: Record why choices were made, alternatives considered, and clinical trade-offs—not just what was coded.
2. **Flow.md**: Map how execution travels across files, functions, engines, and state boundaries.
3. **Explicit Comments**: Code must explain its clinical and technical rationale, not just execute.
4. **One Change Per Request**: Changes must be small, atomic, traceable, and easily reviewed.
5. **Rule 5 — Admin-Only Pull Request Merges (Protected Root Branch)**:
   - **Policy**: Never merge Pull Requests directly into the `main` branch.
   - **Standard Procedure**:
     1. Create and work on a dedicated, descriptive feature branch (e.g. `feature/...` or `fix/...`).
     2. Run verification (`npx tsc -b`, `npm run build`, lint, and browser testing).
     3. Push the feature branch to GitHub (`origin`).
     4. Deliver the formatted PR link along with full documentation of every modification.
     5. Leave the merge action exclusively to the repository Admin.

---

## Decision Index

| ID | Title | Date | Status | Impact Area |
| :--- | :--- | :--- | :--- | :--- |
| [DEC-001](#dec-001-elimination-of-the-24-region-body-map-in-intake-flow) | Elimination of the 24-Region Body Map in Patient Intake Flow | 2026-10-26 | **Accepted** | Patient Kiosk UX / Data Model |
| [DEC-002](#dec-002-strict-role-based-interface-isolation-patient-vs-staff) | Strict Role-Based Interface Isolation (Patient vs. Staff) | 2026-10-26 | **Accepted** | Security / DPDP Act / Auth |
| [DEC-003](#dec-003-single-language-purity-in-patient-ui-no-subtitle-stacking) | Single-Language Purity in Patient UI (No Subtitle Stacking) | 2026-10-26 | **Accepted** | Accessibility / Cognitive Load |
| [DEC-004](#dec-004-deterministic-plain-code-triage-engine-no-ai-in-triage-scorer) | Deterministic Plain-Code Triage Engine (No AI in Triage Scorer) | 2026-10-26 | **Accepted** | Clinical Governance / Safety |
| [DEC-005](#dec-005-fair-queue-scoring-with-tier-ceilings) | Fair-Queue Priority Scoring with Strict Tier Ceilings | 2026-10-26 | **Accepted** | OPD Workflow / Patient Queue |
| [DEC-006](#dec-006-separation-of-patient-kiosk-app-from-hospital-staff-portal) | Separation of Patient Kiosk App from Hospital Staff Portal | 2026-10-26 | **Accepted** | Architecture / Security / Sync |
| [DEC-007](#dec-007-patient-app-dual-mode-daily-health-companion-vs-on-demand-hospital-check-in-gateway) | Patient App Dual-Mode: Daily Health Companion vs. On-Demand Hospital Check-In Gateway | 2026-10-26 | **Accepted** | Patient UX / Chronic Care / Triage Gateway |
| [DEC-008](#dec-008-elimination-of-simulated-hardware-status-bar--transition-to-apple-ios-squircle-design-system) | Elimination of Simulated Hardware Status Bar & Transition to Apple iOS Squircle Design System | 2026-10-26 | **Accepted** | Patient UI / iOS Design Aesthetic |
| [DEC-009](#dec-009-elimination-of-hardware-cutouts-and-outer-chassis-frames-for-true-responsive-mobile-web) | Elimination of Hardware Cutouts & Outer Chassis Frames for True Responsive Mobile Web | 2026-10-26 | **Accepted** | Responsive Web Layout / i18n / UX |
| [DEC-010](#dec-010-removal-of-figma-design-inspiration-shortcuts-from-production-frontend) | Removal of Figma Design Reference Shortcuts from Production Frontend | 2026-10-31 | **Accepted** | Frontend UX / Production Readiness |
| [DEC-011](#dec-011-supabase-authentication-row-level-security--role-guarded-protected-routes) | Supabase Authentication, Row-Level Security & Role-Guarded Protected Routes | 2026-11-01 | **Accepted** | Security / DPDP Act / Auth / RBAC |
| [DEC-012](#dec-012-patient-app-uiux-redesign--kendrapara-district-hospital-reference-alignment) | Patient App UI/UX Redesign & Kendrapara District Hospital Reference Alignment | 2026-11-02 | **Accepted** | Patient UI / Visual Redesign / Navigation |
| [DEC-013](#dec-013-production-fastapi-backend-service--postgresql-persistence-architecture) | Production FastAPI Backend Service & PostgreSQL Persistence Architecture | 2026-11-09 | **Accepted** | Backend API / PostgreSQL / Triage / Audit |

---

### DEC-001: Elimination of the 24-Region Body Map in Patient Intake Flow

* **Date:** 2026-10-26
* **Status:** **Accepted & Implemented**
* **Decided by:** Clinical & UX Pair (User + Assistant)

#### Context & Problem
Screen 7 was originally designed as an interactive 24-region anatomogram (`BodyRegionMap.tsx`) where patients flipped between Anterior and Posterior views to tap regions of discomfort (`BM_01` Head through `BM_24` Lower Leg). In practical testing and review:
1. Low-literacy and elderly patients struggle with 3D anatomical abstractions (anterior/posterior rotation) on low-cost Android kiosks.
2. The Primary Complaint screen (`ComplaintSelection.tsx`, Screen 6) already categorizes the affected organ system (Chest Pain, Fever/Cough, Stroke Signs, Breathlessness, Pregnancy Bleeding, Other).
3. Attempting to capture precision pain coordinates via touch introduces high user error and delays emergency handoffs without adding clinical diagnostic value over verbal description.

#### Options Considered
1. **Option A (Keep & Refine SVG Anatomogram):** Re-draw anatomical hitboxes and add tactile zoom.
   - *Downside:* High rendering overhead on 2 GB RAM mobile devices, prone to mis-taps, creates false clinical precision.
2. **Option B (Bypass Body Map; Route Complaint Direct to Wong-Baker Pain Scale):**
   - *Upside:* Cuts intake duration by 45–60 seconds, reduces cognitive friction, keeps the universal 6-face pain scale (`PainScale.tsx`), and captures pain radiation during verbal history (OLDCARTS).

#### Rationale (Why this choice was made)
We chose **Option B**. Eliminating the body map simplifies the kiosk flow without losing clinical accuracy. The chief complaint already identifies the primary organ system, and the pain scale captures severity. In `ReadBackReview.tsx`, Card 3 was updated to track *"Pain character & radiation"* (e.g. crushing pressure spreading to left arm) rather than physical coordinates.

---

### DEC-002: Strict Role-Based Interface Isolation (Patient vs. Staff)

* **Date:** 2026-10-26
* **Status:** **Accepted & Implemented**

#### Context & Problem
In early mockups, all role boards (Nurse station, Doctor cockpit, IT audit, Admin analytics) were visible simultaneously or accessible via flat navigation tabs. A patient using a kiosk could see queue boards containing other patients' health conditions.

#### Options Considered
1. **Option A (Single Unified Dashboard with Filter Tabs):** Everything in one navbar.
   - *Downside:* Catastrophic privacy failure under the Digital Personal Data Protection (DPDP) Act 2023; patients see confidential clinical queues.
2. **Option B (Complete Role Gate with Dedicated Canvases):**
   - Patient Kiosk locked in a 430px mobile frame.
   - Staff Workspace locked behind an authenticated PIN/Password gate (`StaffSignIn.tsx`) on a 1440px desktop shell.

#### Rationale (Why this choice was made)
We chose **Option B**. A medical kiosk must never expose staff features. The patient app is completely stateless after session completion (auto-wipe). Staff interfaces require verified role authentication (`DOCTOR`, `NURSE`, `ADMIN`, `VOLUNTEER`, `IT_COMPLIANCE`) and enforce departmental scoping.

---

### DEC-003: Single-Language Purity in Patient UI (No Subtitle Stacking)

* **Date:** 2026-10-26
* **Status:** **Accepted & Implemented**

#### Context & Problem
Many bilingual apps stack English and Indic text on the same button (e.g., `"ହଁ / Yes"` or `"ଛାତି ଯନ୍ତ୍ରଣା (Chest Pain)"`). On mobile kiosk screens, this creates severe text crowding, increases visual noise, and intimidates rural users who cannot read English.

#### Options Considered
1. **Option A (Dual-Language Subtitles):** Show English subtitles under all Indic scripts.
   - *Downside:* Text density doubles, font sizes must be reduced, making cards unreadable for elderly users.
2. **Option B (Single-Language Purity):**
   - When Odia is chosen, display **only Odia**.
   - When Hindi is chosen, display **only Hindi**.
   - When English is chosen, display **only English**.

#### Rationale (Why this choice was made)
We chose **Option B**. Once a user commits to their primary spoken language, displaying a second language adds zero cognitive value and high visual distraction. Clean, native-script typography with large iconography ensures true zero-reading accessibility.

---

### DEC-004: Deterministic Plain-Code Triage Engine (No AI in Triage Scorer)

* **Date:** 2026-10-26
* **Status:** **Accepted** (Rule 1 & Rule 3 of Master Plan)

#### Context & Problem
Using LLMs or probabilistic neural networks directly to determine patient urgency (RED vs ORANGE vs YELLOW vs GREEN) introduces hallucination risks, non-deterministic outputs, and unexplainable "black box" decisions that cannot be medically audited.

#### Options Considered
1. **Option A (LLM Prompt-based Triage):** Ask an LLM to evaluate the patient's story and output an ESI/MTS tier.
   - *Downside:* Unpredictable latency (> 2 seconds), risk of hallucinated triage downgrade, violates clinical governance.
2. **Option B (Deterministic Rule Engine in Plain Code):**
   - Triage rules codified as explicit boolean expressions (`RF_ACS_01`, `RF_RESP_01`, etc.).
   - LLMs are restricted strictly to speech-to-text fact extraction and prose polish; **AI is never permitted to set or lower a triage tier**.

#### Rationale (Why this choice was made)
We chose **Option B**. In medical triage, safety requires 100% deterministic reproducibility. If a patient presents with chest pain radiating to the jaw with cold sweating, the rule `RF_ACS_01` MUST fire RED every single time with zero variance. Every tier decision links to exact rule IDs and source facts for legal liability and clinician trust.

---

### DEC-005: Fair-Queue Priority Scoring with Strict Tier Ceilings

* **Date:** 2026-10-26
* **Status:** **Accepted** (Master Plan Part 7.6)

#### Context & Problem
Traditional first-come-first-served (FCFS) queues kill emergency patients. Conversely, pure acuity queues (treating all REDs, then all ORANGEs, etc.) cause lower-acuity patients (GREEN/YELLOW) to wait indefinitely during busy OPD shifts (starvation). However, unconstrained time-boost formulas can allow a GREEN patient who has waited 4 hours to overtake a newly arrived acute ORANGE patient.

#### Options Considered
1. **Option A (Pure Acuity Sort):** RED > ORANGE > YELLOW > GREEN with no aging.
   - *Downside:* Green patients with routine complaints never get seen.
2. **Option B (Uncapped Score Aging):** Add points per minute waited.
   - *Downside:* Green patients can score higher than brand-new heart attacks.
3. **Option C (Mathematical Tier Ceiling):**
   - Formula: `score = min( base(tier) + boost(tier) * wait_minutes + bonus, ceiling(tier) )`
   - Ceilings: GREEN max 999 | YELLOW max 999 | ORANGE max 9,999 | RED uncapped.

#### Rationale (Why this choice was made)
We chose **Option C**. With a 999 ceiling, a Green patient who has waited 2 hours scores 640 and fairly overtakes a brand new Yellow (base 500), but can **never** jump ahead of a newly arrived Orange (base 1,000). This eliminates patient starvation while strictly preserving emergency precedence.

---

### DEC-006: Separation of Patient Kiosk App from Hospital Staff Portal

* **Date:** 2026-10-26
* **Status:** **Accepted & Implemented**
* **Decided by:** Clinical & Architecture Lead (User + Assistant)

#### Context & Problem
Originally, all patient intake screens and clinical staff workspaces were compiled into a single unified client view with a quick jump switcher. In actual healthcare operations:
1. **Security & DPDP Act 2023**: Patients operating mobile devices or public kiosks must never load staff bundles containing clinical audit trails, doctor consultation consoles, or queues of other patients.
2. **Form Factor Mismatch**: The Patient App requires a 430px mobile portrait layout with 64px touch targets and voice prompts; the Staff Portal requires a 1440px desktop multi-column command center.
3. **Session Lifecycle**: A kiosk auto-wipes after 120s of inactivity; a staff desk requires persistent authenticated sessions.

#### Options Considered
1. **Option A (Monolithic Single-Page App with Toggle):** Keep both in one view.
   - *Downside:* Security risk, code bloat, fragile CSS responsiveness, confusing mental model.
2. **Option B (Two Disconnected Apps):** Completely separate projects with manual backend setup.
   - *Downside:* High DevOps overhead; breaks real-time cross-tab synchronization during demos and testing.
3. **Option C (Dedicated Route Separation with Real-Time Bidirectional Event Bus):**
   - **Patient App (`/` or `/patient`)**: Pure mobile kiosk PWA with zero staff code exposed.
   - **Staff Portal (`/staff`)**: Dedicated desktop portal behind authentication.
   - **Bidirectional Data Bus**: A shared reactive synchronization channel (`BroadcastChannel('acumed_clinical_bus')` + shared persistence) enabling real-time, zero-refresh updates between patient and clinician windows.

#### Rationale (Why this choice was made)
We chose **Option C**. It enforces strict role separation, fulfills DPDP privacy compliance, and achieves lightning-fast patient bundle loading while providing true real-time bidirectional synchronization: when a patient submits on the mobile kiosk, the nurse queue alerts instantly; when a doctor calls a token or prescribes medication, the patient wallet updates in real time.

---

### DEC-007: Patient App Dual-Mode: Daily Health Companion vs. On-Demand Hospital Check-In Gateway

* **Date:** 2026-10-26
* **Status:** **Accepted & Implemented**
* **Decided by:** Clinical Lead & Patient UX Pair (User + Assistant)

#### Context & Problem
A patient does not visit the hospital every day. Launching directly into the registration and triage intake flow every time the patient opens their mobile app creates acute friction and makes the app useless between hospital visits. In real-world outpatient populations (such as rural Odisha), chronic conditions (Type 2 Diabetes, Hypertension, Coronary Artery Disease) require continuous daily care:
1. Patients need to know **which medications to take today** (morning, afternoon, night) and check them off to prevent missed doses.
2. Patients need to track **routine health stats** (Blood Pressure, Blood Sugar / GRBS, SpO₂, Pulse) so both the patient and OPD clinicians have longitudinal trend data.
3. When the patient actually attends the hospital or suffers an acute emergency, they require an immediate, unambiguous path to check in and register for triage.

#### Options Considered
1. **Option A (Triage-Only App):** The mobile app strictly serves as an intake kiosk; opening it always asks "Select Language" and restarts hospital intake.
   - *Downside:* 95% of the patient's daily healthcare journey is ignored. Patients abandon the app once they leave the hospital.
2. **Option B (Two Separate Patient Apps):** One companion app for daily reminders, another separate app for hospital visits.
   - *Downside:* Severe fragmentation; elderly patients cannot manage multiple apps on low-end smartphones.
3. **Option C (Unified Health Companion with Elevated `+` Hospital Check-In Gateway):**
   - **Default View (`PatientHomeCompanion.tsx`)**: Displays daily medication adherence schedule (Sun/Moon cards with interactive completion toggles) and vital health stats (Blood Pressure, Blood Glucose, SpO₂, Pulse) with direct log actions.
   - **Prominent Bottom Elevated `+` Button**: Serves as the immediate gateway to hospital check-in:
     - Tapping `+` opens an action sheet: **"Regular OPD Visit / Check-In"** (starts standard multi-step intake) or **"Emergency Triage Check-In"** (launches immediate red-flag screening).
   - **Seamless Return**: The patient can return to their Health Companion anytime via navigation.

#### Rationale (Why this choice was made)
We chose **Option C**. It transforms AcuMed from a one-off episodic hospital intake kiosk into an indispensable lifelong healthcare companion. Routine daily engagement ensures chronic disease adherence (diabetes and hypertension control), while the prominent `+` button ensures zero-latency access to emergency triage and OPD registration when physical care is needed.

---

### DEC-008: Elimination of Simulated Hardware Status Bar & Transition to Apple iOS Squircle Design System

* **Date:** 2026-10-26
* **Status:** **Accepted & Implemented**
* **Decided by:** Design & Engineering Lead (User + Assistant)

#### Context & Problem
Early mockups contained simulated hardware status bars with hardcoded device clocks (`19:29`), cellular signal bars, wifi, and battery icons inside `KioskFrame.tsx`. In real-world usage on personal smartphones and hospital kiosks:
1. Drawing fake battery percentages and clocks inside the application body looks artificial, redundant with the host operating system's native status bar, and cheapens the product into looking like a child's toy.
2. The UI used rigid 1px boxy borders (`border border-[#DCE5DE]`), flat button styling, and clunky badges ("RESEARCH DEMO 🔒") that lacked the premium tactile fluidity expected of modern healthcare applications.

#### Options Considered
1. **Option A (Keep Simulated Hardware Clock & Battery):** Retain status bar icons at top of frame.
   - *Downside:* Gimmicky, distracting, conflicting time displays, poor aesthetic perception.
2. **Option B (Native Apple iOS Continuous Squircle Design Language):**
   - Completely remove the fake status bar (time, wifi, battery).
   - Introduce an authentic, minimalist Apple Dynamic Island capsule at the top.
   - Apply continuous squircle curvature (`rounded-[48px]`), layered multi-stop ambient shadows, frosted glass navigation (`backdrop-blur-xl bg-white/75`), vibrant segmented medication cards (Sun/Moon), and subtle pastel system alert banners.

#### Rationale (Why this choice was made)
We chose **Option B**. Eliminating the fake status bar and adopting Apple's human interface principles (squircles, frosted glass, vibrant micro-badges, and refined typographic contrast) elevates AcuMed to the visual standard of world-class consumer health applications like Apple Health.

---

### DEC-009: Elimination of Hardware Cutouts and Outer Chassis Frames for True Responsive Mobile Web

* **Date:** 2026-10-26
* **Status:** **Accepted & Implemented**
* **Decided by:** Clinical & UX Engineering Pair (User + Assistant)

#### Context & Problem
During UI iteration, simulated hardware elements were introduced:
1. An artificial black "Dynamic Island" pill cutout with simulated camera dots was placed at the top of the viewport.
2. An outer phone chassis (`rounded-[48px]`, `ring-8 ring-slate-900/5`, `bg-[#EBECE7]` canvas background, and fake home indicator bar) was drawn around the UI.
3. Medication instructions were hardcoded or initialized statically to regional text on mount, rather than defaulting to English with dynamic reactivity.

In practical evaluation on actual mobile devices (e.g. Android smartphones):
- Drawing an outer smartphone bezel inside a real smartphone creates a redundant, nested "phone-inside-a-phone" effect with thick outer borders and clipped viewports.
- Simulating a Dynamic Island or camera notch inside a web page is an anti-pattern for web applications; real mobile web apps run full-width, edge-to-edge inside the browser without pretending to be a hardware bezel.
- The default language must be English (`'en'`) for universal readability, with Odia and Hindi available on demand.

#### Options Considered
1. **Option A (Keep Device Frame & Cutouts as a "Demo Showcase"):**
   - *Downside:* Breaks when viewed on real smartphones; creates awkward nested borders on Android; wastes precious screen real estate; looks like a design mockup rather than a working healthcare application.
2. **Option B (True Responsive Web Application with Dynamic Internationalization):**
   - Completely remove the Dynamic Island capsule and bottom home indicator bar.
   - Remove outer `ring-8`, `rounded-[48px]`, and `bg-[#EBECE7]` canvas wrappers.
   - Configure full-width (`w-full`), edge-to-edge layout on mobile viewports that seamlessly fills Android/iOS screens.
   - Center cleanly on desktop with standard responsive constraints (`max-w-xl mx-auto sm:border-x sm:border-slate-200/80 sm:shadow-xs`).
   - Standardize default language to English (`'en'`) across all headers, cards, and medication instructions, while preserving full dynamic translation for Odia and Hindi upon toggle.
   - Enforce Rule 5 strictly: All commits remain local on the feature branch; zero git pushes until explicit user review and "go".

#### Rationale (Why this choice was made)
We chose **Option B**. AcuMed is a real clinical decision support and patient companion web application. When opened on any Android phone or tablet, it renders natively edge-to-edge with authentic responsiveness, clean typography, and zero gimmicks.

---

### DEC-010: Removal of Figma Design Reference Shortcuts from Production Frontend

* **Date:** 2026-10-31
* **Status:** **Accepted & Implemented**
* **Decided by:** Product Owner & Lead Engineer (User + Assistant)

#### Context & Problem
During early frontend prototyping, a floating action button labeled `🧭 24 Figma Screens` with a pop-up navigation drawer (`renderFloatingNavigator`) was included at the bottom right of the screen.
- In practical evaluation, having an artificial "24 Figma Screens" button directly visible on the frontend UI breaks the immersion of a real healthcare application.
- The 24 Figma screens and SVGs serve as static design specifications and architectural inspiration—they are not meant to be rendered as an in-app jump tool for real patients or clinicians.
- All 15 patient intake steps and 6 hospital staff workspace tabs are already organically and naturally accessible via the application's native routing, header buttons, action sheets, and tab bars.

#### Options Considered
1. **Option A (Keep Floating Figma Button in Frontend):**
   - *Downside:* Makes the application look like a design prototype or student demo rather than a polished, production-ready hospital system. Confuses real users.
2. **Option B (Remove Floating Figma Shortcut Entirely; Rely on Native Application Navigation):**
   - Completely remove `renderFloatingNavigator()` and `showNavigator` state from `App.tsx`.
   - Maintain Figma screens as design references and documentation assets in `/frontend` and `/docs`, rather than in-app widgets.
   - All patient steps flow naturally through user actions (Home Companion -> `+` Check-in Gateway -> Intake Steps -> Queue -> Wallet).
   - All staff workspaces navigate cleanly through authenticated role switching and sidebar tabs.

#### Rationale (Why this choice was made)
We chose **Option B**. A healthcare application must feel genuine, secure, and clean. Figma assets exist purely for design inspiration and documentation; removing the floating developer drawer ensures a clean, distraction-free clinical user experience.




---

### DEC-011: Supabase Authentication, Row-Level Security & Role-Guarded Protected Routes

* **Date:** 2026-11-01
* **Status:** **Accepted & Implemented**
* **Decided by:** Clinical Architecture & Engineering Pair (User + Assistant)

#### Context & Problem
AcuMed handles sensitive patient health data (chief complaints, ECG alerts, vitals, and SOAP notes) in public hospital OPDs and triage rooms under the Digital Personal Data Protection (DPDP) Act 2023.
Previously, the staff portal used mock PIN state without real database authentication or session persistence. Staff members with one role could theoretically navigate to unauthorized tabs without cryptographically enforced access control.

#### Options Considered
1. **Option A (Pure Client-Side State / Mock Authentication):**
   - Rely solely on React state without a backend identity provider.
   - *Downside:* Fails DPDP Act compliance; zero audit integrity; session lost on page refresh; database tables completely exposed without Row Level Security (RLS).
2. **Option B (End-to-End Supabase Auth + JWT Claims + PostgreSQL RLS + Protected Route Guards):**
   - Connect to Supabase Auth (`@supabase/supabase-js`) with `persistSession: true` and `autoRefreshToken: true`.
   - Store clinical roles (`DOCTOR`, `NURSE`, `SENIOR_NURSE`, `ADMIN`, `VOLUNTEER`, `IT_COMPLIANCE`) in `app_metadata` to prevent tampering via user-editable claims.
   - Maintain a dedicated `staff_profiles` table linked to `auth.users(id)` via automated trigger.
   - Enforce Row Level Security (RLS) across all 10 public tables (`encounters`, `clinical_facts`, `vitals_logs`, `soap_notes`, `soap_versions`, `audit_logs`, `audit_anchors`, `staff_profiles`, `patients`, `devices`).
   - Implement `set_audit_log_hash()` trigger for automatic SHA-256 chain calculation and `block_audit_change()` trigger preventing any mutation or deletion of audit logs.
   - Two-way real-time data replication linking the frontend `clinicalStore` directly to Supabase PostgreSQL and Realtime channels.
   - Wrap each staff tab with `<ProtectedRoute>`: unauthorized access displays a transparent clinical privilege boundary notice with safe one-click redirection to their authorized workspace.
   - Support both Fast Station PIN access (for rapid clinical shift handover) and direct Email/Password authentication.
   - Resilient sandbox fallback if offline or during local simulation so clinical testing is never blocked.

#### Rationale (Why this choice was made)
We chose **Option B**. It provides real, enterprise-grade clinical authorization compliant with DPDP Act 2023 and ISO 13485 clinical software governance. Clinical staff are strictly scoped to their licensed domain, while public kiosks safely register walk-ins without compromising staff operations.


---

### DEC-012: Patient App UI/UX Redesign & Kendrapara District Hospital Reference Alignment

* **Date:** 2026-11-02
* **Status:** **Accepted & Implemented**
* **Decided by:** Senior Product Designer & Frontend Architecture Pair (User + Assistant)

#### Context & Problem
The patient home interface needed to strictly reflect the approved visual identity and composition from the District Hospital Kendrapara reference mockup (`media_1793557647254_75721b51.jpg`).
The interface serves two distinct user modes:
1. **Daily Health Companion:** Medication schedule, health overview vitals, active prescriptions, medical records wallet, and health history.
2. **Hospital Visit Gateway:** Prominent central `+` action button opening an action sheet for Regular OPD Check-In vs Emergency Triage.

Previous iterations contained disparate card designs (including unsupported adherence streak scores and fitness-tracker styling) that did not reflect the dual-mode medical wallet architecture.

#### Options Considered
1. **Option A (Static visual replica without live integration):**
   - Hardcode an aesthetic replica of the reference mockup with mock data.
   - *Downside:* Breaks integration with `clinicalStore`, encounters, Supabase database, and trilingual accessibility.
2. **Option B (Complete Modular Frontend Architecture Matching Reference Design with Live Store Replication):**
   - Follow exact visual composition, typography, and light hospital palette (`#F5F7FB`, `#FFFFFF`, `#172B45`, `#64748B`, `#2878C7`, `#EAF3FF`, `#36A99C`, `#299764`, `#E2A13A`, `#D9534F`).
   - Implement modular components:
     - `Header.tsx`: AcuMed logo (cross + ECG), hospital name, unread notification bell with red dot, user profile with online dot, trilingual language switcher (`EN | ଓଡ଼ିଆ | हिन्दी`).
     - `PatientWelcomeCard.tsx`: "Hello, Anil Pradhan 👋", subtitle, Token #24, General Medicine, OPD Today pills, and custom outlined heart + ECG waveform SVG with circular blue glow and floating `+` accents.
     - `HospitalVisitCard.tsx`: Deep royal blue gradient, Token #24, General Medicine, Waiting status badge, Queue Position (3rd), Est. Wait (~10 min), View Details action, subtle architectural hospital building silhouette.
     - `TodayMedicinesCard.tsx`: 3 time-period cards (Morning Taken, Afternoon Upcoming, Night Upcoming) with soft pastel backgrounds, time icons, medication count, Web Speech API audio playback in English, Odia, and Hindi, and "View Prescription →" action.
     - `MedicalWalletGrid.tsx`: 4 modular cards (Prescriptions, Lab Reports, Visit History, Health Records) with soft pastel styling and dedicated functional sub-modals.
     - `HealthOverviewCard.tsx`: 3-metric responsive grid for Blood Pressure (128/82 mmHg, blue sparkline), Blood Sugar (142 mg/dL, amber sparkline), and Oxygen Saturation (98%, cyan sparkline).
     - `BottomNavigation.tsx`: Home (active blue pill), elevated '+' floating action button, Records tab.
   - Implement functional interactive modals: `PrescriptionsModal`, `LabReportsModal`, `VisitHistoryModal`, `HealthRecordsModal`, `QueueDetailsModal`, `LogReadingModal`, `NotificationModal`, and `PatientProfileModal`.
   - Real-time event synchronization with `clinicalStore`: vitals updates, queue changes, and call alerts reflect dynamically.
   - Bundle size verified at $\sim 207\text{ KB}$ gzipped ($\le 250\text{ KB}$ budget).

#### Rationale (Why this choice was made)
We chose **Option B**. It delivers 100% visual fidelity to the approved District Hospital Kendrapara reference image while retaining full clinical depth, live data synchronization, and trilingual accessibility.

---

### DEC-013: Production FastAPI Backend Service & PostgreSQL Persistence Architecture

* **Date:** 2026-11-09
* **Status:** **Accepted & Implemented**
* **Decided by:** Backend, Database & Clinical Safety Engineering Pair (User + Assistant)

#### Context & Problem
The frontend patient companion and staff portal previously operated using an in-memory client event bus (`clinicalStore.ts`) and direct browser-to-Supabase connections. To fulfill Minor Project academic milestones and production deployment standards:
1. Clinical triage decision logic (MTS Stage 1 & Stage 2) must execute server-side in deterministic, auditable code with zero LLM hallucinations.
2. The system requires high-performance RESTful APIs for authentication, kiosk intake, queue sorting, and nurse vitals logging.
3. Cryptographic tamper-evident audit logging (SHA-256 hash chaining) must be strictly enforced on write operations to comply with the DPDP Act 2023 and ISO 13485.
4. Real-time synchronization across multi-pod hospital deployments requires an asynchronous WebSocket / pub-sub layer.

#### Options Considered
1. **Option A (Pure Serverless / Direct PostgREST client queries):**
   - Perform all triage and queue computations directly in client JavaScript and PostgreSQL RPC functions.
   - *Downside:* Difficult to unit test complex fair-queue algorithms; limits server-side Python AI pipeline integration (Sarvam AI STT/TTS and document OCR); tightly couples frontend UI to raw database schemas.
2. **Option B (Dedicated Production FastAPI Service `apps/api` with Async SQLAlchemy 2.0 & PostgreSQL 16):**
   - Implement `apps/api/` using Python 3.12+, FastAPI, Pydantic v2, and SQLAlchemy async engine.
   - Dual-database resilience: natively connects to PostgreSQL 16 / Supabase connection poolers, with automatic SQLite async fallback for offline developer simulation.
   - Pure Python deterministic triage engine (`app/engine/triage_scorer.py`): evaluates symptoms, red flags, and nurse vitals with strict safety invariants (zero AI calls inside the triage engine).
   - Mathematical Fair Queue Priority Manager (`app/engine/queue_manager.py`): priority weights with age-boosting and tier ceilings (Green ceiling 999, Yellow ceiling 4,999, Orange ceiling 99,999; Red = 100,000).
   - Deterministic 6-Point SOAP Verifier (`app/engine/soap_verifier.py`): validates note sentences against atomic facts, reverting ungrounded text to clinical templates.
   - Tamper-Evident Cryptographic Ledger (`app/api/v1/audit.py`): SHA-256 hash chaining (`row_hash = SHA256(prev_hash + canonical_json(row))`) with full chain integrity verification endpoint.
   - Real-time WebSockets (`app/api/v1/ws.py`): pushes live events (`PATIENT_REGISTERED`, `QUEUE_UPDATED`, `VITALS_RECORDED`, `RED_FLAG_ALERT`, `PATIENT_CALLED`) across kiosks and nurse stations.

#### Rationale (Why this choice was made)
We chose **Option B**. It fulfills the AcuMed Master Plan Layer 2 architecture, separates clinical business logic from presentation, guarantees deterministic clinical safety, and provides a scalable backend service.
