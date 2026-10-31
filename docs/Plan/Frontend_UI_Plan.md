# 🎨 AcuMed — Frontend UI/UX Design System & Implementation Plan

**Document Version:** 1.0  
**Status:** Approved Architectural Specification  
**Scope:** Client Application (`apps/web/`) — Patient Kiosk, Nurse Station, Doctor Cockpit, Admin Dashboard, and Patient Wallet  
**Guiding Principle:** Modern, clinically rigorous, visually stunning, zero-reading accessible, and lightning-fast ($\le 250\text{ KB}$ gzipped initial bundle).

---

## 1. Visual Identity & Design System Tokens

AcuMed merges the clinical authority of high-reliability medical interfaces with the approachable warmth required for rural, elderly, and low-literacy patients.

### 1.1 Curated Color Palette

```
Clinical Dark (Backdrops & Cockpit)       Medical Crisp Light (Forms & Kiosks)
┌─────────────────────────────────┐       ┌─────────────────────────────────┐
│ Surface Deep:    #0B0F19 (900)  │       │ Canvas Light:    #F8FAFC (50)   │
│ Surface Raised:  #111827 (800)  │       │ Surface Card:    #FFFFFF (White)│
│ Surface Overlay: #1E293B (700)  │       │ Muted Border:    #E2E8F0 (200)  │
│ Border Subtle:   #334155 (600)  │       │ Text Primary:    #0F172A (900)  │
└─────────────────────────────────┘       └─────────────────────────────────┘

Brand & Functional Accents
┌───────────────────────────────────────────────────────────────────────────┐
│ Healing Teal (Primary):   #0D9488 (Teal-600)   Hover: #0F766E (Teal-700)  │
│ Soft Cyan (Glow/Accent):  #06B6D4 (Cyan-500)   Subtle: #ECFEFF (Cyan-50)  │
│ Clinical Indigo (Doctor): #4F46E5 (Indigo-600) Subtle: #EEF2FF (Indigo-50)│
│ Contradiction Amber:      #D97706 (Amber-600)  Subtle: #FFFBEB (Amber-50) │
└───────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Color-Blind Safe Triage Badges (Never Colour Alone)
Every urgency tier combines **Colour + Shape/Icon + Border Style + Text**:

| Tier | Hex Code | Icon & Symbol | Border Treatment | Micro-Animation | Accessibility Guarantee |
|:---|:---|:---|:---|:---|:---|
| 🔴 **RED** | `#DC2626` | `!!` Siren / Alert Triangle | 4px solid `#B91C1C` | `animate-pulse` (2s cycle) | Immediate Danger |
| 🟠 **ORANGE** | `#EA580C` | `^^` Double Chevron | 3px dashed `#C2410C` | Static high-contrast border | Very Urgent ($\le 10\text{ min}$) |
| 🟡 **YELLOW** | `#CA8A04` | `!` Clock / Inverted Triangle | 2px dotted `#A16207` | Dark text on yellow badge | Urgent ($\le 60\text{ min}$) |
| 🟢 **GREEN** | `#16A34A` | `✓` Checkmark Circle | 1px solid `#15803D` | Smooth static badge | Standard Care |

### 1.3 Typography Hierarchy
* **Headings & Key Metrics:** `Outfit`, sans-serif (Geometric, modern, friendly for kiosk display).
* **Body & Clinical Data:** `Inter`, sans-serif (High legibility, tabular numbers `font-mono`, clear disambiguation of `1`, `l`, `I`, and `0`, `O`).
* **Indic Scripts (Odia & Hindi):**
  * **Odia:** `Noto Sans Oriya` (Self-hosted WOFF2 subset bundled in PWA to prevent OS font-fallback failures on low-end Indian Android builds).
  * **Hindi:** `Noto Sans Devanagari`.
* **Sizing Rules:**
  * Standard Mode: `16px` base font, `48px` minimum button height.
  * **Elderly Mode (Age $\ge 60$ or toggle):** `22px` base font, `72px` minimum button height, $1.6$ line-height.

