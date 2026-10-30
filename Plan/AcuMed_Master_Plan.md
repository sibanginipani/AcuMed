# 🏥 AcuMed — Final Master Plan

**Version:** 3.0 (merged and corrected)  
**Date:** 14 October 2026  
**Project type:** Final-year **Minor Project** (the **Major Project** comes next)  
**Built from:** the "Improved Plan" (v2.0) and the "Architecture, Users, Tech Stack & Build Roadmap" plan  
**Who should read this:** every team member, the project guide, and the clinical advisors

> **In one line:** AcuMed lets a patient tell their story *before* they meet the doctor — by voice, touch and photos, in their own language — and gives the nurse a safe urgency score and gives the doctor a ready, source-checked note.

---

## 📖 Part 0 — How to Use This Document

### 0.1 Where to start (by job)

| If you are… | Read these parts first | Then read |
| :--- | :--- | :--- |
| **Frontend engineer** | 1, 2, 4, 7.1, 7.2, 7.3 | 7.4, 7.6, 10 |
| **Backend / database engineer** | 1, 2, 6, 7.3, 7.11, 7.14 | 7.5, 7.6, 7.13, 10 |
| **AI / voice / NLP engineer** | 1, 2, 7.4, 7.5, 7.7, 8 | 7.8, 11 |
| **Document AI / data engineer** | 1, 2, 7.8, 7.9, 7.12 | 8, 11 |
| **Clinical advisor (doctor / nurse)** | 1, 2, 7.4, 7.5, 12 | 11 |
| **Project guide / examiner** | 1, 3, 5, 11, 12, 15 | everything else |

### 0.2 Your first 30 minutes
1. Read **Part 1** (one page) and **Part 2** (the rules that never break).
2. Read the **Patient Journey** in Part 6.2.
3. Find your name in **Part 9** (team) and your steps in **Part 10** (roadmap).
4. Clone the repo, run `docker compose up --build`, and open the health page.
5. Ask in the team chat if anything is unclear. Do not guess on clinical questions — ask the clinical advisor.

### 0.3 Words used in this document
Hard words are explained in the **Glossary (Appendix A)**. Where a technical word is needed, we use it and explain it once.

### 0.4 Table of contents
| Part | Title |
| :-: | :--- |
| 1 | The project on one page |
| 2 | Six rules that never break |
| 3 | What we kept, what we fixed (from the two old plans) |
| 4 | Users and what they get |
| 5 | Scope: what is in, what is out |
| 6 | System design (big picture) |
| 7 | Detailed specifications (design, frontend, backend, triage, SOAP, data, security…) |
| 8 | AI vendors, costs and Jev AI |
| 9 | Team and code layout |
| 10 | 16-week build roadmap |
| 11 | Testing and evaluation plan |
| 12 | Safety, ethics, laws and risks |
| 13 | Ideas for later (Major Project) |
| 14 | Final demo script |
| 15 | Open questions and decisions |
| A–D | Glossary, settings list, sample data, references |

---

## 🎯 Part 1 — The Project on One Page

### 1.1 The problem
In a busy government or charity OPD (outpatient department), a doctor often has only **2–5 minutes** per patient. Most of that time goes to asking basic questions. Meanwhile:
- Many patients **cannot read** English or long forms.
- Patients **forget** their history, and carry **crumpled paper** prescriptions and reports.
- **Emergencies** (heart attack, stroke, sepsis) can sit in a waiting line behind mild cases.
- Doctors cannot easily **trust** a summary if they do not know where it came from.

### 1.2 Our solution
Before the doctor visit, the patient (or a family member or volunteer) uses AcuMed on a phone or a hospital kiosk. AcuMed:

1. **Asks questions** in the patient's language, with spoken prompts, icons, a body map and a face pain scale.
2. **Reads** old prescriptions and lab reports from photos.
3. **Scores urgency** with clear, doctor-approved rules (Red / Orange / Yellow / Green) and alerts the nurse for emergencies.
4. **Prepares a note** (the "S" and "O" parts of a SOAP note) where **every line is linked to its source**.
5. **Exports** the record in the Indian standard format (ABDM / HL7 FHIR R4).

### 1.3 What AcuMed is NOT
- It does **not** diagnose.
- It does **not** prescribe.
- It does **not** replace the doctor or nurse.
- It is **decision support**. A human can always override it.

### 1.4 The final goal of this Minor Project
A **working, tested, demo-ready system** for **3 languages** (Odia, Hindi, English) and **5 symptom areas**, tested on **synthetic (fake) data and willing volunteers**, with a **written evaluation report**.

### 1.5 Success numbers (targets)
| What we measure | Target |
| :--- | :---: |
| Red / Orange emergencies correctly caught (recall) on a **locked** test set | **≥ 98%** |
| Sentences shown in SOAP draft that have a valid source link | **100%** |
| Unsupported claims found in a **human audit** of 100 notes | **0** (reported honestly with the count) |
| Normal API speed (95th percentile) | **< 200 ms** |
| Red alert reaches nurse screen (99th percentile) | **< 2 seconds** |
| Speech word error rate (WER) | **< 12%** (stretch goal for Odia — report the real number) |
| Prescription text error rate (CER) | **< 8%** |
| System Usability Scale (SUS) | **> 80** |

---

## 🧱 Part 2 — Six Rules That Never Break

Every engineer must follow these. If a feature breaks a rule, the feature changes — not the rule.

| # | Rule | What it means in practice |
| :-: | :--- | :--- |
| **1** | **Decision support only** | Every tier, warning and note needs human review. Doctors and nurses can override, and every override needs a written reason. |
| **2** | **No unsourced claim** | Every sentence in the SOAP draft points to a stored fact (what the patient said, tapped, uploaded, or the nurse measured). Code checks this. Anything that fails the check is replaced by a safe template sentence. |
| **3** | **Software never lowers urgency** | The LLM, Jev AI, and any audio model can only **raise** urgency or ask for a nurse look. Only a **licensed human** can lower a tier, with a reason. |
| **4** | **When unsure, go up** | If data is missing, unclear or low-confidence, the system chooses the **safer (more urgent)** path and shows the nurse why. If the triage engine crashes, the patient is set to **ORANGE** and the nurse sees "manual triage needed". |
| **5** | **Works for everyone** | Works on a 2 GB RAM Android phone, slow 2G/3G Wi-Fi, with no reading skill needed. |
| **6** | **Privacy first** | Consent before recording. Encrypted data. Minimum data kept. Every access is logged. No real patient data in tests until ethics approval is done. |

---

## 🔍 Part 3 — What We Kept, What We Fixed

### 3.1 How the two old plans compare
| | Plan A: "Architecture, Users, Tech Stack…" | Plan B: "Improved Plan v2.0" |
| :--- | :--- | :--- |
| **Strength** | Honest about risks, open questions and limits. Clear steps. | Very detailed: database tables, API list, rule tables, formulas, folders, team split. |
| **Weakness** | Less detail for engineers. | A few over-confident claims and some rule/formula mistakes (listed below). |

**We kept the best of both:** Plan B's detail + Plan A's honesty.

### 3.2 Mistakes and gaps we fixed
| # | Problem found | Where | Fix in this plan |
| :-: | :--- | :--- | :--- |
| 1 | **"0% hallucination is mathematically guaranteed"** is too strong. The old check only tests that a source ID exists and numbers match. A sentence can still cite a real fact and say the wrong thing (for example, flip "no fever" to "fever"). | B | New SOAP pipeline (7.7): template sentences first, extra checks for **negation, medical terms and drug names**, a **completeness check**, and a **human audit**. We report "0 unsupported claims found in N audited notes", not a magic guarantee. |
| 2 | Verifier **dropped** bad sentences. Dropping can **lose an important symptom**. | B | Failed sentences are **replaced by the safe template sentence**, never just deleted. |
| 3 | Triage ran only at "confirm". An emergency answer (e.g. face droop) would **wait** until the patient finished. | B | Rules run **after every answer**. Emergency alert is instant (7.5). |
| 4 | **Nurse override vs. "min rank" formula contradicted each other.** The formula allowed escalation only, but the text said the nurse can override. | B | Clear override rules: anyone can raise; **only a doctor or senior nurse can lower** RED/ORANGE, with a reason (7.5.4). Software can never lower. |
| 5 | **Queue formula bug.** A Green patient waiting 4 hours could score above a brand-new **Orange** patient (Green max 1,180 vs Orange base 1,000). Same for Yellow. | B | **Score ceiling** per tier so Yellow/Green can never pass Orange (7.6). Overdue alarms added. |
| 6 | **Only 5 symptom trees.** A patient with any other complaint would get **no red-flag check**. | A, B | New **Universal Red-Flag Screen** (8 quick yes/no questions) asked to **everyone** first (7.4.1). Unknown complaints default to at least YELLOW. |
| 7 | **ACS rule too vague** ("RED / ORANGE" with no clear split). **Sepsis rule** said "qSOFA" but did not use qSOFA. **Psych rule** used PHQ-2, which has **no suicide question**. **Adult vital limits** used for children. | B | Rewritten rule table with exact tier split, child-age vital bands, and a direct clinician-approved safety question (7.5.2). All numbers marked "starting values — advisor must confirm". |
| 8 | **Missing dangerous conditions** common in India: snakebite/poisoning, severe allergy, seizures, serious bleeding, low/high blood sugar. | A, B | Added as v1-Should rules. Snakebite matters in rural Odisha. |
| 9 | **Rolling AI summary of old visits could become a source of "facts"**, which breaks Rule 2. | B | Long-term record is **built by code** (problem list, meds, latest labs, last 5 signed notes). AI prose is optional, labelled, cited, and never used in S or triage (7.12). |
| 10 | **Offline encryption idea didn't work.** A key held only in memory is lost when the tab closes, and a background service worker can't use it. | B | **"Sealed envelope"** design: offline answers are encrypted **for the server**; the phone cannot read them and doesn't need to (7.2.3). |
| 11 | **Audit hash chain can fork** if two rows write at once, and a database admin can still edit rows. | B | Single-writer lock + **daily anchor** of the latest hash to locked storage (7.14.4). |
| 12 | **Database missing tables:** alerts (needed for "nurse must acknowledge"), async jobs, rule versions, SOAP versions (note says "locked snapshot" but table allowed only one row). | B | Added tables (7.11). |
| 13 | **UUID v7 on PostgreSQL 16** — PG16 has no built-in uuidv7. | B | Generate UUID v7 in the app (library), not in SQL. |
| 14 | **QR slip conflict:** kiosk text says QR holds only ID + signature; later text says QR holds medical summary. | B | Default QR = **ID + signature only**. Optional offline summary QR is **encrypted** to the doctor-station key. |
| 15 | **Drug-interaction data source was shaky.** "DrugBank Open Data" gives drug names, not interaction pairs, and the NLM RxNav interaction service was, to our knowledge, retired in 2024. | B | Use a **hand-checked pilot table of ~150 high-risk pairs**, each row with a cited source and clinician approval. Verify any outside source's licence before use (7.8.3). |
| 16 | **Weak fallbacks for Odia.** Whisper-small and the browser Web Speech API are poor for Odia and may send audio to other companies. | B | Triage never depends on speech alone. Fallback = **touch-only intake + nurse-assisted entry** (7.4.4). |
| 17 | **Test set is circular.** Same team writes the rules and the test cases → inflated recall. | B | **Dev set** (for tuning) and a **locked test set** written and labelled by the clinician advisor (Part 11). Report confidence intervals. |
| 18 | **Scope too big for 16 weeks.** | A, B | **Must / Should / Could / Later** list and a **cut order** (Part 5). Ideas needing big data or hardware move to the Major Project (Part 13). |
| 19 | **Information-gain question routing** needs probability data we don't have. | B | Replaced by simple rule-first **skip logic with a 10-question cap**. Real routing moves to Major Project. |
| 20 | **Acoustic biomarkers** (voice as vital sign) are not clinically validated and hospitals are noisy. | B | Moved to a research **stretch** item: raise-only, off by default. |
| 21 | **Bulbul voices cover fewer languages than Saaras listens to.** Plan B dropped Plan A's warning. | A | Restored: test the Odia voice **in Week 1** before committing. |
| 22 | **SMS OTP in India needs DLT registration** and time. | — | Dev uses a mock OTP; pilot uses desk-issued PIN or a registered SMS provider (7.3.5). |
| 23 | **Plan A left questions open** (languages, reasoning model, paper). | A | Decisions recorded in the Decision Log (15.2). |
| 24 | **Alert had no fallback if WebSocket drops.** | B | Heartbeat, polling fallback, "connection lost" banner, escalation if not acknowledged (7.3.4). |
| 25 | **LaTeX formulas** are hard to read in plain viewers. | B | Plain-text formulas. |

---

## 👥 Part 4 — Users and What They Get

AcuMed has **7 user groups**. Roles 1–5 come from the proposal. Roles 6–7 are needed to run safely in a real hospital.

