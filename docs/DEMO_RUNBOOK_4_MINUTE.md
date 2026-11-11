# 🏥 AcuMed — 4-Minute College Viva & Demo Runbook
**Project:** Multimodal AI-Powered Patient Intake & Clinical Decision Support System  
**Pilot Site:** District Hospital, Kendrapara, Odisha  
**Milestone:** Milestone 14 (Pilot Package, DevOps & Presentation Script)  
**Target Duration:** Exactly 4 Minutes (Clean Laptop Run)  

---

## ⚡ Quick Start & Deployment

### Single-Command Production Spin-Up
From project root or `Code Base/`:
```bash
docker compose up --build -d
```
- **Web App (Nginx + React 19):** `http://localhost:3000`
- **FastAPI Core & Docs:** `http://localhost:8000/docs`
- **Healthcheck Probe:** `http://localhost:8000/healthz`

### Local Development Alternative
```bash
# Terminal 1: Backend API
cd "Code Base/apps/api"
.venv/Scripts/python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# Terminal 2: Frontend Web
cd "Code Base/apps/web"
npm run dev
```

---

## 🔑 Demo Staff Credentials Reference

| Role | Staff ID | Name | Department | Station PIN | Password |
| :--- | :---: | :--- | :--- | :---: | :---: |
| **Doctor** | `D-003` | Dr. Debi Prasad Jena, MD | General Medicine OPD | **`4242`** | `doctorpassword123` |
| **Nurse** | `N-007` | Nurse Sunita Rout, RN | Triage & Vitals Counter 2 | **`1088`** | `nursepassword123` |
| **Admin** | `A-002` | Dr. Subhransu Sekhar Mishra | Hospital Administration | **`9900`** | `adminpassword123` |
| **IT/Audit** | `IT-004` | Aniket Mohanty, CISA | Digital Health & DPDP Audit | **`7788`** | `auditpassword123` |
| **Volunteer**| `V-014` | Volunteer Kalandi Nayak | Kiosk Assistance | **`1234`** | `volunteerpass123` |

---

## ⏱️ Minute-by-Minute Presentation Script (4 Minutes Total)

```
0:00 ─── Kiosk Intake & OCR ───► 1:00 ─── Nurse Triage ───► 2:00 ─── Doctor SOAP ───► 3:00 ─── Admin Surveillance & Audit ───► 4:00
```

### Minute 0:00 – 1:00: Patient Kiosk Intake & Document AI OCR
- **Action**: Open `http://localhost:3000` on the kiosk/companion view.
- **Language Switch**: Click **ଓଡ଼ିଆ (Odia)** to highlight rural linguistic accessibility.
- **Patient Registration**:
  - Name: *Anil Pradhan*, 58, Male.
  - Kendrapara Block: *Marshaghai* (PIN `754213`).
  - Chief Complaint: *Acute heavy retrosternal chest pain radiating to left arm*.
  - Wong-Baker Pain Scale: Tap Face 5 (Pain **8/10**).
- **Document AI Upload**:
  - Upload sample prescription photo (`Tab Glycomet 500`, `Tab Telma 40`, `Serum Creatinine 1.5 mg/dL`).
  - *Show examiners:* Gemini 2.5 Flash Document AI automatically extracts medications and lab values, instantly registering them into the atomic `ClinicalFact` ledger without manual data entry.
- **Token Generation**: System issues sequential token **`GM-024`** with estimated queue wait time.
- **Talking Point to Panel**:
  > *"AcuMed bridges the high-illiteracy gap in district hospitals. Patients speak in Odia or use touch icons. Immediate red flags like crushing chest pain trigger an instant alert at the triage station within milliseconds."*

---

### Minute 1:00 – 2:00: Nurse Station & Deterministic Triage Escalation
- **Action**: Switch role to **Staff Portal** $\to$ **Nurse Station**.
- **Login**: Select `Nurse Sunita Rout (N-007)`, enter PIN **`1088`**.
- **Live Queue Board**:
  - Point to **Token #24 (Anil Pradhan)** appearing at the top of the queue with an amber/orange urgent indicator.
  - Explain the **Fair-Waiting Ceiling**: emergencies (Red/Orange) bypass the routine queue while standard non-urgent patients have an aging ceiling preventing queue starvation.
- **Vitals Ingestion**:
  - Click **"+ Log Vitals"** for Token #24.
  - Enter: Blood Pressure **`148/92 mmHg`**, SpO₂ **`96%`**, Heart Rate **`94 bpm`**.
  - Click **"Recalculate Acuity"**.