### 1.4 Depth, Glassmorphism & Elevation
* **Glass Cards (Doctor/Nurse):** `bg-slate-900/80 backdrop-blur-md border border-slate-700/50 shadow-xl`.
* **Elevated Cards (Patient Kiosk):** `bg-white rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all duration-200`.
* **Touch Feedback:** Interactive cards scale to `0.97` on tap (`active:scale-[0.97] transition-transform`) with instant haptic vibration on supported devices (`navigator.vibrate(20)`).

---

## 2. Screen-by-Screen UI Blueprints

```
                     ┌───────────────────────────────────┐
                     │       ROLE SELECTION / AUTH       │
                     └─────────────────┬─────────────────┘
                                       │
        ┌──────────────────────────────┼──────────────────────────────┐
        ▼                              ▼                              ▼
┌───────────────┐              ┌───────────────┐              ┌───────────────┐
│ PATIENT KIOSK │              │ NURSE STATION │              │ DOCTOR COCKPIT│
│ (Voice/Touch) │              │ (Live Alerts) │              │(1-Page Review)│
└───────────────┘              └───────────────┘              └───────────────┘
```

### 2.1 Patient Kiosk & Phone Intake Flow (`intake/`)

Designed for zero-reading literacy, high ambient hospital noise, and low cognitive burden.

#### 1. Language & Identity Initiation
* **Visuals:** Large tri-split screen or 3 massive cards featuring national & regional script typography + national landmark icons:
  * **ଓଡ଼ିଆ (Odia):** Jagannath Temple icon + Konark wheel motif.
  * **हिन्दी (Hindi):** Lotus motif.
  * **English:** Stethoscope motif.
* **Audio Prompt:** Plays welcoming spoken greeting in all 3 languages sequentially with bouncing audio wave visualizer.
* **Proxy Selection Modal:** Clear toggle between **"For Myself" (ମୋ ପାଇଁ)** and **"For Family / Child" (ଅନ୍ୟ କାହା ପାଇଁ)** with cute family silhouette icons.

#### 2. Spoken DPDP Consent Screen
* **Visuals:** Centered privacy shield icon with animated lock. Text in large font: *"Your voice and answers are private and encrypted."*
* **Spoken Audio:** Plays a 15-second clear explanation in the chosen language.
* **Interactive Controls:** Massive Green Thumbs-up (`Yes / ହଁ`) and Gray Replay Voice Button (`Listen Again / ପୁଣି ଶୁଣନ୍ତୁ`).

#### 3. Universal Red-Flag Screen (U1–U8)
* **Layout:** $2 \times 4$ high-contrast grid of large visual cards ($\ge 120 \times 120\text{ px}$).
* **Icons:** Breathing lungs, chest compression, falling/fainting silhouette, facial stroke droop, hemorrhage drop, pregnant mother in distress, snake/toxic bottle, mental distress hotline icon.
* **Behavior:**
  * Touching any card highlights it with a thick Red/Orange glow.
  * **Any "YES" on U1–U7:** Triggers an immediate full-screen **Emergency Handoff View**:
    * Bright crimson banner with flashing siren icon.
    * Spoken voice alert: *"A nurse has been alerted. Please proceed directly to Counter 1."*
    * Screen locks and transitions nurse triage queue into `RED` priority via WebSocket.

#### 4. Interactive 24-Region Anatomogram (Body Map)
* **Visuals:** Clean, non-distracting vector human outline (switchable Anterior / Posterior views with an intuitive 3D flip animation).
* **Regions:** 24 anatomically grouped hitboxes (`BM_01` Head, `BM_02` Throat, `BM_03` Central Chest, `BM_04` Left Shoulder/Arm, etc.).
* **Interaction:** Tapping a region creates an expanding ripple effect and highlights the zone in soft teal. Tapping Central Chest automatically triggers the chest pain OLDCARTS tree.

#### 5. Wong-Baker 6-Face Pain Scale
* **Visuals:** 6 animated vector faces ranging from Smiling (0 - No Hurt) to Crying (10 - Hurts Worst).
* **Color Continuum:** Green (`0`) $\rightarrow$ Lime (`2`) $\rightarrow$ Yellow (`4`) $\rightarrow$ Orange (`6`) $\rightarrow$ Deep Orange (`8`) $\rightarrow$ Crimson (`10`).
* **Haptics & Sound:** Tapping a face plays a soothing audio tone corresponding to the number.