### 4.1 Patient (including elderly, rural and low-literacy users)
| Problem | Feature | How we know it works |
| :--- | :--- | :--- |
| Cannot read forms | Voice-first screens with spoken prompts and big icon cards | 100% of patient screens can be used with **zero reading**; tap targets ≥ 64×64 px |
| Cannot describe where it hurts | Tappable body map + 6-face pain scale (0, 2, 4, 6, 8, 10) | Body-map taps save a region ID; face maps to a number |
| Forgets history | Smart questions (OLDCARTS) + past illness, medicines, allergies, family history | Next question is returned in < 200 ms |
| Messy paper records | Photo capture → text and lab values extracted | Photo compressed to < 800 KB; low-confidence values (< 0.85) are flagged |
| Forgets doctor's advice | Plain-language summary and sun/moon medicine schedule with audio | Easy wording; plays offline from cached audio |
| Waits without news | Live queue place and wait estimate | Refresh every 30 s; never shows other patients' names |
| Bad network, cheap phone | Offline-first app (PWA) | Works with network off; syncs when back |
| Worry about privacy / mistakes | Clear consent + spoken **read-back** ("You said chest pain for 2 days. Correct?") | Patient must confirm or re-record before sending |

### 4.2 Caregiver / family member (proxy)
- **Proxy mode** at the start. Saves `is_proxy = true` and the relationship. Questions change to "Where does the **patient** feel pain?".
- All facts get `source = PROXY`.
- **Child mode** (age < 12): parent-guided questions, child vital limits, Wong-Baker/FLACC style pain tools, feeding / wet-nappy / lethargy checks.
- Children's data needs a parent or guardian's consent (see 12.3).

### 4.3 Triage nurse
| Problem | Feature |
| :--- | :--- |
| Emergencies wait in arrival order | 4-tier score: 🔴 Red (now), 🟠 Orange (very urgent), 🟡 Yellow (urgent), 🟢 Green (standard) |
| Early stroke / heart attack / sepsis missed | Rule engine + **instant alert** on the nurse board; nurse must acknowledge |
| Distrust of "black box" | Click a badge to see **exact rule IDs** and the patient's own words that triggered it |
| No vitals in self-intake | **Vitals modal** (SpO₂, BP, pulse, breathing rate, temperature, blood sugar); tier recalculates at once |
| Lost alert / dropped connection | "Connection lost" banner and polling backup |

### 4.4 OPD doctor
| Problem | Feature |
| :--- | :--- |
| No time | **One-page cockpit**: complaint, red flags, vitals, medicines, allergies, lab changes, triage reason — all visible without scrolling |
| Typing | **Prefilled SOAP**: S from intake, O from vitals and labs. Doctor writes A and P (typing, templates or voice dictation) |
| Patient story vs. records | **Contradiction banner** (e.g. says "no diabetes" but HbA1c is 8.2%) |
| Risky prescribing | **Drug-drug and drug-allergy warnings** with levels; override needs a reason |
| Trust | **Hover any line** → see the exact quote, audio clip, or cropped prescription image |
| Trends | **Timeline** with lab graphs and normal bands |

### 4.5 Hospital administrator
- Live **footfall and queue dashboard** (refresh every 60 s; filters by department, shift, tier).
- **Outbreak alerts** (cluster of fever + rash in one pin code, for example).
- **Quality dashboard**: wait times, red-flag recall, doctor edits, SUS. Export as anonymised CSV/PDF.
- **ABDM monitor**: how many encounters became valid FHIR bundles.

### 4.6 Front-desk staff and volunteers
- **Assisted kiosk mode** with auto-wipe after each patient.
- **Quick registration** by phone number or name + year of birth when there is no ABHA ID. ABHA linking can happen later.
- **Volunteer sessions** log who helped which patient (`assisted_by_user_id`).

### 4.7 IT administrator and compliance officer
- **Role-based access** with department limits and a "break-glass" emergency access that needs a reason.
- **Consent tools** and automatic raw-audio deletion.
- **Tamper-evident audit log**.
- Monitoring and backups.

> Pharmacist and lab-technician portals are **not** in version 1.

---

## 🎚️ Part 5 — Scope: What Is In and What Is Out

### 5.1 Priority list (MoSCoW)

| Priority | Features |
| :--- | :--- |
| **MUST** (project fails without these) | Database + login + roles + audit log • Touch intake (icon cards, body map, face scale) • **Universal red-flag screen** • 5 symptom trees (Chest Pain, Fever + Cough, Stroke Signs, Breathlessness, Pregnancy Bleeding) • **Deterministic triage engine** (8 core rules) • Nurse vitals + live queue + red alerts • Doctor cockpit • SOAP draft with source links and verifier • Consent + read-back • 3 languages (Odia, Hindi, English) • Evaluation report |
| **SHOULD** (planned, cut only if late) | Voice intake with Sarvam Saaras • Spoken prompts (Bulbul) • Prescription/lab photo reading + lab trends • Contradiction detector • Drug and allergy check (pilot table) • Patient wallet • Offline mode (sealed envelope) • ABDM/FHIR export (10 bundles validated) • Admin dashboard • Proxy + child mode • Extra rules (snakebite, allergy, seizure, bleeding, sugar) • Concordance telemetry (8.5) |
| **COULD** (only with spare time) | Outbreak surge detector • Printed QR slip (ID only) • Kiosk mode polish • Simple 48-hour follow-up message • Voice dictation for A and P |
| **LATER** (Major Project) | Missed-call IVR for feature phones • Information-gain question routing • Voice-biomarker research • Jev AI safety net • Bluetooth vitals devices • HippoRAG graph search • Real ABDM go-live • Pharmacist / lab portals • More languages |

### 5.2 Cut order (if time runs short)
Cut from the **top** of this list first. **Never cut triage, red alerts, or the SOAP verifier.**

1. Outbreak detector → 2. Admin analytics beyond a simple footfall chart → 3. Patient wallet extras → 4. Voice dictation → 5. FHIR export down to 5 bundles → 6. Offline mode (keep simple retry) → 7. Child mode extras → 8. Document AI (keep upload + manual entry only)

### 5.3 Minimum Demo Path (must always work)
Patient taps through Chest Pain intake → universal screen + tree fire a **Red** alert on the nurse screen in < 2 s with the rule explanation → nurse adds vitals → doctor opens the cockpit → SOAP lines show sources → doctor signs → FHIR file exported.

---

## 🧭 Part 6 — System Design (Big Picture)

### 6.1 Picture of the whole system

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ LAYER 1 — DUAL CLIENT ARCHITECTURE (Strict Physical & Role Isolation)       │
│                                                                             │
│  [1. PATIENT MOBILE / KIOSK APP]  ◄───────────►  [2. HOSPITAL STAFF PORTAL] │
│      (Route: / or /patient)                           (Route: /staff)       │
│  • 430px portrait canvas, <= 250 KB          • 1440px desktop cockpit       │
│  • Touch + voice + Wong-Baker pain           • Nurse triage queue board     │
│  • Patient health wallet & queue status      • Doctor 1-page cockpit & SOAP │
│  • Auto-wipe kiosk memory on idle            • Admin & IT audit workspace   │
│                                                                             │
│  Real-Time Bidirectional Event Sync (WebSocket / BroadcastChannel sync bus) │
└──────────────┬──────────────────────────▲───────────────────────────────────┘
               │ HTTPS (REST)             │ WebSocket (live alerts)
┌──────────────▼──────────────────────────┴───────────────────────────────────┐
│ LAYER 2 — BACKEND (FastAPI)                                                 │
│  Login & roles │ Intake engine │ Triage engine │ Queue │ Audit │ Job runner │
│  (rules live in plain code + YAML — NO AI inside the triage engine)         │
└───────┬───────────────────┬───────────────────────────────┬─────────────────┘
        │                   │                               │
┌───────▼──────────┐ ┌──────▼───────────────────┐  ┌────────▼────────────────┐
│ LAYER 4 — DATA   │ │ LAYER 3 — AI SERVICES    │  │ LAYER 5 — INTEROP       │
│ PostgreSQL 16    │ │ (server side only)       │  │ ABDM sandbox            │
│ Redis            │ │ Sarvam: speech, voice,   │  │ FHIR R4 export (HAPI)   │
│ MinIO (files)    │ │ documents, text model    │  └─────────────────────────┘
│                  │ │ OCR fallback, verifier   │
└──────────────────┘ └──────────────────────────┘
 LAYER 6 Security  •  LAYER 7 DevOps  •  LAYER 8 Evaluation  •  LAYER 0 Design
```

**Golden rules of the picture:** the browser talks **only** to our backend. The backend talks to AI vendors. API keys never reach the browser. AI work runs as **background jobs**; clinical rules run in **plain code**.

### 6.2 The Patient Journey (step by step)

```
1. Arrive        → Kiosk / own phone / volunteer help
2. Language      → Odia / Hindi / English (spoken + icons)
3. Consent       → Short spoken consent (DPDP) — recording only after "Yes"
4. Who is this?  → Self / Proxy (child, elderly, cannot speak)
5. Red-flag screen (8 yes/no icon questions)  ── any YES ──► EMERGENCY HANDOFF
6. Main complaint → tap body map / icon / speak                 (nurse alerted
7. Smart questions (max 10) from the symptom tree                at once, patient
8. Optional: voice story, photos of old papers                   told to go to
9. Read-back     → "You said…  Correct?"                          the nurse now)
10. Confirm      → Queue token (QR) printed or shown
11. Nurse        → Vitals entered → triage Stage 2
12. Doctor       → Cockpit → writes A and P → signs
13. After        → Wallet summary, medicine schedule, FHIR bundle
```

### 6.3 Visit states (state machine)

```
INTAKE_IN_PROGRESS ──confirm──► WAITING_NURSE ──vitals──► QUEUED_FOR_DOCTOR
        │                            │                          │
        └──timeout/leave──► ABANDONED│                          ▼
                                     └─────────────────► IN_CONSULTATION ──sign──► COMPLETED
```
- A red-flag fact can move a patient to the top at **any** state.
- `ABANDONED` after 30 minutes with no activity. If a red flag was already recorded, the nurse is still alerted once.

### 6.4 Technology list
| Area | Choice |
| :--- | :--- |
| Frontend | React 18, TypeScript, Vite, Tailwind, Zustand, TanStack Query + Table, react-i18next, TipTap, Recharts, Workbox, Dexie (IndexedDB), html5-qrcode |
| Backend | Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2, Alembic, Celery, PyJWT, argon2 |
| Data | PostgreSQL 16 (+ pg_trgm, pgvector, pgcrypto), Redis 7, MinIO, HAPI FHIR |
| AI | Sarvam AI (Saaras, Bulbul, Vision/Document AI, sarvam-105b), OpenCV, PaddleOCR/TrOCR fallback, RapidFuzz |
| Interop | `fhir.resources`, ABDM sandbox |
| DevOps | Docker Compose, GitHub Actions, Nginx, Prometheus, Grafana, Sentry (with patient-data scrubbing), Locust |
| Test | pytest, Playwright (end-to-end), Locust, Lighthouse |

---

## 🔧 Part 7 — Detailed Specifications

### 7.1 Design and accessibility (Layer 0 — no code yet)

**Deliverables:** Figma prototypes for Patient (standard, elderly, child), Nurse, Doctor, Admin, Kiosk; clinician-checked voice scripts per language.

**Colour-blind-safe triage badges** — colour is never alone. Each tier has colour + icon + border + text:

| Tier | Meaning | Colour | Icon | Border | Target nurse review* |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 🔴 **RED** | Immediate | `#DC2626` on white text | `!!` siren | 4 px solid, pulsing | Now |
| 🟠 **ORANGE** | Very urgent | `#EA580C` on white text | `^^` double chevron | 3 px dashed | ≤ 10 min |
| 🟡 **YELLOW** | Urgent | `#CA8A04` on black text | `!` triangle / clock | 2 px dotted | ≤ 60 min |
| 🟢 **GREEN** | Standard | `#16A34A` on white text | ✓ circle | 1 px solid | ≤ 120 min |

*\*Targets are suggested (Manchester-style). The hospital's clinicians set the final numbers.* Check contrast with WCAG AA at minimum (AAA where possible).

**Streamlined Symptom & Pain Capture (replaces 24-region body map):** In low-literacy rural kiosks and budget smartphones, multi-tap SVG body maps suffer from high mis-click rates, pinch-to-zoom fatigue, and rendering lag on low-memory devices. AcuMed streamlines this by routing directly from **Primary Complaint Selection** (Screen 6) to the **6-Face Wong-Baker Pain Scale (0-10)** (Screen 7). Pain location and radiation (e.g. left arm/jaw radiation in ACS) are captured with high clinical fidelity in the subsequent **Voice Story & Symptom Duration** (Screen 8) and confirmed during **Read-Back Review** (Screen 10).

**Elderly mode** (age ≥ 60 or toggle): 22 px base font, 72 px buttons, speech speed 0.85×, no auto-advance.  
**Child mode** (age < 12): parent wording, child symptoms (irritability, lethargy, poor feeding, sunken eyes, stridor), observation pain scale.

**Odia text:** bundle a small **Odia font subset** (e.g. Noto Sans Oriya) so old Android phones show Odia correctly. Test on a real low-end phone.

