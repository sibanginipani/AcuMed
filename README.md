# 🏥 AcuMed — Multimodal Patient Triage & Clinical Decision Support System

> **AcuMed** is a clinical decision support and patient companion platform designed for high-volume Outpatient Departments (OPDs), Community Health Centres, and District Hospitals under **ABDM** and **DPDP Act 2023** standards.
> 
> *Developed as a final-year Minor Project at Kendrapara District Hospital clinical pilot setting.*

---

## 📑 Repository Documentation Index

All core architectural, clinical governance, and developer documentation is maintained in the [`docs/`](./docs/) directory and is publicly accessible to all contributors:

| Document | Description |
| :--- | :--- |
| 📜 **[Contributor & Governance Rules (`docs/rule.md`)](./docs/rule.md)** | **Mandatory Reading**: The 5 non-negotiable repository rules, strict git workflow, and Admin-only merge policy. |
| 🏥 **[Features & UI Design Showcase (`docs/PROJECT_FEATURES_AND_DESIGN_SHOWCASE.md`)](./docs/PROJECT_FEATURES_AND_DESIGN_SHOWCASE.md)** | Complete walkthrough of all patient & staff workflows with all 24 high-resolution interface screenshots. |
| 🗺️ **[System Flow & Execution Lifecycles (`docs/Flow.md`)](./docs/Flow.md)** | Architectural mapping of data flows, state machines, cross-tab event buses, and audit chain verification. |
| 📋 **[Engineering Decisions Log (`docs/Decisions.md`)](./docs/Decisions.md)** | Historical rationale log documenting *why* technical and clinical choices were made (DEC-001 through DEC-010). |
| ⏳ **[What Is Left to Build (`docs/WHAT_IS_LEFT_TO_BUILD.md`)](./docs/WHAT_IS_LEFT_TO_BUILD.md)** | Comprehensive audit comparing current implementation against the Master Plan and the roadmap ahead. |
| 🎯 **[AcuMed Master Plan v3.0 (`docs/Plan/AcuMed_Master_Plan.md`)](./docs/Plan/AcuMed_Master_Plan.md)** | Complete 16-week specification: scope, clinical rule tables, database schemas, AI vendor pricing, and testing. |

---

## 🌟 Key Subsystems

### 1. 📱 Patient Everyday Health Companion & Hospital Gateway (`/`)
* **Everyday Companion**: Daily medication adherence schedule (Morning / Afternoon / Night) with interactive check-offs and streak tracking.
* **Health Stats Grid**: Real-time tracking of Blood Pressure, Blood Sugar (GRBS), SpO₂, and Pulse with a direct "+ Log Reading" modal.
* **Elevated `+` Hospital Gateway**: Direct action sheet modal bridging routine home care with hospital check-in (Regular OPD vs Emergency Triage RED).
* **Multimodal Intake**: Universal red-flag screening, Wong-Baker 6-face pain scale, voice story recording, prescription photo upload, and digital health wallet pass.
* **Multilingual Accessibility**: Pure English default with instant one-tap switching to Odia (`ଓଡ଼ିଆ`) and Hindi (`हिंदी`).

### 2. 🖥️ Hospital Staff Clinical Portal (`/staff`)
* **Role-Aware Workspaces**: Authenticated role gating for Doctors, Triage Nurses, Hospital Administrators, and IT Compliance officers.
* **Doctor Clinical Cockpit**: 1-page overview of Stage-1 symptom triage, Stage-2 nurse vitals, and one-click patient call announcements.
* **Nurse Triage Queue Board**: Live queue sorted by fair-waiting priority formula with ceiling constraints and instant red-flag deterioration sirens.
* **SOAP Studio & Provenance**: Semi-automated SOAP note generation with hover-to-prove evidence linking to audio clips and document crops.
* **Tamper-Evident Audit Trail**: Cryptographic SHA-256 hash-chained audit log with live verification.

---

## 🚀 Quick Start (Frontend Web App)

### Prerequisites
* Node.js (v18 or higher)
* npm or pnpm

### Running Locally
```bash
# Navigate to the web application directory
cd "Code Base/apps/web"

# Install dependencies
npm install

# Start development server
npm run dev
```

Open your browser and navigate to:
* **Patient App**: `http://localhost:5173/`
* **Hospital Staff Portal**: `http://localhost:5173/staff`

### Building for Production
```bash
# Run TypeScript typecheck & production build
npm run build
```

---

## 🛡️ Contributor Workflow & Branching Policy

All team members and AI assistants must follow the strict contribution procedure documented in **[`docs/rule.md`](./docs/rule.md)**:

1. **Branch Off `main`**: Always work on a dedicated, descriptive feature branch (`feature/<name>` or `fix/<name>`). Never commit directly to `main`.
2. **Local Verification**: Verify with `npx tsc -b` and `npm run build` before proposing any changes.
3. **No Autonomous Pushes**: Never run `git push` without explicit user permission ("go").
4. **Admin-Only Merges**: Pull requests are reviewed and merged into the root `main` branch **exclusively by the repository Admin**.

---

## ⚖️ Clinical Standards & Governance

* **DPDP Act 2023**: Granular consent before voice recording, automatic raw-audio purging after consultation sign-off, and strict PII envelope encryption.
* **ABDM FHIR R4**: Standardized FHIR bundle schemas for seamless integration with India's Ayushman Bharat Digital Mission.
* **Deterministic Triage (ISO 13485)**: Zero black-box AI in triage scoring. All emergency urgency rules run in plain, auditable code.