- **Talking Point to Panel**:
  > *"Notice that acuity calculation uses the Manchester Triage System in a pure deterministic Python engine—zero LLM calls. The vitals automatically confirm ORANGE acuity. If SpO₂ drops below 90%, it escalates to RED in under 2 seconds."*

---

### Minute 2:00 – 3:00: Doctor Cockpit & Provenance SOAP Studio
- **Action**: Switch role to **Doctor Cockpit**.
- **Login**: Select `Dr. Debi Prasad Jena (D-003)`, enter PIN **`4242`**.
- **1-Page Cockpit Review**:
  - Point out demographics, arrival timeline, vitals sparklines, and atomic clinical facts.
- **Interactive Provenance Chips (`F01`, `F02`, `V01`)**:
  - Click citation chip **`F01`**: Slide-out **Provenance Inspector Drawer** reveals the original Odia speech quote, English translation, and audio waveform.
  - Click citation chip **`F07`**: Displays the exact OCR prescription crop from Gemini Document AI.
- **Real-Time V1–V6 Verifier Report Card**:
  - Show the 100% grounded score. Highlight how invented numbers or unverified sentences are automatically detected and blocked.
- **High-Risk DDI Screening Warning**:
  - Point to the red contraindication warning: *Nitrate + PDE5 Inhibitor (Severe Hypotension Risk, ACC/AHA cited)*.
- **Physician PIN Sign-Off**:
  - Click **"Sign & Finalize Consultation"**, enter PIN **`4242`**.
  - The consultation note is cryptographically frozen into `soap_versions`, generating an official NRCeS FHIR Bundle ID (`FHIR-NRCES-0024-20261111`).
- **Talking Point to Panel**:
  > *"Every sentence the physician signs is mathematically linked to its empirical source. The system guarantees zero hallucination through deterministic 6-point verification."*

---

### Minute 3:00 – 4:00: Administrator Outbreak Surveillance & IT Audit
- **Action**: Open **Hospital Admin Dashboard** (Login `A-002`, PIN **`9900`**).
- **Operations Analytics**:
  - Show live registered count, completed consultations, waiting queue depth, and hourly velocity bars.
- **Syndromic Outbreak Surveillance (The "Hero" Feature)**:
  - Point to the **Kendrapara 9-Block Surveillance Grid** (Marshaghai, Pattamundai, Derabish, etc.).
  - Click **"🚨 Simulate Outbreak Cluster (Marshaghai ADD)"**.
  - **Observe**: An immediate flashing crimson siren activates:
    > *"Epidemic Surveillance Siren: Acute Diarrheal Disease / Cholera Alert in Marshaghai Block (5 cases). Protocol: Deploy District Rapid Response Water Testing Team. Mobilize IV Ringer Lactate & ORS depots."*
  - Click **"Reset"** to return to clean baseline.
- **IT Cryptographic Compliance & ABDM FHIR Audit** (Login `IT-004`, PIN **`7788`**):
  - Click **"Verify SHA-256 Audit Chain"**: Validates the tamper-evident hash ledger across all intake, triage, and doctor actions (Zero tampering detected).
  - Click **"Run 10-Patient Audit Suite"**: Runs the official NRCeS ABDM FHIR R4 benchmark:
    > *Result: 10 / 10 Bundles Validated • 0 Schema Errors • 100.0% Compliance.*
  - Click **"Inspect Live Bundle"**: Displays the raw, valid NRCeS OPConsultRecord JSON bundle for Token #24.
- **Conclusion**:
  - Display the formal evaluation metrics from Milestone 13: **100% emergency recall, 0% under-triage, 0 unsupported claims**.

---

## 🛡️ Clinical Governance & Safety Invariants

1. **Not an Autonomous Diagnostic Device**: AcuMed is a clinical decision-support and workflow orchestration prototype. It assists care teams; diagnosis remains the exclusive prerogative of registered medical practitioners.
2. **Zero Generative AI in Critical Rules**: Triage categorization, drug-drug interaction alerts, and queue sorting are calculated deterministically. LLMs are strictly confined to vernacular speech transcription and structured JSON extraction.
3. **Data Privacy**: Fully compliant with the Digital Personal Data Protection (DPDP) Act 2023. Telephones are masked (`98765*****`), names are scrubbed from exported datasets, and all audit entries are hash-chained.