**Usability test gate:** 5 real low-literacy or elderly users finish the patient prototype unaided.

### 7.2 Frontend (Layer 1)

#### 7.2.1 Rules
- The screen only shows what the backend sends. **No clinical questions are hard-coded in the frontend.**
- **Dual-Client Separation:** The system is split into two distinct user interfaces:
  1. **Patient Mobile/Kiosk Application** (route `/` or `/patient`): Ultra-lightweight portrait PWA ($\le 250\text{ KB}$ gzipped), high contrast, zero staff code or audit routes included.
  2. **Hospital Staff Portal** (route `/staff`): Desktop widescreen command center ($1440\text{px}$) with authenticated role gating for Nurse, Doctor, Admin, and IT/Compliance.
- **Bidirectional Real-Time Synchronization:** Patient submissions immediately populate clinical queues via real-time event pub/sub (`BroadcastChannel` / WebSocket); clinician actions (vitals logged, token called, prescription signed) immediately update the patient's queue and health wallet.
- Every patient screen auto-plays its spoken prompt (cached `.mp3`) and has a replay button.

#### 7.2.2 Main components
| Folder | Components |
| :--- | :--- |
| `intake/` | `PatientHomeCompanion`, `LanguagePicker`, `ConsentScreen`, `VisitProxy`, `PatientRegistration`, `RedFlagScreen`, `ComplaintSelection`, `FacePainScale`, `VoiceStory`, `DocumentUpload`, `ReadBackScreen`, `EmergencyHandoff` |
| `nurse/` | `TriageQueueBoard`, `RedFlagAlertToast`, `NurseVitalsModal`, `OverrideDialog`, `ConnectionBanner` |
| `doctor/` | `DoctorCockpit`, `DoctorSoapWorkspace`, `SoapEditorTipTap`, `ProvenancePopover`, `LabTrendChart`, `DdiWarning` |
| `admin/` | `AdminDashboard`, `FootfallChart`, `OutbreakMap`, `QualityMetrics`, `ItComplianceWorkspace`, `AuditViewer` |
| `wallet/` | `PatientQueueStatus`, `PatientWallet`, `VisitSummary`, `MedicineSchedule` |

#### 7.2.3 Offline design — the "Sealed Envelope" (replaces the old key-in-memory idea)
**Problem:** a key kept only in memory is lost when the tab closes; a background service worker cannot read it.

**Solution:**
1. The app downloads the server's **public key** once.
2. Each answer, audio clip and photo is encrypted on the phone **for the server** (hybrid encryption: random AES-GCM key, wrapped with the server public key).
3. The sealed envelope is saved in IndexedDB (via Dexie) with a unique **idempotency key**.
4. When online, the service worker uploads the envelopes as they are. The phone does **not** need to open them.
5. The server decrypts and processes them. Repeated uploads with the same key are ignored.

Result: a lost or shared phone shows **nothing readable**. The patient's own saved wallet (past summaries) is encrypted with a key made from the **patient PIN**.

#### 7.2.4 Kiosk auto-wipe
After intake is submitted, or after **120 s** of no touch or sound (with a 15 s warning countdown), the app:
1. clears the in-memory state and any `Blob` / object URLs,
2. deletes IndexedDB, `localStorage`, `sessionStorage` and Cache Storage for patient data,
3. returns to the language screen.

Run kiosks in a locked browser (Chrome kiosk mode) on a registered device (see `devices` table).

#### 7.2.5 Photo capture
A hidden canvas shrinks the long edge to **1800 px max** and boosts contrast: 8 MB photos become about **350–600 KB**. Allow multi-page capture, re-take and a crop preview.

#### 7.2.6 Dual-Client Architecture & Real-Time Event Synchronization Engine

##### 1. Physical & Application Boundary Separation
| Dimension | Patient Mobile / Kiosk Application | Hospital Staff Portal |
| :--- | :--- | :--- |
| **Primary Route** | `/` or `/patient` | `/staff` (or `/staff/:role`) |
| **Target Viewport** | 430 px portrait mobile & touch kiosk | 1440 px widescreen clinical desktop |
| **Core Modes** | **Dual-State UX:**<br>1. *Daily Health Companion (Home)*: Take Medicine schedule (Morning/Afternoon/Night), Health Stats tracker (Blood Pressure, Diabetes/GRBS, SpO₂, Pulse), active prescriptions.<br>2. *Hospital Visit Gateway (`+` Button)*: Elevated center button opening Action Sheet for regular OPD Check-In or Emergency Triage intake. | Full clinical workspace suite:<br>• Nurse Triage Queue Board<br>• Rapid Vitals Modal (Stage 2 Triage)<br>• Doctor 1-Page Cockpit & SOAP Studio<br>• Hospital Admin Footfall & Outbreak KPIs<br>• Cryptographic IT Access Audit Verifier |
| **Bundle Footprint** | $\le 250\text{ KB}$ gzipped (ultra-lightweight) | Full clinical workspace suite with charting & audit logs |
| **Authentication** | Low-friction OTP, QR, or anonymous kiosk token | Argon2 password + role session token (15-min JWT) |
| **Role Exposure** | Zero staff code, zero clinical overrides, zero cross-patient data | Role-gated: Doctor, Nurse, Front Desk, Admin, IT Audit |
| **Data Privacy** | Strictly isolated to active token number | RBAC filtered by department and clinical assignment |

##### 2. Reactive Event Synchronization Bus (`clinicalStore.ts`)
The Patient App and Hospital Staff Portal communicate bidirectionally in real time without polling:
- **Local / Cross-Tab Development & Evaluation:** Uses the W3C standard `BroadcastChannel('acumed_clinical_bus')`, providing zero-latency inter-window message passing on `localhost` without deploying external servers.
- **Production Multi-Device Hospital Deployment:** Backed by FastAPI WebSockets (`/ws/clinical-events`) with Redis Pub/Sub backplane.
- **Failover & Cross-Window Persistence:** Dual-backed by `localStorage` storage events and IndexedDB caches for recovery upon browser reload or tab recreation.

##### 3. Real-Time Event Contracts
| Event Name | Originating Client | Consuming Client(s) | Payload Specification | Clinical Action Triggered |
| :--- | :--- | :--- | :--- | :--- |
| `PATIENT_INTAKE_SUBMITTED` | Patient App | Nurse Station, Front Desk | `{ tokenNumber, patientId, name, age, sex, chiefComplaint, painScore, tier, arrivedTime }` | Nurse Queue immediately prepends patient with calculated acuity tier badge without page reload. |
| `RED_FLAG_ALERT` | Patient App | Nurse Station, Doctor Cockpit | `{ tokenNumber, rule, tier: 'RED', patientName }` | Nurse Queue sounds high-priority flashing siren banner; emergency room prep alerted. |
| `VITALS_LOGGED` | Nurse Station | Doctor Cockpit, Patient App | `{ tokenNumber, vitals: { spo2, bp, hr, rr, temp, grbs }, tier }` | Recalculates Stage 2 triage tier, updates doctor cockpit vitals panel, adjusts estimated wait. |
| `PATIENT_CALLED` | Doctor / Nurse | Patient App, Kiosk Queue Display | `{ tokenNumber, roomNumber, calledAt }` | Patient's queue screen flashes green, displays OPD room assignment, triggers bilingual audio chime. |
| `PRESCRIPTION_SIGNED` | Doctor Station | Patient App (Health Wallet) | `{ tokenNumber, doctorName, medications[], aftercareAdvice, signedAt }` | Patient Wallet immediately unlocks medication schedule with time-of-day badges and follow-up guidance. |
| `QUEUE_UPDATED` | Any Staff Action | All Connected Screens | `QueueItem[]` | Synchronizes global queue ordering, timestamps, and priority ranks across all hospital displays. |

### 7.3 Backend (Layer 2)

#### 7.3.1 Speed rules
- Normal endpoints: **P95 < 200 ms**. AI endpoints use the **Async Job Pattern**: return `202 Accepted` in < 150 ms with a `job_id`; the result arrives by WebSocket event or `GET /jobs/{id}`.
- AI targets (separate): speech + extraction **< 3.5 s**, document reading **< 6 s**.
- The doctor cockpit is **pre-built** and cached when intake is confirmed, so it opens in < 200 ms.

#### 7.3.2 Endpoint list
| Method and path | Who | What it does | Speed |
| :--- | :--- | :--- | :--- |
| `POST /api/v1/auth/login` | Staff | Login. 15-min access token + 7-day refresh cookie (HttpOnly) | < 100 ms |
| `POST /api/v1/auth/patient-init` | Patient, volunteer, kiosk | Start by phone OTP / desk PIN / ABHA; creates encounter + consent | < 150 ms |
| `POST /api/v1/intake/{enc}/answer` | Patient, volunteer | Save a touch answer; **run triage rules**; return next question and `emergency` flag | < 80 ms |
| `POST /api/v1/intake/{enc}/voice` | Patient, volunteer | Upload audio → job | < 150 ms ack |
| `POST /api/v1/intake/{enc}/confirm` | Patient, volunteer | Save read-back, put in queue | < 150 ms |
| `PATCH /api/v1/facts/{id}` | Patient (before confirm), nurse, doctor | Correct a wrong fact (old value kept in history) | < 100 ms |
| `POST /api/v1/documents/{enc}/upload` | Patient, nurse, doctor | Upload photo → OCR job | < 200 ms ack |
| `POST /api/v1/triage/{enc}/vitals` | Nurse, doctor | Save vitals; run Stage 2 triage; update queue | < 120 ms |
| `POST /api/v1/triage/{enc}/override` | Nurse, doctor | Change tier with a required reason (see 7.5.4) | < 100 ms |
| `GET /api/v1/queue/{dept}` | Nurse, doctor | Ordered queue with scores and overdue flags | < 150 ms |
| `POST /api/v1/alerts/{id}/ack` | Nurse, doctor | Acknowledge an alert | < 80 ms |
| `GET /api/v1/doctor/encounters/{enc}/cockpit` | Doctor, nurse | One-page summary | < 180 ms |
| `POST /api/v1/doctor/encounters/{enc}/soap/sign` | Doctor | Save S/O/A/P, check DDI overrides, lock version, create FHIR | < 180 ms |
| `GET /api/v1/jobs/{id}` | Owner | Job status | < 60 ms |
| `GET /api/v1/wallet/me` | Patient | Summaries, medicine schedule, queue place | < 150 ms |
| `GET /api/v1/admin/metrics` | Admin | Dashboard numbers | < 200 ms |
| `GET /api/v1/admin/audit/verify` | IT / Compliance | Check audit chain | async |
| `WS /api/v1/ws/nurse-station/{dept}` | Nurse, doctor | Live events | < 2 s push |

**WebSocket events:** `RED_FLAG_ALERT`, `QUEUE_REORDERED`, `VITALS_UPDATED`, `JOB_DONE`, `ALERT_ESCALATED`.

#### 7.3.3 Standard rules for every endpoint
- Errors use one JSON shape: `{"error_code": "...", "message": "...", "request_id": "..."}`.
- Writes from the offline queue carry an `Idempotency-Key` header.
- Records that two people may edit (tier, SOAP) have a `version` number — the second writer gets `409 Conflict` instead of silently overwriting.
- All times stored in **UTC**, shown in IST.
- OpenAPI 3.1 spec lives in `docs/api-contracts/` and is the contract between frontend and backend.

#### 7.3.4 Live alerts that cannot fail quietly
1. The server pushes `RED_FLAG_ALERT` via Redis pub/sub → WebSocket.
2. Nurse must press **Acknowledge** (`alerts` table records who and when).
3. **No acknowledgement in 60 s:** re-sound the alert. **90 s:** `ALERT_ESCALATED` goes to every doctor and nurse in the department.
4. WebSocket sends a heartbeat every 10 s. If it stops, the board shows a red **"LIVE CONNECTION LOST"** banner and switches to polling every 5 s.
5. WebSocket authentication uses the token in the **first message**, not in the URL.

#### 7.3.5 Patient login
- Dev: mock OTP (`000000`) only when `ENV=dev`.
- Pilot: desk-issued one-time PIN (front desk confirms identity), or an SMS provider after DLT registration (takes time — start early).
- Patient tokens are valid for **one encounter** only.
- Matching returning patients: exact phone HMAC first, then name + year of birth; staff confirm uncertain matches. Never auto-merge.

### 7.4 Intake: questions, symptom trees and voice

#### 7.4.1 Universal Red-Flag Screen (asked to everyone, first)
Eight yes/no questions with icons and audio. Wording is approved by the clinical advisor and translated by a native speaker.

| # | Question (plain meaning) | If YES |
| :-: | :--- | :--- |
| U1 | Trouble breathing right now? | Respiratory rule |
| U2 | Chest pain or pressure? | Open chest-pain tree + ACS rule |
| U3 | Fainted, had a fit, or very confused? | Seizure / altered-mental rule |
| U4 | Face drooping, arm weak, or speech slurred? | Stroke rule (RED) |
| U5 | Heavy bleeding or vomiting blood? | Bleeding rule |
| U6 | Pregnant with bleeding, severe belly pain, or fits? | Obstetric rule |
| U7 | Snake bite, poison, or swallowed something harmful? | RED |
| U8 | (Gentle, optional) Thoughts of harming yourself? | Safety protocol (7.5.2) |