#### 6. Push-to-Talk Voice Recorder & Read-Back
* **Visuals:** Large pulsing circular microphone button (diameter: $100\text{ px}$) surrounded by an SVG countdown progress ring (30 seconds maximum).
* **Live Audio Visualizer:** Real-time canvas waveform indicating microphone activity.
* **Read-Back Confirmation Screen:**
  * Displays extracted vernacular transcript + English translation.
  * Plays synthesized audio summary: *"You stated: Chest pain for 2 days. Is this correct?"*
  * Confirmation buttons: Giant Green Checkmark (`Confirm / ଠିକ୍ ଅଛି`) vs. Amber Redo (`Record Again / ପୁଣି କୁହନ୍ତୁ`).

#### 7. Prescription & Lab Photo Capture
* **Visuals:** Integrated camera viewport with an auto-aligning document rectangle guide.
* **Canvas Processing:** In-browser canvas automatically deskews, crops, and optimizes image contrast, compressing 8 MB files to $\le 500\text{ KB}$ before upload.
* **Multi-page Preview:** Thumbnail carousel with delete and re-take buttons.

---

### 2.2 Nurse Triage Station (`nurse/`)

Optimized for high-stress triage desks where missing an emergency is catastrophic.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 🔴 ALERT BANNER: 1 Unacknowledged Emergency (Token #42 - Chest Pain) [ACK] │
├──────────────────────────────┬──────────────────────────────────────────────┤
│ LIVE TRIAGE QUEUE (Auto-Sort)│ QUICK VITALS & TRIAGE INSPECTOR              │
│ 🔴 #42 - Central Chest (0m)  │ Patient: Ramesh Patel (58M) | Token: #42     │
│ 🟠 #38 - High Fever (8m)     │ Trigger: RF_ACS_01 (Chest pain + diaphoresis)│
│ 🟡 #35 - Knee Injury (22m)   ├──────────────────────────────────────────────┤
│ 🟢 #31 - Skin Rash (45m)     │ SpO2 [%]: [ 91 ] ⚠️ Critical (<92)           │
│                              │ BP [mmHg]: [ 150 ] / [ 95 ]                  │
│                              │ Pulse: [ 108 ] | Resp: [ 24 ] | Temp: [ 99.1]│
│                              │ Blood Sugar [mg/dL]: [ 210 ]                 │
│                              │ [ Save Vitals & Run Stage 2 Triage ]         │
└──────────────────────────────┴──────────────────────────────────────────────┘
```

* **Live Urgent Alerts:** A persistent top-bar siren banner. If a `RED` alert is unacknowledged after 60s, a pulsing audio alert sounds; after 90s, visual escalation tags all staff screens.
* **Color-Blind Queue Board:** Columnar or sorted table view featuring Tier Badges with live wait timers and aging indicators.
* **Connection Lost Guardrail:** If the WebSocket connection drops, a prominent amber notification appears: `"LIVE CONNECTION LOST — REVERTING TO 5S POLLING"` with an auto-retry button.
* **Rapid Vitals Entry Modal:**
  * Auto-focus tab-ordered inputs with numeric keypads on tablets.
  * Dynamic validation: Values outside normal adult/pediatric thresholds instantly highlight in red with tooltips explaining the clinical risk.

---

### 2.3 Doctor Cockpit — One-Page Command Center (`doctor/`)

Designed to eliminate cognitive overload and scrolling, letting a physician digest a patient's case in **under 15 seconds**.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ TOKEN #42 | Ramesh Patel (58M) | Reg: General Medicine | Tier: 🔴 RED (ACS)│
├─────────────────────────────────────────────────────────────────────────────┤
│ ⚠️ CONTRADICTION: Denies diabetes, but Metformin 500mg active on Rx (04/24) │
├──────────────────────────────────────┬──────────────────────────────────────┤
│ CLINICAL CONTEXT & PROVENANCE        │ SOAP CLINICAL STUDIO (TipTap)        │
├──────────────────────────────────────┼──────────────────────────────────────┤
│ Chief Complaint:                     │ [S] Subjective (Auto-Verified)       │
│ • Crushing chest pain (2 days, 8/10) │ Patient reports retrosternal chest   │
│   [Quote F01] [Audio 🔊]             │ pain for 2 days radiating to left    │
│ • Radiates to left jaw & arm         │ arm, accompanied by sweating [F01].  │
│                                      │ History of hypertension [F03].       │
│ Vitals (17:18 Nurse Log):            ├──────────────────────────────────────┤
│ • SpO2: 91% (Low) | BP: 150/95       │ [O] Objective (100% Template-backed) │
│ • Pulse: 108 bpm | Temp: 98.4°F      │ SpO2 91%, BP 150/95 mmHg, HR 108 bpm.│
│                                      │ Rx Metformin 500mg verified via OCR. │
│ Document & Lab Trends:               ├──────────────────────────────────────┤
│ • [Thumb: Metformin Rx] (Crop zoom)  │ [A] Assessment                       │
│ • HbA1c: 8.2% (12/03/26) [Trend 📈]  │ [ Acute Coronary Syndrome Suspected] │
│                                      ├──────────────────────────────────────┤
│ Drug-Drug Safety Warning:            │ [P] Plan                             │
│ 🛑 Aspirin + Clopidogrel protocol    │ [ Stat ECG, Trop-I, Aspirin 300mg  ] │
│    [Override Justification Required] │ [ Sign Note & Generate FHIR R4 ]     │
└──────────────────────────────────────┴──────────────────────────────────────┘
```

#### Key Cockpit Features:
1. **Provenance Popover (`ProvenancePopover.tsx`):**
   * Hovering or clicking any sentence in the **Subjective** block displays a sleek card with:
     * Verbatim audio snippet with play/pause slider.
     * Bilingual transcript (Odia/Hindi quote + English translation).
     * Source metadata (`Fact ID: F01 | Verified Voice`).
2. **Document Zoom Cropper:**
   * Clicking an extracted medication pops up the high-resolution cropped bounding box of the prescription photo for instant manual verification.
3. **Contradiction Callout Banner:**
   * Prominent amber pill alerting the doctor if patient claims conflict with historical data (e.g., patient says "No BP issues" but current vitals show $160/100$ or records list Amlodipine).
4. **Interactive Lab Trends (`LabTrendChart.tsx`):**
   * Recharts sparkline rendering longitudinal HbA1c, Creatinine, or Platelet counts with normal reference bands shaded in green.
5. **DDI Safety Gate:**
   * Intercepts prescription entries against the ~150 high-risk interaction pilot table. Contraindicated pairs require a signed clinical override reason before finalizing.

---

### 2.4 Admin Quality & Outbreak Dashboard (`admin/`)

* **Live Footfall Metrics:** Real-time queue volume, average waiting times per tier, and bottleneck alerts.
* **Outbreak Geo-Map:** Regional pin-code heatmap visualizing disease clusters (e.g., dengue/malaria spike: 8 cases of Fever + Thrombocytopenia in Pin Code 751024).
* **Clinical Safety Concordance:** Live confusion matrix displaying AI/Rule Triage Tier vs. Final Clinician Tier, tracking over-triage and under-triage rates.
* **Audit Chain Inspector:** Visual tamper-evident cryptographic block explorer verifying SHA-256 hash chains.

---

### 2.5 Patient Health Wallet (`wallet/`)

* **Queue Status Live Card:** Displays current token number, estimated consult time, and live queue position with animated progress dots.
* **Sun/Moon Medicine Schedule:** Visually maps prescribed medications to Morning (🌅 Sun), Afternoon (☀️ High Sun), Evening (🌇 Sunset), and Night (🌙 Moon) with pill shape icons.
* **Vernacular Audio Instructions:** Voice playback of doctor's care advice and red-flag return warnings in Odia/Hindi.

---

## 3. Component Architecture & Directory Structure

```text
apps/web/src/
├── app/
│   ├── routes.tsx                 # Role-based code-split routing
│   └── App.tsx                    # Shell with global WebSocket provider
├── components/
│   ├── common/
│   │   ├── Button.tsx             # Accessible button (variants, touch feedback)
│   │   ├── TriageBadge.tsx        # 4-tier color-blind compliant badge
│   │   ├── AudioVisualizer.tsx    # Canvas-based real-time mic waveform
│   │   ├── ConnectionBanner.tsx   # Offline/WebSocket drop indicator
│   │   └── Modal.tsx              # Focus-trapped accessible dialog
│   ├── intake/
│   │   ├── LanguagePicker.tsx     # Hero cards with Odia/Hindi/English
│   │   ├── ConsentScreen.tsx      # Audio DPDP agreement
│   │   ├── RedFlagScreen.tsx      # U1–U8 high-contrast cards
│   │   ├── EmergencyHandoff.tsx   # Siren banner & nurse dispatch alert
│   │   ├── BodyMapSVG.tsx         # 24-region anatomogram (Anterior/Posterior)
│   │   ├── FacePainScale.tsx      # Wong-Baker 6-face interactive slider
│   │   ├── VoiceRecorder.tsx      # Push-to-talk with 30s countdown ring
│   │   ├── ReadBackScreen.tsx     # Vernacular synthesized fact verification
│   │   └── PhotoCapture.tsx       # Auto-deskew canvas prescription scanner
│   ├── nurse/
│   │   ├── TriageQueueBoard.tsx   # Auto-sorting prioritized patient queue
│   │   ├── RedFlagAlertToast.tsx  # Persistent audio-visual emergency toast
│   │   ├── VitalsEntryModal.tsx   # High-speed vitals input with age thresholds
│   │   └── OverrideDialog.tsx     # Justification form for tier changes
│   ├── doctor/
│   │   ├── Cockpit.tsx            # Zero-scroll one-page master review layout
│   │   ├── SoapEditorTipTap.tsx   # Rich editor with provenance hover spans
│   │   ├── ProvenancePopover.tsx  # Verbatim audio & transcript popover
│   │   ├── PrescriptionCrop.tsx   # Bounding box document inspection zoom
│   │   ├── ContradictionBanner.tsx# Patient statement vs record conflict alert
│   │   ├── LabTrendChart.tsx      # Recharts timeline with reference bands
│   │   └── DdiWarningModal.tsx    # High-risk drug-drug interaction gate
│   ├── admin/
│   │   ├── FootfallChart.tsx      # Real-time department throughput
│   │   ├── OutbreakMap.tsx        # Cluster detection heatmap
│   │   ├── ConcordanceMatrix.tsx  # Rule vs Human triage safety telemetry
│   │   └── AuditViewer.tsx        # SHA-256 chain inspector
│   └── wallet/
│       ├── QueueTracker.tsx       # Live position estimator
│       ├── MedicineSchedule.tsx   # Sun/Moon visual regimen
│       └── AudioAdvicePlayer.tsx  # Post-consult vernacular audio summary
├── crypto/
│   └── envelope.ts                # Client-side AES-GCM + RSA sealed envelopes
├── db/
│   └── indexed_db.ts              # Dexie.js offline intake queue
├── i18n/
│   ├── or.json                    # Native Odia translations & prompt keys
│   ├── hi.json                    # Native Hindi translations
│   └── en.json                    # English translations
├── stores/
│   ├── intakeStore.ts             # Active question tree & recorded facts
│   ├── triageStore.ts             # Live queue state & WebSocket listener
│   └── authStore.ts               # JWT, roles, and department scope
└── styles/
    └── index.css                  # Tailwind directives, animations, fonts
```

---

## 4. Frontend Performance & Accessibility Targets

| Metric | Target | Technical Mechanism |
|:---|:---|:---|
| **First Load Bundle** | $\le 250\text{ KB}$ gzipped | Route code-splitting via `React.lazy`, tree-shaking, lightweight SVG assets |
| **Touch Targets** | $\ge 64 \times 64\text{ px}$ (Standard) / $\ge 72\text{ px}$ (Elderly) | Enforced via Tailwind utility tokens (`min-h-[64px] min-w-[64px]`) |
| **Elderly Mode Legibility** | $22\text{ px}$ base font, $1.6$ line-height | Controlled via global theme class `.mode-elderly` |
| **Contrast Compliance** | WCAG AAA on all alerts, AA on body text | Verified via Lighthouse CI color ratio auditing |
| **Offline Capability** | 100% intake completion with network severed | IndexedDB (Dexie) sealed envelope caching + Workbox PWA service worker |
| **Kiosk Security Wipe** | 120s inactivity auto-purge | In-memory blob release, local/session/cache storage clear, returns to language screen |