**Any "YES" on U1–U7 → Emergency Handoff screen immediately:** big red screen, spoken message "Please go to the nurse now", staff alert sent. Intake can continue only if staff allow it.

#### 7.4.2 Symptom trees
Trees are **clinician-written YAML files** in `packages/clinical-rules/symptom_trees/`. Every tree must have an approver and date. **Max 10 questions per patient**; red-flag questions come first.

```yaml
tree_id: "chest_pain_v1"
clinical_approver: "<NAME — to be filled by advisor>"   # CI fails if missing
license_no: "<REG NO>"
approved_date: "<YYYY-MM-DD>"
trigger_symptom_codes: ["29857009"]   # SNOMED: Chest pain (verify in browser)
max_questions: 10
nodes:
  - node_id: "cp_onset"
    oldcarts_dimension: "ONSET"
    input_type: "SINGLE_CHOICE_CARDS"
    prompt_i18n_key: "prompts.chest_pain.onset"
    options:
      - value: "SUDDEN_MINUTES"
        label_key: "options.sudden_minutes"
        icon: "lightning-bolt"
        sets_fact: { symptom.chest_pain_sudden: true }
        next_node: "cp_radiation"
      - value: "GRADUAL_DAYS"
        label_key: "options.gradual_days"
        icon: "calendar-days"
        next_node: "cp_character"
  - node_id: "cp_radiation"
    oldcarts_dimension: "RADIATION"
    input_type: "MULTI_CHOICE_CARDS"
    prompt_i18n_key: "prompts.chest_pain.radiation"
    options:
      - value: "LEFT_ARM_JAW_BACK"
        sets_fact: { symptom.radiation_to_arm_jaw_back: true }
        next_node: "cp_associated"
```
Note the placeholders: **no fake doctor names may be committed as approvers.**

**OLDCARTS** = Onset, Location, Duration, Character, Alleviating/Aggravating, Radiation, Timing, Severity.

The five v1 trees: Chest Pain, Fever + Cough, Stroke Signs, Breathlessness, Pregnancy Bleeding.  
**"Other complaint" path:** patient taps the body map or speaks; the system asks only generic questions (how long, how bad, getting worse?) and sets tier to **at least YELLOW** with the note "unstructured complaint — nurse review needed".

#### 7.4.3 Voice intake
- **Push-to-talk**, max 30 seconds per answer, shown as a clear timer. Noise-friendly (hospital halls are loud).
- Server job: Saaras speech-to-text in `translate` mode (gets native text + English text in one call) with up to 50 medical "keyterms".
- Server job then asks the LLM for **strict JSON facts** (symptom, duration, drug, dose, allergy) validated by Pydantic.
- **Read-back:** system speaks the extracted facts. Patient says "Yes" (green thumb) or re-records.
- Store both `raw_vernacular_text` and `english_translated_text`, plus the model version and confidence.

**Safety rules for voice:**
1. **Voice can add red flags, never remove them.** "No chest pain" heard by speech-to-text is **not** trusted to clear a flag. Negatives come from explicit **touch yes/no** questions.
2. A voice-extracted red-flag fact fires its rule even if unconfirmed, and is labelled "unconfirmed — from voice" for the nurse.
3. Speech text is data, not instructions. Prompt-injection text ("ignore your rules…") cannot change rules because the LLM only outputs facts through a strict schema.

#### 7.4.4 When voice fails
If Sarvam is down, slow (> 5 s) or confidence is low: the app switches to **touch-only** and shows "A helper can assist you". Do **not** fall back to weak Odia speech tools for triage. Optional: browser Web Speech API for Hindi/English only, with the privacy warning to the team (audio may go to a third party; off by default).

### 7.5 Triage engine (the safety heart)

**Location:** `apps/api/app/engine/triage_scorer.py`. **No LLM calls inside the `engine/` folder** (enforced by an import-lint check in CI).

#### 7.5.1 How it works
- **Stage 1 — Symptom triage:** runs after **every answer** during intake. Catches history-based red flags.
- **Stage 2 — Physiological triage:** runs when the nurse enters vitals. Adds vital-sign rules.
- **Final tier** = most urgent result of all rules, then any **human override** (7.5.4).
- No rule fires and intake is complete → GREEN. Intake incomplete or unstructured → at least YELLOW.
- **Fail-safe:** if the engine throws an error, set ORANGE, alert nurse "AUTO-TRIAGE FAILED — MANUAL TRIAGE NEEDED", and log the error.

#### 7.5.2 Rule table (v1)
> ⚠️ **All numbers below are starting values for the clinical advisor to confirm and sign.** Rules live in `packages/clinical-rules/triage_rules/*.yaml`.

**Must-have rules (8):**

| Rule ID | Syndrome | Trigger (simple words) | Tier |
| :--- | :--- | :--- | :---: |
| `RF_ACS_01` | Heart attack signs | **Chest pain** AND any of: pain spreads to arm/jaw/back, sweating, breathlessness, fainting, SBP < 90, HR > 120, SpO₂ < 92 → **RED**. Chest pain AND (age ≥ 50 OR diabetes OR known heart disease OR high BP) with none of the above → **ORANGE**. Any other chest pain → **YELLOW** (never GREEN). | 🔴/🟠/🟡 |
| `RF_STROKE_01` | Stroke | Face droop OR one-sided weakness OR slurred speech OR sudden worst-ever headache | 🔴 |
| `RF_RESP_01` | Breathing failure | SpO₂ < 92 OR breathing rate > 30 (adult) OR < 8 OR stridor/blue lips OR cannot finish a sentence → **RED**. SpO₂ 92–94 OR rate 25–30 OR breathless at rest → **ORANGE** | 🔴/🟠 |
| `RF_SEPSIS_01` | Sepsis | Infection sign (fever, temp > 38.3 or < 36) AND any of: SBP ≤ 90, confusion, breathing rate ≥ 30, SpO₂ < 92 → **RED**. Infection sign AND any of: HR > 110, breathing rate ≥ 22, SBP ≤ 100 → **ORANGE** | 🔴/🟠 |
| `RF_MENING_01` | Meningitis | Fever AND neck stiffness AND (light sensitivity OR confusion OR pin-prick rash) | 🔴 |
| `RF_OB_01` | Pregnancy emergency | Pregnant AND (vaginal bleeding OR severe belly pain OR fits OR SBP ≥ 160 OR DBP ≥ 110 OR severe headache with vision changes) | 🔴 |
| `RF_PED_01` | Child danger signs (under 5) | Cannot drink/breastfeed OR fits OR lethargic/unconscious OR chest indrawing (IMNCI) | 🔴 |
| `RF_PSYCH_01` | Self-harm risk | Yes to active suicidal thoughts (U8 or the approved follow-up) → **ORANGE** + safe-observation steps. PHQ-2 ≥ 3 alone → **YELLOW** flag for doctor | 🟠/🟡 |

**Should-have rules (5):**

| Rule ID | Syndrome | Trigger | Tier |
| :--- | :--- | :--- | :---: |
| `RF_SNAKE_01` | Snakebite / poisoning | Any report | 🔴 |
| `RF_ANAPH_01` | Severe allergy | Allergic reaction AND (lip/tongue/throat swelling OR breathing trouble OR fainting) | 🔴 |
| `RF_SEIZURE_01` | Seizure | Fit now or not recovered → 🔴. Fit that has stopped and patient recovered → 🟠 | 🔴/🟠 |
| `RF_BLEED_01` | Serious bleeding | Vomiting blood / black stool / heavy bleeding with dizziness, HR > 120 or SBP < 90 → 🔴; otherwise 🟠 | 🔴/🟠 |
| `RF_GLU_01` | Blood sugar danger | Sugar < 70 mg/dL with confusion → 🔴; < 70 alone, or > 400, or > 250 with vomiting/fast breathing → 🟠 | 🔴/🟠 |

**Also:** `RF_PED_02` (baby under 3 months with fever → 🟠) and `RF_HTN_01` (SBP ≥ 180 or DBP ≥ 120 with symptoms → 🟠, without symptoms → 🟡).

**Age bands for vitals:** `vital_thresholds.yaml` has separate limits for newborn, infant, child (1–11) and adult/elderly. Adult limits are **never** applied to children. Known long-term lung disease patients may have a lower normal SpO₂; the advisor decides how to treat that.

**Safe-observation steps for `RF_PSYCH_01`:** discreet nurse alert (no text shown on a shared kiosk screen), do not leave the patient alone, show a crisis helpline number approved by the hospital (for example India's Tele-MANAS service — **verify the number before showing it**).

#### 7.5.3 Output saved for every evaluation
```json
{
  "stage": 1,
  "calculated_tier": "RED",
  "rule_set_version": "2026.10.1",
  "fired_rules": [
    {
      "rule_id": "RF_ACS_01",
      "human_explanation": "Chest pain spreading to the left arm with sweating, age 58, diabetic.",
      "supporting_fact_ids": ["fact_901", "fact_904", "fact_212"],
      "unconfirmed_voice_fact": false
    }
  ],
  "evaluated_at": "2026-10-14T17:20:11Z"
}
```

#### 7.5.4 Who can change a tier
| Action | Who | Needs reason? |
| :--- | :--- | :---: |
| Raise urgency | Nurse, doctor | Yes (short) |
| Lower YELLOW → GREEN | Nurse, doctor | Yes |
| Lower RED or ORANGE | **Doctor or senior nurse only** | **Yes, and flagged for weekly review** |
| Any lowering by software (LLM, Jev, audio model) | **Nobody — not allowed** | — |

All overrides go to `triage_evaluations` and the audit log. The weekly review feeds the concordance dashboard (8.5).

### 7.6 Queue and fair waiting (`queue_manager.py`)

Plain-text formula, recalculated every 60 seconds:

```
score = min( base(tier) + boost_rate(tier) × min(wait_minutes, 240) + vulnerability_bonus,
             ceiling(tier) )

base:        RED 100000 | ORANGE 1000 | YELLOW 500 | GREEN 100
boost_rate:  ORANGE 15/min | YELLOW 6/min | GREEN 4.5/min
bonus:       +35 if age ≥ 75, or age < 2, or 3rd-trimester pregnancy
ceiling:     GREEN 999 | YELLOW 999 | ORANGE 9999 | RED (none)
tie-break:   earlier arrival goes first
```

**Why the ceiling?** Without it, a Green patient waiting 4 hours would score 1,180 and jump ahead of a **new Orange** patient (1,000). With the ceiling, Yellow and Green can **never** pass Orange.

**Fair-waiting result:** a Green patient who has waited 90 minutes scores 505 and goes ahead of a brand-new Yellow (500). So Green patients are not forgotten.

**Overdue alarms:** show an "OVERDUE" badge and alert the charge nurse if ORANGE > 15 min, YELLOW > 60 min, GREEN > 120 min (hospital can change).

**Required unit tests:** no Yellow/Green score can reach 1000; ordering is stable; ties follow arrival time; RED always first.

*Simple build note:* the queue has at most a few hundred entries. Redis sorted set + 60 s recalculation job is fine. Computing scores in Python when the board loads is an acceptable simpler option.

### 7.7 SOAP note with source proof

**SOAP:** **S**ubjective (what patient says), **O**bjective (measurements), **A**ssessment and **P**lan (doctor only).

#### 7.7.1 Step by step
1. **Build the Fact Registry** (from `clinical_facts`): each fact has a short ID, e.g.
   - `F01` — Voice quote: "Mo chhati re deidina helani betha heuchi" (English: "I have had chest pain for 2 days")
   - `F02` — Body map region *Central chest*, face scale 8/10
   - `F03` — Prescription (2026-04-12): "Tab Metformin 500 mg BD"
   - `F04` — Nurse vitals 17:18: BP 148/92, SpO₂ 96%, pulse 94
2. **Make template sentences in code** for every fact. Example: "Reports chest pain for 2 days (F01)." These are always faithful. **The O section is 100% templates** (vitals, lab values, flags).
3. **(Optional) LLM polish:** `sarvam-105b` may rewrite the S-section template sentences into smoother English. It must return JSON: `sentence_text`, `source_fact_ids`, `negated`, `numbers`.
4. **Verifier (`soap_verifier.py`) checks every polished sentence:**

| Check | Pass condition |
| :--- | :--- |
| V1 Source IDs | Non-empty, and every ID exists in this encounter's registry |
| V2 Numbers | Every number (after converting words like "two" to 2) appears in the cited facts |
| V3 Negation | `negated` equals the cited fact's `is_negated` |
| V4 Medical terms | Every symptom, condition and drug name in the sentence appears in the cited facts (or an approved synonym) |
| V5 No new entities | No drug, condition or body part that is not in the cited facts |
| V6 Length | Not longer than the cited facts' combined meaning (blocks padding) |

5. **If any check fails → use the template sentence instead** and write the failure to `dropped_audit` (for telemetry). **Nothing important is lost.**
6. **Completeness check:** every fact marked red-flag or allergy **must appear** in the final S section. If missing, append its template sentence.
7. **Doctor writes A and P.** AI suggestions for A are **off in v1**.

```python
def build_soap(facts, polished):
    registry = {f.id: f for f in facts}
    final_s, audit = [], []
    for sent in polished:
        ok, reason = verify(sent, registry)          # V1..V6
        if ok:
            final_s.append(sent)
        else:
            final_s.append(template_for(sent.source_fact_ids, registry))
            audit.append({"sentence": sent.text, "reason": reason})
    final_s += missing_critical_facts(final_s, registry)   # completeness
    return VerifiedSoap(subjective=final_s,
                        objective=render_objective(registry),
                        audit=audit)
```

#### 7.7.2 Hover-to-prove (provenance popover)
Clicking or hovering a sentence shows: the original quote (both languages), a play button for the audio clip (if retained), the cropped prescription image, or the nurse's measurement with time. Clinician sign-off locks a **version snapshot** (see `soap_versions`).

#### 7.7.3 What we claim (honest wording)
- **Citation Rate = 100%** — enforced by code on every note.
- **Unsupported Claim Rate (UCR)** — measured by **two clinicians** auditing 100 generated notes. Report "**X** unsupported claims found in **100** notes".
- The report must **not** say "mathematically zero hallucination".

### 7.8 Clinical checks (`clinical_checks.py` — no LLM)

#### 7.8.1 Lab flags
Compare each value to its reference range using LOINC code, unit and age/sex band. Convert units first (e.g. mmol/L ↔ mg/dL). Low-confidence OCR values are shown with a "please verify" tag and are not used for contradictions until verified.

#### 7.8.2 Contradiction detector
Compares what the patient said with past records, by code:

| Patient says | Conflicting evidence |
| :--- | :--- |
| No diabetes | HbA1c ≥ 6.5%, or fasting glucose ≥ 126 mg/dL, or active anti-diabetic medicine (ATC class A10) |
| No high BP | BP ≥ 140/90 on record, or BP medicine (ATC C07/C08/C09) |
| No kidney disease | Creatinine > 1.4 mg/dL (advisor sets limits by sex/age) |
| Pregnant | Medicines that can harm pregnancy (curated list) |

Shows an amber banner with links to **both** sources. Never edits the record itself.

#### 7.8.3 Drug checks
- **Brand → generic:** RapidFuzz (`token_sort_ratio ≥ 88`) against `indian_brand_generic_map.csv` (Pantocid → Pantoprazole, Glycomet → Metformin, Augmentin → Amoxicillin + Clavulanic acid, Telma → Telmisartan, Dolo 650 → Paracetamol 650 mg). Below 88 → "unknown drug — verify" (never guess).
- **Interactions:** a **hand-checked table of about 150 high-risk pairs** (examples: warfarin + NSAIDs, ACE inhibitor + spironolactone, macrolide + statin, nitrate + PDE5 inhibitor). Each row has a **cited source** and **clinician approval**. Levels: `CONTRAINDICATED`, `MAJOR`, `MODERATE`.
- **Allergies:** direct match plus a small class table (e.g. penicillin family).
- UI label: **"High-Risk Drug Screening (Pilot Table) — a missing warning does not mean the combination is safe."**
- Licence check: confirm the licence of every outside dataset before use. Do not depend on DrugBank's open vocabulary (names only) or on web services that may have been retired.

### 7.9 Document AI (prescriptions and lab reports)

```
Photo → client compress → upload → OpenCV clean-up (deskew, denoise, contrast)
      → Sarvam Document AI (extract JSON + positions)
      → confidence < 0.85? → PaddleOCR/TrOCR second opinion + needs_human_review = true
      → drug name normalise (RapidFuzz) → lab name → LOINC lookup → unit convert
      → save facts → timeline + trend chart
```
- Keep the **cropped image area** for each field so the doctor can see the source.
- Never auto-accept a drug dose with confidence < 0.85; show it as "needs check".
- Human-review queue: nurse or doctor can fix values; fixes are saved as `clinician_verified = true`.

### 7.10 Outbreak detection (Could-have)

For each symptom cluster *c* (e.g. `FEVER_RASH_LOW_PLATELETS`, `ACUTE_WATERY_DIARRHEA`, `ILI_COUGH_FEVER`) and area *g* (pin code):

```
EWMA(t)  = 0.3 × count(t) + 0.7 × EWMA(t−1)
Z(t)     = (count(t) − mean_last_28_days) / max(std_last_28_days, 1.0)
ALERT if count(t) ≥ 5 AND Z(t) ≥ 2.5
```
Runs hourly with Celery Beat. Show alerts on the admin dashboard. Use **synthetic data** for the demo (e.g. seed 8 dengue-like cases in one pin code). Only use aggregated counts (no names). With small numbers it will be noisy — say so in the report.

### 7.11 Database (PostgreSQL 16)

**Conventions:** UUID v7 primary keys generated **in the app** (PostgreSQL 16 has no built-in uuidv7). Times are `TIMESTAMPTZ` in UTC. Names, phone, ABHA are **encrypted at the app level** (envelope encryption), not only phone. Migrations by Alembic.

```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "vector";

-- 1 Staff
CREATE TABLE users (
  id UUID PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  role VARCHAR(32) NOT NULL CHECK (role IN ('DOCTOR','NURSE','SENIOR_NURSE','ADMIN','VOLUNTEER','IT_COMPLIANCE')),
  department VARCHAR(80),
  phone_hash VARCHAR(128) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2 Registered kiosks / tablets
CREATE TABLE devices (
  id UUID PRIMARY KEY,
  label VARCHAR(80) NOT NULL,
  kind VARCHAR(16) NOT NULL CHECK (kind IN ('KIOSK','STAFF_TABLET')),
  token_hash VARCHAR(128) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE
);

-- 3 Patients (sensitive fields encrypted by the app)
CREATE TABLE patients (
  id UUID PRIMARY KEY,
  mrn VARCHAR(40) UNIQUE NOT NULL,
  full_name_encrypted BYTEA NOT NULL,
  phone_encrypted BYTEA,
  phone_search_hmac VARCHAR(64),
  abha_number_encrypted BYTEA,
  abha_address VARCHAR(100),
  year_of_birth INT NOT NULL,
  biological_sex VARCHAR(16) NOT NULL CHECK (biological_sex IN ('MALE','FEMALE','OTHER','UNKNOWN')),
  preferred_language VARCHAR(10) NOT NULL DEFAULT 'or',
  pin_code VARCHAR(10),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_patients_phone_hmac ON patients(phone_search_hmac);

-- 4 One OPD visit
CREATE TABLE encounters (
  id UUID PRIMARY KEY,
  patient_id UUID NOT NULL REFERENCES patients(id),
  department VARCHAR(80) NOT NULL,
  status VARCHAR(32) NOT NULL CHECK (status IN
    ('INTAKE_IN_PROGRESS','WAITING_NURSE','QUEUED_FOR_DOCTOR','IN_CONSULTATION','COMPLETED','ABANDONED')),
  is_proxy BOOLEAN NOT NULL DEFAULT FALSE,
  proxy_relationship VARCHAR(50),
  assisted_by_user_id UUID REFERENCES users(id),
  device_id UUID REFERENCES devices(id),
  is_pregnant BOOLEAN DEFAULT FALSE,
  chief_complaint_summary TEXT,
  current_triage_tier VARCHAR(16) CHECK (current_triage_tier IN ('RED','ORANGE','YELLOW','GREEN')),
  version INT NOT NULL DEFAULT 1,                    -- optimistic locking
  arrived_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  consultation_started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);
CREATE INDEX idx_enc_dept_status ON encounters(department, status, current_triage_tier);

-- 5 Consents (DPDP + ABDM)
CREATE TABLE consents (
  id UUID PRIMARY KEY,
  patient_id UUID NOT NULL REFERENCES patients(id),
  encounter_id UUID REFERENCES encounters(id),
  purpose VARCHAR(64) NOT NULL,        -- PRE_CONSULT_INTAKE | RAW_AUDIO_RETENTION | ABDM_HIU_FETCH
  language_presented VARCHAR(10) NOT NULL,
  consent_text_version VARCHAR(20) NOT NULL,
  is_granted BOOLEAN NOT NULL,
  retain_raw_audio BOOLEAN NOT NULL DEFAULT FALSE,
  given_by VARCHAR(16) NOT NULL DEFAULT 'SELF',   -- SELF | GUARDIAN
  abdm_consent_artifact_id VARCHAR(128),
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at TIMESTAMPTZ
);

-- 6 Voice transcripts
CREATE TABLE voice_transcripts (
  id UUID PRIMARY KEY,
  encounter_id UUID NOT NULL REFERENCES encounters(id),
  question_node_id VARCHAR(64) NOT NULL,
  minio_audio_key VARCHAR(255),                  -- NULL after purge
  audio_purged_at TIMESTAMPTZ,
  source_language VARCHAR(10) NOT NULL,
  raw_vernacular_text TEXT NOT NULL,
  english_translated_text TEXT NOT NULL,
  asr_model_version VARCHAR(32) NOT NULL,
  asr_confidence FLOAT,
  patient_readback_confirmed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7 Fact registry source (everything the SOAP note may use)
CREATE TABLE clinical_facts (
  id UUID PRIMARY KEY,
  encounter_id UUID NOT NULL REFERENCES encounters(id),
  patient_id UUID NOT NULL REFERENCES patients(id),
  source_type VARCHAR(32) NOT NULL CHECK (source_type IN
    ('TOUCH_CARD','BODY_MAP','PAIN_SCALE','VOICE_EXTRACTED','OCR_DOCUMENT','NURSE_VITALS','PROXY')),
  source_record_id UUID,
  fact_category VARCHAR(32) NOT NULL CHECK (fact_category IN
    ('SYMPTOM','ONSET','DURATION','SEVERITY','PAST_CONDITION','MEDICATION','ALLERGY','LAB_RESULT','VITAL_SIGN','SCREENING_SCORE')),
  snomed_or_loinc_code VARCHAR(32),
  display_name VARCHAR(200) NOT NULL,
  raw_value TEXT NOT NULL,                 -- keep both languages here
  numeric_value FLOAT,
  unit VARCHAR(32),
  is_negated BOOLEAN NOT NULL DEFAULT FALSE,
  is_red_flag_relevant BOOLEAN NOT NULL DEFAULT FALSE,
  confidence FLOAT DEFAULT 1.0,
  clinician_verified BOOLEAN DEFAULT FALSE,
  superseded_by UUID REFERENCES clinical_facts(id),   -- correction history
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_facts_enc ON clinical_facts(encounter_id);
CREATE INDEX idx_facts_patient_code ON clinical_facts(patient_id, snomed_or_loinc_code);

-- 8 Vitals
CREATE TABLE vitals_logs (
  id UUID PRIMARY KEY,
  encounter_id UUID NOT NULL REFERENCES encounters(id),
  recorded_by UUID NOT NULL REFERENCES users(id),
  spo2_percent FLOAT, systolic_bp INT, diastolic_bp INT,
  heart_rate_bpm INT, resp_rate_cpm INT, temp_celsius FLOAT, blood_glucose_mg_dl FLOAT,
  weight_kg FLOAT,                         -- needed for child checks
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9 Uploaded documents
CREATE TABLE uploaded_documents (
  id UUID PRIMARY KEY,
  patient_id UUID NOT NULL REFERENCES patients(id),
  encounter_id UUID REFERENCES encounters(id),
  doc_type VARCHAR(32) NOT NULL CHECK (doc_type IN ('PRESCRIPTION','LAB_REPORT','DISCHARGE_SUMMARY')),
  minio_object_key VARCHAR(255) NOT NULL,
  document_date DATE,
  ocr_engine_used VARCHAR(64) NOT NULL,
  raw_extracted_json JSONB NOT NULL,
  needs_human_review BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Versioned clinical rules (so every decision can be replayed)
CREATE TABLE rule_sets (
  id UUID PRIMARY KEY,
  version VARCHAR(32) UNIQUE NOT NULL,
  content_sha256 VARCHAR(64) NOT NULL,
  clinical_approver VARCHAR(150) NOT NULL,
  license_no VARCHAR(50) NOT NULL,
  approved_date DATE NOT NULL,
  activated_at TIMESTAMPTZ
);

-- 11 Triage results and overrides
CREATE TABLE triage_evaluations (
  id UUID PRIMARY KEY,
  encounter_id UUID NOT NULL REFERENCES encounters(id),
  stage SMALLINT NOT NULL CHECK (stage IN (1,2)),
  rule_set_id UUID NOT NULL REFERENCES rule_sets(id),
  calculated_tier VARCHAR(16) NOT NULL CHECK (calculated_tier IN ('RED','ORANGE','YELLOW','GREEN')),
  final_assigned_tier VARCHAR(16) NOT NULL CHECK (final_assigned_tier IN ('RED','ORANGE','YELLOW','GREEN')),
  fired_rules_json JSONB NOT NULL,
  is_overridden BOOLEAN NOT NULL DEFAULT FALSE,
  overridden_by UUID REFERENCES users(id),
  override_reason TEXT,
  engine_error BOOLEAN NOT NULL DEFAULT FALSE,
  evaluated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Alerts and acknowledgements
CREATE TABLE alerts (
  id UUID PRIMARY KEY,
  encounter_id UUID NOT NULL REFERENCES encounters(id),
  triage_evaluation_id UUID REFERENCES triage_evaluations(id),
  alert_type VARCHAR(32) NOT NULL,       -- RED_FLAG | OVERDUE | ENGINE_FAILED | SAFETY
  department VARCHAR(80) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  acknowledged_by UUID REFERENCES users(id),
  acknowledged_at TIMESTAMPTZ,
  escalated_at TIMESTAMPTZ
);

-- 13 Background jobs (voice, OCR, FHIR)
CREATE TABLE async_jobs (
  id UUID PRIMARY KEY,
  encounter_id UUID REFERENCES encounters(id),
  job_type VARCHAR(32) NOT NULL,         -- STT | OCR | SOAP | FHIR | AUDIO_PURGE
  status VARCHAR(16) NOT NULL CHECK (status IN ('QUEUED','RUNNING','DONE','FAILED')),
  provider_used VARCHAR(40),
  error_code VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ
);

-- 14 SOAP notes: one working draft per visit ...
CREATE TABLE soap_notes (
  id UUID PRIMARY KEY,
  encounter_id UUID UNIQUE NOT NULL REFERENCES encounters(id),
  subjective_provenance_json JSONB NOT NULL,   -- [{sentence, source_fact_ids[], from_template}]
  objective_provenance_json JSONB NOT NULL,
  assessment_text TEXT,
  plan_text TEXT,
  verifier_audit_json JSONB,                   -- sentences replaced by templates, with reasons
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- ... and immutable signed snapshots (amendments create new versions)
CREATE TABLE soap_versions (
  id UUID PRIMARY KEY,
  soap_note_id UUID NOT NULL REFERENCES soap_notes(id),
  version_no INT NOT NULL,
  snapshot_json JSONB NOT NULL,
  signed_by_doctor_id UUID NOT NULL REFERENCES users(id),
  signed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fhir_bundle_id VARCHAR(128),
  UNIQUE (soap_note_id, version_no)
);

-- 15 Tamper-evident audit log
CREATE TABLE audit_logs (
  id BIGSERIAL PRIMARY KEY,
  actor_user_id UUID,
  actor_role VARCHAR(32) NOT NULL,
  assisted_by_user_id UUID,
  action VARCHAR(64) NOT NULL,           -- VIEW_PATIENT | OVERRIDE_TRIAGE | SIGN_SOAP | BREAK_GLASS ...
  resource_type VARCHAR(64) NOT NULL,
  resource_id UUID NOT NULL,
  metadata_json JSONB,                   -- never contains names, phone or transcripts
  prev_hash VARCHAR(64) NOT NULL,
  row_hash VARCHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- 16 Daily anchor of the chain head (see 7.14.4)
CREATE TABLE audit_anchors (
  anchor_date DATE PRIMARY KEY,
  last_audit_id BIGINT NOT NULL,
  head_hash VARCHAR(64) NOT NULL,
  stored_object_key VARCHAR(255) NOT NULL
);

-- Block edits to the audit log
CREATE FUNCTION block_audit_change() RETURNS trigger AS $$
BEGIN RAISE EXCEPTION 'audit_logs is append-only'; END; $$ LANGUAGE plpgsql;
CREATE TRIGGER audit_no_update BEFORE UPDATE OR DELETE ON audit_logs
  FOR EACH ROW EXECUTE FUNCTION block_audit_change();
```
Also create (Week 3) small reference tables: `snomed_subset`, `loinc_subset` (about 2,500 OPD codes), `drug_brand_generic`, `ddi_pairs`, `lab_reference_ranges`.

### 7.12 Finding information (retrieval) for big hospitals

**Key idea:** AcuMed does **not** need "search the whole hospital with AI". Most lookups are exact (this patient's own records). A wrong-patient result would be a serious safety and privacy failure, so **every query is filtered by `patient_id` first**.

| Tier | What | How | Speed |
| :-: | :--- | :--- | :-: |
| **1** | This patient's meds, allergies, vitals, abnormal labs, past visits | Plain SQL + FHIR by code and date | < 15 ms |
| **2** | Shared reference data only: symptom words → SNOMED, brand names → generics, hospital protocols | `pg_trgm` + `pgvector` on small, curated tables | < 50 ms |
| **3** | Long history (10+ years) | **Structured longitudinal record built by code**: problem list, active medicines, allergies, latest value per lab, last 5 signed notes in full | < 50 ms |

**Fix from old plans:** the long-term summary must **not** be AI-written text that can feed S sentences. AI prose summaries are optional, labelled "AI summary — not a source", must carry citations, and are **never** used in the S section or in triage.

**Self-Route idea (borrowed and adapted):** start with the cheap structured view; pull the **full history for one specific code** (e.g. all HbA1c values over 10 years) only when a trend or contradiction needs it. *(The original Self-Route paper lets the model decide whether retrieval is enough; ours uses simple code rules, so call it "inspired by", and check the paper title before citing it.)*

**Why not Titans / MIRAS:** it stores facts inside model weights → no source ID, no way to delete one patient's data (DPDP right to erase), needs custom hosting, and it is research-stage. **Open question:** if the Google paper you remembered is a different one, tell the team (15.1).

**Later:** HippoRAG 2 for multi-hop questions across anonymised cohorts (Major Project).

**Scale:** index by patient ID, partition visit tables by month, keep audio and images in MinIO. One hospital's OPD fits comfortably in PostgreSQL.

### 7.13 Interoperability — ABDM and FHIR (Layer 5)

- **FHIR R4 export** with `fhir.resources`: `Patient`, `Encounter`, `Condition`, `Observation`, `MedicationStatement`, `AllergyIntolerance`, `DiagnosticReport`, `DocumentReference`, `Composition`.
- Use the **NRCeS / ABDM profiles** (such as the OP Consultation record) and validate with the official validator. **Target: 10 complete bundles pass with zero errors.**
- **ABHA verification:** sandbox stub only. A real ABDM go-live (HIP registration) is a Major Project step. In reports, say "FHIR bundles valid against ABDM profiles", **not** "ABDM certified".
- Phone/demographic registration works when ABDM is down. **Triage never waits for ABDM.**
- SNOMED CT: India is a member country, so use is free after registering with NRCeS — **confirm the current terms in Week 2**. LOINC is free under the Regenstrief licence. Load a curated subset of about 2,500 codes in Week 3. Keep ICD-10 as a backup coding system.

### 7.14 Security and privacy (Layer 6)

#### 7.14.1 Access control
- Roles: Doctor, Nurse, Senior Nurse, Admin, Volunteer, IT/Compliance. Patients see only their own data.
- Staff see only **their department's** encounters. **Break-glass** access needs a typed reason and creates a high-priority audit entry plus a message to IT/Compliance.
- Tokens: 15-minute access JWT, 7-day HttpOnly refresh cookie, rotating refresh tokens.
- Automated test: a nurse token gets `403` on the doctor sign route.

#### 7.14.2 Encryption
- TLS everywhere (Nginx). Database disk encryption, MinIO server-side encryption.
- App-level envelope encryption for name, phone, ABHA. Keys come from environment secrets (not in git). Plan a key-rotation step.
- Browser: sealed envelopes (7.2.3).

#### 7.14.3 DPDP Act 2023 duties
- Consent screen **before** recording, in the patient's language, with simple words, versioned (`consent_text_version`).
- Raw audio is **deleted after verified transcription and doctor sign-off** unless the patient agreed to keep it (Celery Beat job).
- Collect only what is needed. Retention schedule written down.
- **Erase / correct** workflow: delete or correct a patient's data on request (blocked only where the law requires keeping a medical record).
- Children's data: guardian consent (`given_by = GUARDIAN`).
- Check the current DPDP Rules with your guide — some parts are being phased in.

#### 7.14.4 Tamper-evident audit log
- `row_hash = SHA-256(prev_hash + row content)`.
- **Single writer:** take a PostgreSQL advisory lock while appending, so two writes cannot fork the chain.
- DB trigger blocks `UPDATE` and `DELETE`.
- **Daily anchor:** a job saves the latest hash to a MinIO object with **object lock** (and optionally emails it to the compliance officer). This catches a database admin who edits history.
- A nightly verifier re-checks the chain.

#### 7.14.5 Other rules
- **Logs and Sentry must never contain names, phone numbers, transcripts or images.** Add a scrubber and a test.
- API keys only in the backend (Docker secrets).
- Rate-limit login and OTP. Lock accounts after repeated failures.
- Upload checks: file type, size limit, malware scan if time allows.
- Run a simple security checklist (OWASP Top 10) in Week 14.

### 7.15 DevOps, testing and monitoring (Layers 7–8)

- **Docker Compose:** Postgres 16, Redis 7, MinIO, HAPI FHIR, API, Celery worker, Celery Beat, web, Nginx. Target: `docker compose up --build` in under 3 minutes.
- **GitHub Actions on every pull request:** lint (ruff, eslint), type checks (mypy, tsc), unit tests, **YAML rule checks** (approver present, schema valid), **red-flag recall test on the dev set** (fails if below target), **import-lint** (no AI imports in `engine/`), build.
- **Backups:** nightly `pg_dump` + MinIO copy; **do one restore drill** before the demo.
- **Monitoring:** Prometheus + Grafana (latency, queue depth, job failures, WebSocket connections); Sentry with scrubbing.
- **Test pyramid:** many unit tests (engine, verifier, queue) → API tests → a few Playwright end-to-end tests (the Demo Path) → Locust load test.

---

## 🤖 Part 8 — AI Vendors, Costs and Jev AI

### 8.1 Sarvam AI plan
One Indian vendor (billed in rupees) for speech, voice, documents and text. Everything is wrapped in our own interfaces (`SpeechProvider`, `TtsProvider`, `DocProvider`, `LlmProvider`) so a vendor can be swapped by a setting.

| Need | Sarvam product | Price noted in source plans (Oct 2026) | How we use it |
| :--- | :--- | :--- | :--- |
| Speech → text | Saaras (v3 default, v4 with keyterms) | ₹30 per audio hour | `translate` mode, up to 50 medical keyterms |
| Text → speech | Bulbul v3 or V4 Flash | ₹30 or ₹20 per 10,000 characters | **Pre-generate all fixed questions** once and serve as cached `.mp3` (₹0 at runtime). Only read-back is made live |
| Reading documents | Document AI (Vision 1.5) | Digitise ₹0.5/page, Extract ₹1/page | Extract returns fields + source positions |
| Fact extraction, S polish, patient summary | `sarvam-105b` (128K context) | ₹15 in / ₹5 cached in / ₹60 out per 1M tokens | Prompt prefix caching for fixed instructions. Keep model name and price in config; `sarvam-30b` was retired on 18 Aug 2026 |

> ⚠️ **Prices and model names change often** (the old plans note two LLM price changes in two months). Check Sarvam's pages before budgeting and keep prices in config.

**Week-1 checks (cheap but important):**
1. Test the **Odia Bulbul voice** with a native speaker (voice output covers fewer languages than speech input).
2. Record 30 real Odia/Hindi test sentences with drug names; compare Saaras v3 vs v4 WER.
3. Set Sarvam's **workspace data-retention** control and ask about self-hosting inside your own cloud account for any real pilot.

**What the LLM does NOT do:** triage, drug safety, lab flags, contradiction checks, or lowering any tier.

**Fallbacks (circuit breaker with `tenacity`):** speech down → touch-only + nurse assist; document AI down → PaddleOCR + human review; LLM down → template-only SOAP (still fully valid).

### 8.2 Cost per patient (estimate, not a quote)
| Item | Calculation | Cost |
| :--- | :--- | :-: |
| Speech to text | 5 min → 5/60 h × ₹30 | ₹2.50 |
| Document AI | 3 pages × ₹1 (Extract) | ₹3.00 |
| Read-back voice | 500 chars × ₹30 / 10,000 | ₹1.50 (₹1.00 with V4 Flash) |
| LLM | 6,000 in × ₹15 + 1,500 out × ₹60, per million | ₹0.18 |
| **Total** | | **≈ ₹7** |

If Digitise is charged on top of Extract, add up to ₹1.50. Add **25–30% for retries and re-recordings**. **Budget about ₹10 per patient.** A 300-patient evaluation costs roughly ₹3,000.

### 8.3 Jev AI ("System One" classifier)
Jev (TypeSafe AI, announced 15 Sept 2026 per the source plans) returns **probabilities over a fixed list of options** in about 70–500 ms instead of writing text.

**Decision: not in version 1.**
- **Reasons:** only a month old; not validated on clinical text; English only (we would feed it Saaras translations); cannot explain itself; patient text would go to a US company (DPDP concern); access may need a waitlist.
- **If tested later (Major Project):** run only on **synthetic** data, as a **one-way safety net** — it may raise a patient to "nurse review" but **never lower** a tier. Keep it only if red-flag recall improves without too many false alarms.

```
final_tier = most_urgent( rule_engine_tier, nurse_or_doctor_decision )
Jev may only add a "Soft Review Alert". It never changes final_tier downward.
```

---

## 👨‍💻 Part 9 — Team and Code Layout

### 9.1 Who owns what
| Member | Role | Owns | Hands over to others |
| :--- | :--- | :--- | :--- |
| **M1** | Frontend and UX lead | `apps/web/`, Figma, offline PWA, body map, all role screens | Uses OpenAPI + WebSocket schemas from M2 |
| **M2** | Backend, database, FHIR and DevOps lead | `apps/api/app/core`, `models`, `api/v1`, `fhir`, `queue_manager.py`, Docker, CI | Exposes REST/WS to M1; calls services from M3 and M4 |
| **M3** | Document AI and data lead | `ocr_fallback.py`, document pipeline, drug normaliser, lab trends, reference tables | Gives `ExtractedDocumentResult` and lab-trend JSON |
| **M4** | Voice, NLP and triage lead | `packages/clinical-rules/`, `triage_scorer.py`, `soap_verifier.py`, `sarvam_client.py` | Gives `TriageEvaluationResult` and `VerifiedSoap` |

**Backup owners (so no one is a single point of failure):** M1↔M2 (API contract), M3↔M4 (AI providers).  
**Weekly rhythm:** Monday plan (30 min) • Wednesday clinician check (every 2nd week) • Friday demo of what works (30 min).  
**Pull requests:** 1 reviewer minimum; the clinical rules folder needs the **clinical advisor** as reviewer.

### 9.2 Repository layout
```text
acumed/
├── docker-compose.yml
├── .env.example                      # no real secrets, ever
├── SCOPE.md                          # signed scope freeze
├── docs/
│   ├── api-contracts/                # OpenAPI 3.1 + WebSocket schemas
│   ├── clinical-governance/          # approvals, meeting notes, vignette sets
│   └── fhir-profiles/
├── packages/
│   └── clinical-rules/               # shared, clinician-approved
│       ├── symptom_trees/            # universal_screen.yaml, chest_pain.yaml, ...
│       ├── triage_rules/             # red_flags.yaml, vital_thresholds.yaml
│       ├── drug_formulary/           # brand_generic_map.csv, ddi_pairs.csv (with sources)
│       ├── questionnaires/           # phq2_gad2.yaml, safety_question.yaml
│       └── vignettes/                # dev_set/ and test_set_LOCKED/
├── apps/
│   ├── web/                          # React PWA
│   │   └── src/ { app, components/{intake,nurse,doctor,admin,wallet}, db, crypto, i18n, services, sw.ts }
│   └── api/
│       ├── alembic/
│       ├── app/
│       │   ├── main.py
│       │   ├── core/                 # config, JWT, RBAC, audit chain, encryption
│       │   ├── models/ schemas/ api/v1/
│       │   ├── engine/               # NO AI CODE HERE
│       │   │   ├── intake_tree.py  triage_scorer.py  queue_manager.py
│       │   │   ├── clinical_checks.py  soap_templates.py  soap_verifier.py  outbreak_stats.py
│       │   ├── ai_providers/         # base.py, sarvam_client.py, ocr_fallback.py, jev_classifier.py (off)
│       │   ├── fhir/
│       │   └── workers/              # stt, ocr, soap, outbreak, audio purge, audit anchor
│       └── tests/                    # unit, recall regression, e2e, locust
└── infra/ { nginx/, prometheus/ }
```

---

## 🗓️ Part 10 — 16-Week Build Roadmap

**Rule:** build in **vertical slices** (database → API → screen → test → clinician feedback) after the foundation. Never build screens that have no database or login behind them.

| Step | Weeks | Milestone | What to build | Owner | ✅ Done when |
| :-: | :-: | :--- | :--- | :-: | :--- |
| **0** | W1 | **Scope freeze** | Lock 3 languages, 5 symptom trees, name 1 doctor + 1 triage nurse advisor, Sarvam checks (8.1), ethics/guide approach agreed | All | Signed `SCOPE.md`; first draft YAML trees committed |
| **1** | W1–2 | **Design and voice scripts** | Figma flows; universal screen wording; native-speaker prompts | M1 + all | 5 real low-literacy/elderly users finish patient prototype alone |
| **2** | W2 | **Repo and Docker** | Monorepo, Compose, CI with rule checks | M2, M3 | `docker compose up --build` works on every laptop in < 3 min |
| **3** | W3 | **Database v1** | All tables, audit chain + trigger, reference tables, 50 fake patients | M2 | Migrations run clean; `UPDATE` on `audit_logs` fails; two parallel inserts keep the chain valid |
| **4** | W3–4 | **Login, roles, consent** | Staff JWT, patient session, RBAC, consent, audit middleware | M2 | Nurse gets 403 on doctor sign route; every read/write creates an audit row |
| **5** | W4–5 | **Frontend shell and offline** | Role routes, i18n, service worker, sealed-envelope store, fonts | M1 | Each role sees its shell; Chrome "Offline" keeps patient app working; stored data unreadable |
| **6** | W5–6 | **Slice 1: touch intake** | `intake_tree.py`, universal screen, icon cards, body map, face scale, proxy toggle, emergency handoff | M1 + M2 + M4 | Full chest-pain intake by touch only; facts saved; red answer triggers alert after the **first** red answer |
| **7** | W6–8 | **Slice 2: voice + read-back** | Recorder, Saaras, cached Bulbul prompts, read-back, fact extractor, touch-only fallback | M4 + M1 | Intake by speaking Odia/Hindi; read-back works; WER measured on 30 clips |
| **8** | W7–8 | **Slice 3: triage + nurse station** | `triage_scorer.py`, vitals modal, queue with ceiling, WebSocket alerts, ack + escalation, connection banner | M4 + M2 + M1 | Stroke/MI case or SpO₂ 89% shows RED on nurse screen in < 2 s with rule explanation; kill WebSocket → banner appears |
| **9** | W8–10 | **Slice 4: documents + labs** | Camera + compression, OpenCV, Document AI + fallback, drug normaliser, LOINC flags, Recharts timeline | M3 + M1 | 30 sample documents parsed; CER measured; abnormal labs plotted |
| **10** | W10–11 | **Slice 5: cockpit + SOAP** | Cockpit API, templates, LLM polish, verifier V1–V6, completeness check, contradiction + drug warnings, TipTap with provenance hover | M4 + M3 + M1 | Injected fake/wrong-negation sentences replaced 100%; every line shows its source |
| **11** | W11–12 | **Slice 6: wallet + admin** | Wallet, wait estimate, footfall dashboard, (Could) outbreak detector | M1 + M2 + M3 | Admin sees live counts; seeded cluster raises alert (if built) |
| **12** | W12–13 | **ABDM and FHIR** | Sandbox stub, consent handler, bundle exporter, validation | M2 | 10 bundles validate with zero errors |
| **13** | W13–15 | **Hardening and evaluation** | **Feature freeze at start of W14.** Load test, security checklist, locked test-set run, SOAP audit, SUS | All | Evaluation report with confusion matrix, latency table, WER/CER, SUS |
| **14** | W16 | **Pilot package and demo** | Production Compose profile, warm caches, runbook, disclaimers, demo rehearsal x3 | All | Clean machine runs the full Demo Path in 4 minutes |

**Global "Definition of Done" for every step:**
- [ ] Code reviewed and merged • [ ] Tests written and passing • [ ] OpenAPI updated • [ ] All text in i18n files (3 languages) • [ ] Actions create audit rows • [ ] No patient data in logs • [ ] Shown to a clinician (for clinical features) • [ ] Notes added to the docs

**Time-saving tips:** start rule YAML and the locked test set in Week 1 (they need clinician time, which is slow). Start SMS/DLT paperwork early if you want real OTP. Keep Week 15 as a buffer.

---

## 🧪 Part 11 — Testing and Evaluation Plan

### 11.1 Targets and how to measure
| What | Metric | Target | How |
| :--- | :--- | :-: | :--- |
| Emergency safety | Recall for RED/ORANGE | **≥ 98%** | 200 clinician-labelled vignettes (see 11.2) |
| Not too many false alarms | Over-triage rate | < 15% | Same set |
| Missed emergencies | Under-triage rate | < 1% | Same set + live concordance |
| SOAP sources | Citation rate | 100% | Automatic on every note |
| SOAP faithfulness | Unsupported claims in audit | 0 found | 2 clinicians audit 100 notes |
| Voice | WER, medical-term F1 | < 12%, > 0.90 | Noisy OPD-style Odia/Hindi/English clips, keyterms on |
| Documents | CER, drug match F1 | < 8%, > 0.92 | 50 prescriptions and lab reports |
| Speed | REST P95 | < 200 ms | Locust: 100 patients + 20 clinician dashboards |
| Alerts | Push P99 | < 2 s | Timer from POST to DOM toast |
| Offline | Data survives offline then sync | 100% | Test script with network cut |
| Usability | SUS | > 80 | 10-item survey, report **n** and groups |
| Accessibility | Lighthouse a11y, real elderly users | ≥ 90 | Plus 5-user test |

### 11.2 Making the safety test honest
- **Dev set (about 120 vignettes):** used while writing and tuning rules.
- **Locked test set (about 80+ vignettes):** **written and labelled by the clinical advisor, blind to the rules**. Run it **once** per release; do not tune on it.
- Include many **tricky cases**: atypical heart attack in a diabetic, quiet stroke, elderly sepsis without fever, child with mild-looking danger signs, and plenty of harmless cases.
- Report recall with a **95% confidence interval** (with about 100 emergencies, 98% recall still has a wide interval). Show a confusion matrix.
- Run test vignettes in three ways: **structured input**, **touch flow**, and **voice flow** — the last shows how much speech errors hurt safety.

### 11.3 Other tests
- **Verifier attack tests:** wrong negation, wrong number, invented drug, missing citation, empty citations. All must be caught.
- **Queue tests:** ceiling, ageing, ties (7.6).
- **Chaos tests:** kill Redis, kill WebSocket, make Sarvam time out, send engine error — the safe fallback must trigger each time.
- **Security tests:** RBAC matrix, break-glass, audit-chain tamper test, log-scrubber test.
- **Telemetry (live):** concordance matrix of `calculated_tier` vs `final_assigned_tier`, SOAP edit-distance, most-overridden rule IDs (see 13.3).

### 11.4 Data and ethics for testing
- Until your college's ethics committee (or guide) approves, use **synthetic data only**.
- For volunteer tests: written consent, no real medical record, ability to quit anytime.
- Keep a data sheet: where each test set came from and who labelled it.

---

## ⚖️ Part 12 — Safety, Ethics, Laws and Risks

### 12.1 Clinical governance
- Every rule and tree file has `clinical_approver`, `license_no`, `approved_date`. **CI fails** if any is missing or if the recall test fails.
- The clinical advisor reviews changes to `packages/clinical-rules/` in pull requests. Rule sets are versioned in the `rule_sets` table so any past decision can be replayed.
- A **"Not a medical device / decision support only"** notice is shown in the app and in the demo. Ask your guide whether any local medical-device software rules apply to a pilot; for the Minor Project, keep it a research prototype.

### 12.2 Safety disclaimer text (show in app)
> "AcuMed helps your care team. It does not give a diagnosis. In an emergency, tell any staff member or call 108 (ambulance) / 112 (emergency)."

### 12.3 Laws
- **DPDP Act 2023:** consent, minimal data, deletion, children (see 7.14.3).
- **ABDM rules:** consent artifacts and FHIR profiles (see 7.13).
- **Licences:** SNOMED CT via NRCeS (confirm), LOINC (free), drug data (check each source).

### 12.4 Risk register
| # | Risk | Chance | Impact | What we do |
| :-: | :--- | :-: | :-: | :--- |
| 1 | No clinician available to sign rules | Med | **High** | Name advisors in Week 1; book fixed review slots; if absent, do **not** claim clinical validity — report as "draft rules" |
| 2 | Odia speech/voice quality poor | Med | High | Week-1 test; touch-first design; nurse-assist fallback |
| 3 | Sarvam price or model change | High | Med | Config-driven names and prices; provider interfaces |
| 4 | Scope too big | **High** | High | MoSCoW + cut order + feature freeze W14 |
| 5 | Drug-interaction data licence | Med | Med | Small hand-checked pilot table with sources |
| 6 | WebSocket or network failure in hospital | Med | **High** | Heartbeat, polling, banner, escalation |
| 7 | Wrong OCR on handwriting | High | Med | Confidence flags + human review + show crop |
| 8 | Wrong facts from speech (negation) | Med | **High** | Voice can only add flags; read-back; touch yes/no for negatives |
| 9 | Data leak (logs, shared phone) | Low | **High** | Scrubbed logs, sealed envelopes, kiosk wipe, encryption |
| 10 | Test set too easy | Med | High | Blind locked test set by clinician |
| 11 | Team member leaves or falls ill | Med | Med | Backup owners (9.1), documented code |
| 12 | Demo fails live | Med | High | Rehearse 3×, warm caches, recorded backup video, offline mode ready |

---

## 🚀 Part 13 — Ideas for Later (Major Project) and Small Extras

### 13.1 Roadmap after the Minor Project
| Idea | Why it matters | What is needed first |
| :--- | :--- | :--- |
| **Missed-call IVR intake** for feature phones (telephony bridge + Saaras + Bulbul) | 30–40% of rural or elderly patients may have no smartphone (figure from the earlier plan — verify locally) | Telephony vendor, consent over phone, cost model |
| **Smart question routing (information gain)** | Cuts intake from ~6 to ~2.5 minutes (earlier plan's estimate) | Real intake data to estimate probabilities |
| **Voice biomarkers** (breath gasps, slurred speech, wheeze) | Voice may reveal danger before words do | Clinical validation, noise handling; **raise-only** use |
| **Jev AI second opinion** | Catches missed red flags | Synthetic-data evaluation, legal review |
| **48-hour check-in and medicine-safety bot** | Many problems appear 24–72 h after OPD | Message/voice channel, consent, nurse call-back workflow |
| **Bluetooth vitals devices** | Faster, fewer typing errors | Device partners |
| **HippoRAG 2** hospital-level questions | Multi-step questions on anonymised data | Large de-identified dataset |
| **Real ABDM go-live** | National record sharing | HIP registration and audits |
| **More languages, pharmacist and lab portals** | Wider use | Native-speaker review, extra roles |

### 13.2 Small extras that fit the Minor Project
- **Printed QR slip** with `encounter_id` + signature only (₹0.10 thermal paper).
- **Offline summary QR** (optional): zlib-compressed, **encrypted** to the doctor-station key so the paper slip is not readable by others.
- **Simple 48-hour follow-up:** doctor's return warning signs are saved in the wallet; a scheduled message asks 3 yes/no questions; any "worse" answer re-runs triage and adds the patient to a call-back list.

### 13.3 Concordance telemetry (Should-have, cheap and valuable)
- Auto-build a **triage concordance matrix** (rule tier vs human final tier) and show under-triage and over-triage rates.
- Track **SOAP edit distance** (how much the doctor changed) and which sentences are always deleted.
- Show the **most-overridden rule IDs** to the clinical advisor for the next weekly rule release.
- This gives strong evidence for the final report and a real improvement loop.

---

## 🎬 Part 14 — Final Demo Script (4 minutes)

| Time | What the audience sees |
| :-: | :--- |
| 0:00 | A volunteer opens the kiosk. Picks **Odia**. Hears the consent and says "Yes". |
| 0:30 | Answers the 8 red-flag icons. Says **Yes** to chest pain. Taps **Central chest** on the body map, pain face **8**. |
| 1:00 | Speaks in Odia: "chest pain for two days". System reads back in Odia. Patient confirms. |
| 1:30 | **Nurse screen:** 🔴 RED toast within 2 seconds, with rule `RF_ACS_01` and the patient's own words. Nurse acknowledges. |
| 2:00 | Nurse enters vitals. Tier stays RED; queue updates. Show the live queue and "connection lost" banner test. |
| 2:30 | **Doctor cockpit** opens instantly. Contradiction banner: "denies diabetes — metformin on prescription photo". Hover a SOAP line → quote, audio and prescription crop appear. |
| 3:15 | Doctor adds A and P, sees a drug-allergy warning, signs. |
| 3:40 | **FHIR bundle** downloads; **admin dashboard** shows live footfall; **audit log** shows the chain is valid. |
| 4:00 | Show the evaluation slide: recall, latency, WER, SUS. |

**Backups:** a recorded video of the same run; a pre-loaded synthetic patient; offline mode demo ready.

---

## ❓ Part 15 — Open Questions and Decisions

### 15.1 Questions the team must answer in Week 1
1. **Who are our clinical advisors** (1 doctor, 1 triage nurse) and what weekly time can they give?
2. **Where will we test** (hospital visit, college clinic, volunteers only)? Is ethics approval needed?
3. **Three languages confirmed?** (Odia, Hindi, English — recommended.)
4. **Which Google paper did the team mean?** We assumed Titans / MIRAS; if it is another paper, share the title.
5. **Hosting:** college server, a cloud VM, or laptops for the demo?
6. **OTP method** for the pilot: desk PIN or registered SMS provider?
7. **Project start date** and the final submission date (so the weeks become real dates).

### 15.2 Decision log (decided in this plan)
| # | Decision | Reason |
| :-: | :--- | :--- |
| D1 | Triage is **rules only**; AI never sets or lowers a tier | Safety, explainability |
| D2 | Triage runs after **every answer**, not only at confirm | Emergencies must not wait |
| D3 | **Universal red-flag screen** for everyone | Trees cover only 5 areas |
| D4 | SOAP S is **template-first**; LLM only polishes; failed sentences fall back to templates | Avoid both false claims and lost facts |
| D5 | Claim "100% cited" + "0 unsupported found in audit", **not** "zero hallucination guaranteed" | Honest science |
| D6 | **Sealed-envelope** offline storage | Works with service worker; unreadable on lost phones |
| D7 | Queue has **tier ceilings** | Stops Green/Yellow passing Orange |
| D8 | Only a doctor or senior nurse can **lower** RED/ORANGE | Safety, accountability |
| D9 | Long-term record is **built by code**, AI prose is optional and never a fact source | Keeps Rule 2 true |
| D10 | **Jev AI, voice biomarkers, IVR, info-gain routing → Major Project** | Scope and validation |
| D11 | **No reasoning model for the "A" section in v1** | Doctor-only; avoid new safety risk |
| D12 | **Locked blind test set** by the clinician | Honest recall number |
| D13 | Pilot drug table of ~150 hand-checked pairs with sources | Licence and safety |
| D14 | Feature freeze at start of Week 14 | Time for evaluation |

---

## 📎 Appendix A — Glossary (Simple Words)

| Term | Simple meaning |
| :--- | :--- |
| **OPD** | Outpatient department — patients who visit and go home the same day |
| **Triage** | Sorting patients by how urgent they are |
| **ESI / Manchester** | Two well-known triage systems that inspired our four tiers |
| **Red flag** | A sign that may mean a dangerous illness |
| **SOAP note** | Doctor's note: Subjective, Objective, Assessment, Plan |
| **OLDCARTS** | A checklist of pain questions: Onset, Location, Duration, Character, Alleviating/Aggravating, Radiation, Timing, Severity |
| **Vitals** | Body measurements: oxygen (SpO₂), blood pressure, pulse, breathing rate, temperature, blood sugar |
| **Proxy** | Someone answering for the patient |
| **PWA** | A website that works like an app and can work offline |
| **IndexedDB** | Storage inside the browser |
| **Service worker** | A browser helper that works in the background (for example, uploads when internet returns) |
| **Idempotency key** | A unique label so a repeated upload is not saved twice |
| **LLM** | A large language model — AI that reads and writes text |
| **STT / TTS** | Speech-to-text / text-to-speech |
| **WER / CER** | Word / character error rate — lower is better |
| **OCR** | Reading text from a photo |
| **Recall (sensitivity)** | Of all real emergencies, how many we caught |
| **Over / under-triage** | Ranking someone too high / too low |
| **SUS** | System Usability Scale — a 10-question score out of 100 |
| **Fact Registry** | The list of all verified facts for one visit; the only thing a SOAP sentence may cite |
| **Provenance** | The proof of where a statement came from |
| **RBAC** | Role-based access control — what each job type may see or do |
| **JWT** | A signed login token |
| **Break-glass** | Emergency access that is allowed but loudly logged |
| **Audit log / hash chain** | A record where each row includes a fingerprint of the one before it, so edits are detected |
| **DPDP Act 2023** | India's data-protection law |
| **ABDM / ABHA** | India's digital health mission / a person's health ID |
| **HIP / HIU** | Health information provider / user in ABDM |
| **FHIR R4** | A standard format for sharing health records |
| **SNOMED CT / LOINC / ICD-10** | Standard code systems for conditions and body parts / lab tests / diagnoses |
| **ATC** | A drug classification system |
| **DDI** | Drug-drug interaction |
| **EWMA / Z-score** | Simple statistics to spot sudden rises in cases |
| **MoSCoW** | Must / Should / Could / Won't-for-now priority method |
| **Vertical slice** | One feature built end-to-end (database → API → screen → test) |
| **Minor / Major Project** | This semester's project / the next, bigger one |

---

## 📎 Appendix B — Settings List (`.env.example`)

```bash
ENV=dev                         # dev | pilot
DATABASE_URL=postgresql+psycopg://acumed:***@db:5432/acumed
REDIS_URL=redis://redis:6379/0
MINIO_ENDPOINT=minio:9000
MINIO_ACCESS_KEY=***
MINIO_SECRET_KEY=***
JWT_SECRET=***                  # rotate for each environment
FIELD_ENCRYPTION_KEY=***        # envelope encryption master key
SERVER_PUBLIC_KEY_PATH=...      # served to the PWA for sealed envelopes
SARVAM_API_KEY=***
SARVAM_STT_MODEL=saaras:v3
SARVAM_TTS_MODEL=bulbul:v3
SARVAM_LLM_MODEL=sarvam-105b    # keep model name in config
SARVAM_STT_TIMEOUT_SECONDS=5
AI_FALLBACK_ENABLED=true
SOAP_LLM_POLISH_ENABLED=true    # false = template-only SOAP
JEV_ENABLED=false
OTP_MODE=mock                   # mock | desk_pin | sms
SENTRY_DSN=
```

---

## 📎 Appendix C — Sample Data Shapes

**Fact (as stored):**
```json
{
  "id": "fact_212",
  "source_type": "VOICE_EXTRACTED",
  "source_record_id": "transcript_442",
  "fact_category": "SYMPTOM",
  "display_name": "Chest pain",
  "raw_value": "Mo chhati re deidina helani betha heuchi | I have had chest pain for 2 days",
  "numeric_value": 2,
  "unit": "day",
  "is_negated": false,
  "is_red_flag_relevant": true,
  "confidence": 0.91,
  "clinician_verified": false
}
```

**Async job response (`202 Accepted`):**
```json
{ "job_id": "job_77", "status": "QUEUED", "poll_url": "/api/v1/jobs/job_77" }
```

**WebSocket red-flag event:**
```json
{
  "type": "RED_FLAG_ALERT",
  "alert_id": "al_55",
  "encounter_id": "enc_12",
  "tier": "RED",
  "rules": ["RF_ACS_01"],
  "headline": "Chest pain spreading to left arm, sweating, age 58",
  "unconfirmed_voice_fact": false,
  "created_at": "2026-10-14T17:20:11Z"
}
```

**Test vignette (for the recall test):**
```yaml
id: V-0147
split: test_LOCKED            # or dev
age: 61
sex: M
history: [diabetes]
presentation: "Tired and sweaty since morning, mild jaw ache, no clear chest pain."
vitals: { spo2: 95, sbp: 132, hr: 98 }
expected_tier_min: ORANGE     # labelled by the clinician, blind to the rules
labelled_by: "<clinician id>"
```

---

## 📎 Appendix D — References and Honest Notes

**From the two source plans (prices and model names as written there, 14 Oct 2026 — verify before use):**
- Sarvam: [pricing](https://docs.sarvam.ai/api/getting-started/pricing), [speech pricing](https://docs.sarvam.ai/api/pricing.md), [changelog](https://docs.sarvam.ai/changelog.md), [Bulbul V4 Flash](https://www.sarvam.ai/blogs/bulbul-v4-flash)
- Memory and retrieval: [Google Research — Titans and MIRAS](https://www.research.google/blog/titans-miras-helping-ai-have-long-term-memory/) (arXiv 2501.00663, 2504.13173) • [xMemory](https://arxiv.org/html/2602.02007) • [HippoRAG 2 (ICML 2025)](https://icml.cc/virtual/2025/poster/45585) • [Long-context vs RAG summary](https://intuitionlabs.ai/articles/long-context-ai-vs-retrieval-rag) • the Self-Route paper *"Retrieval Augmented Generation or Long-Context LLMs?"* (2024) — **check the exact title before citing**
- Jev AI: [Futura Sciences](https://www.futura-sciences.com/en/?p=900220) • [Hands-on guide](https://levelup.gitconnected.com/a-hands-on-guide-to-jev-69771edd027a) • [Blog du Modérateur](https://www.blogdumoderateur.com/jev-modele-ia/)

**Honest notes:**
- This plan was written from the two source documents and general engineering and clinical-informatics knowledge. **Prices, model names, laws and phone numbers were not re-checked online** in this pass. Every item marked "verify" must be checked by a team member before it is used or shown to a user.
- **All clinical numbers (thresholds, tiers, timings) are starting values.** Only the clinical advisor can approve them.
- SNOMED codes in older drafts were not verified; use the NRCeS/SNOMED browser.

---

*End of AcuMed Master Plan v3.0. If something is unclear, write the question in the team chat and add the answer to this file so the next person does not have to ask.*
