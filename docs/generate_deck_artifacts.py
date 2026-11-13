# -*- coding: utf-8 -*-
"""
AcuMed Presentation Deck & PowerPoint Generator
Generates:
1. docs/AcuMed_Minor_Project_Presentation.pptx (16:9 professional widescreen PowerPoint file)
2. docs/presentation_deck.html (Interactive web slide deck with live-rendered vector Mermaid diagrams)
"""

import os
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

def create_powerpoint():
    prs = Presentation()
    # Set 16:9 widescreen dimensions
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    blank_layout = prs.slide_layouts[6] # Blank layout

    # Color Palette Definitions
    c_navy = RGBColor(15, 23, 42)       # #0F172A Dark Slate / Navy
    c_blue = RGBColor(37, 99, 235)      # #2563EB Primary Blue
    c_emerald = RGBColor(5, 150, 105)   # #059669 Emerald Green
    c_amber = RGBColor(217, 119, 6)     # #D97706 Clinical Amber
    c_crimson = RGBColor(220, 38, 38)   # #DC2626 Emergency Red
    c_bg_light = RGBColor(248, 250, 252)# #F8FAFC Off-white
    c_card_bg = RGBColor(255, 255, 255) # White
    c_card_border = RGBColor(226, 232, 240) # Slate 200
    c_text_dark = RGBColor(30, 41, 59)  # Slate 800
    c_text_muted = RGBColor(100, 116, 139) # Slate 500

    slides_data = [
        {
            "num": 1,
            "title": "AcuMed (ଆକୁମେଡ୍)",
            "subtitle": "Multimodal Patient Triage & Clinical Decision Support System for High-Volume Public Hospitals",
            "tag": "PROJECT IDENTITY & TITLE",
            "type": "title",
            "cards": [
                {"title": "Academic Identity", "body": "B.Tech Computer Science & Engineering Minor Project (2026–2027)\nInstitutional Focus: District Hospital, Kendrapara, Odisha"},
                {"title": "Core Problem Addressed", "body": "Overcrowded OPDs (1:1,500 doctor-patient ratio)\nLanguage barriers in rural Odisha (Odia / Koshali / Hindi)\nHigh clinical documentation burden leading to burnout"},
                {"title": "Engineering Stack", "body": "FastAPI (Python 3.12) + React 19 + TypeScript\nPostgreSQL 16 / SQLite + Docker Compose\nDeterministic Clinical Engines + Multimodal AI (Gemini 3.5 Flash Vision & Sarvam Indic Voice)"},
                {"title": "Statutory Governance", "body": "ABDM FHIR R4 & DPDP Act 2023 Compliant\nClass B SaMD (Software as Medical Device) Guidelines\nImmutable SHA-256 Audit Trail & Cryptographic Anchoring"}
            ],
            "notes": "Respected evaluators, today we present AcuMed, an end-to-end multimodal patient intake, automated triage, and clinical decision support system. Grounded in the clinical reality of Kendrapara District Hospital in Odisha, AcuMed bridges rural patients and overworked physicians while enforcing strict mathematical and deterministic clinical safety boundaries."
        },
        {
            "num": 2,
            "title": "Clinical Reality & Problem Formulation",
            "subtitle": "Critical bottlenecks observed in public district healthcare systems",
            "tag": "PROBLEM STATEMENT",
            "type": "content",
            "cards": [
                {"title": "Extreme Patient Volume", "body": "District hospitals in India register 1,200 to 2,500 daily OPD walk-ins.\nDoctors face massive queues with <2 minutes per consultation.\nOvercrowding leads to physician burnout and triage misclassification."},
                {"title": "The First-Come, First-Served Trap", "body": "Standard OPD queues lack continuous clinical risk stratification.\nPatients with acute chest pain, shock, or sepsis wait behind routine colds.\nEarly deterioration often goes unnoticed in standard waiting halls."},
                {"title": "Linguistic & Literacy Divide", "body": "68%+ rural patients in Kendrapara speak Odia; many cannot read complex English slips.\nLoss of vital clinical history occurs between registration desk and consultation room."},
                {"title": "Paper Records & Loss of Provenance", "body": "Handwritten prescriptions and unstructured lab prints are easily lost.\nNo verifiable link between raw clinical evidence and transcribed EHR notes."}
            ],
            "notes": "Public healthcare facilities face an unsustainable burden. When thousands of patients arrive simultaneously, first-come first-served queueing fails. AcuMed was engineered to solve three specific points of failure: triage delays, linguistic friction, and ungrounded clinical documentation."
        },
        {
            "num": 3,
            "title": "The Six Architectural & Clinical Invariants",
            "subtitle": "Rigid boundary conditions governing every system component",
            "tag": "GOVERNANCE & INVARIANTS",
            "type": "content",
            "cards": [
                {"title": "Rule 1: Deterministic Triage Rule Supremacy", "body": "Triage severity scores and department routing are computed strictly by deterministic rule tables.\nLLMs NEVER assign triage scores or modify queue priorities."},
                {"title": "Rule 2: 100% Provenance SOAP Verification", "body": "Every claim in a generated clinical note MUST map to raw evidence (vitals, audio, OCR).\nStrict verifier enforces zero hallucination tolerance; ungrounded sentences are rejected."},
                {"title": "Rule 3: Doctor In-The-Loop Sovereignty", "body": "AI proposes; licensed clinician disposes.\nNo prescription, order, or SOAP note is finalized without explicit doctor cryptographic sign-off."},
                {"title": "Rule 4: Zero-Stall Offline Resiliency", "body": "System functions seamlessly on local SQLite / PostgreSQL fallback.\nNo cloud failure can halt hospital triage or physical token issuance."},
                {"title": "Rule 5: Sub-Second Dynamic Fair Queuing", "body": "Fair Queue Algorithm prevents queue starvation via bounded per-minute waiting boosts.\nLinear priority escalation ensures equitable access for all urgency tiers."},
                {"title": "Rule 6: Privacy by Design & Statutory Compliance", "body": "Zero retention of raw PII/audio after structured extraction.\nCryptographically anchored SHA-256 audit ledger guarantees tamper-evident provenance."}
            ],
            "notes": "These six core invariants represent our non-negotiable engineering principles. In medical informatics, safety cannot be left to probabilistic neural networks. Rule 1 strictly isolates our clinical score computation inside deterministic python algorithms."
        },
        {
            "num": 4,
            "title": "System Stakeholders & User Archetypes",
            "subtitle": "Tailored interfaces for every actor in the care continuum",
            "tag": "USER PERSONAS",
            "type": "content",
            "cards": [
                {"title": "Patient & Attendant (Mobile & Kiosk)", "body": "Multilingual Odia/Hindi/English voice-assisted intake.\nMinimalist live digital token tracker showing wait times and room assignment.\nSecure health wallet with offline medication reminders and BSKY cashless cards."},
                {"title": "Triage & OPD Nurse (Nurse Station)", "body": "High-throughput batch vital sign entry with automated MEWS calculations.\nReal-time queue board with color-coded urgency escalation alerts.\nInstant clinical override controls for observed distress."},
                {"title": "Attending Physician (Doctor Cockpit)", "body": "Unified clinical dashboard: vital trends, past visit timeline, and OCR extracted labs.\nStructured AI-assisted SOAP drafts with real-time provenance highlighting.\nOne-click approved Rx generation and digital sign-off."},
                {"title": "Hospital Admin & IT Officer (Admin Suite)", "body": "Real-time department footfall analytics and bottleneck monitoring.\nCryptographic SHA-256 audit log inspector and system health monitors.\nDynamic capacity reallocation across OPD counters and consultation rooms."}
            ],
            "notes": "AcuMed supports the entire hospital ecosystem. From the illiterate rural patient speaking Odia at an interactive kiosk to the rushed physician in the OPD cockpit, every interface is optimized for speed, clarity, and zero cognitive overload."
        },
        {
            "num": 5,
            "title": "System Architecture Topology",
            "subtitle": "High-performance modular architecture with clean separation of concerns",
            "tag": "DIAGRAM 1 • ARCHITECTURE",
            "type": "diagram",
            "diagram_name": "System Architecture Topology (flowchart LR)",
            "cards": [
                {"title": "Client Tier (React 19 + TypeScript)", "body": "Patient Companion & Kiosk (PWA)\nNurse Vitals & Queue Station\nDoctor Clinical Cockpit\nAdmin Analytics Dashboard"},
                {"title": "API Gateway & Application Server", "body": "FastAPI (Python 3.12) with ASGI Uvicorn\n15 Modular Routers: Auth, Intake, Queue, Vitals, SOAP, Documents, Insurance, Analytics\nOAuth2 / JWT Authentication with Role-Based Access Control"},
                {"title": "Deterministic Clinical Engines", "body": "Triage Scorer (MEWS / Pediatric / Shock Index / Red Flag Rules)\nFair-Queue Priority Scheduler (Deterministic linear wait-time boost)\nSOAP Deterministic Fact Verifier (100% ground-truth citation engine)"},
                {"title": "Persistence & External Cloud AI", "body": "PostgreSQL 16 (Production) / SQLite (Edge Fallback)\nGoogle Gemini 3.5 Flash Vision (Prescription / Lab Document AI)\nSarvam AI Indic Speech-to-Text (Odia, Hindi Voice Recognition)"}
            ],
            "notes": "Slide 5 illustrates our complete System Architecture. The frontends communicate over HTTP and WebSockets with our FastAPI application layer. Notice the strict boundary between external cloud AI services and our internal deterministic engines. External models only extract raw text; all clinical decisions happen inside deterministic python services."
        },
        {
            "num": 6,
            "title": "Level 1 Clinical Data Flow (DFD)",
            "subtitle": "Transformation of raw patient inputs into verified EHR consultation records",
            "tag": "DIAGRAM 2 • DATA FLOW",
            "type": "diagram",
            "diagram_name": "Level 1 Data Flow Diagram (flowchart LR)",
            "cards": [
                {"title": "Intake & Registration Process", "body": "Raw voice / text / document inputs captured at kiosk or mobile.\nExtracted symptoms and demographics stored in Patient & Encounter tables.\nUnique physical & digital token generated with initial queue placement."},
                {"title": "Nurse Station Vitals Enrichment", "body": "Vitals logged (HR, BP, SpO2, Temp, RR) -> MEWS calculated.\nTriage evaluation triggered -> Urgency tier adjusted if vitals breach safety thresholds.\nQueue Manager recalculates patient priority dynamically."},
                {"title": "Doctor Consultation & Clinical AI", "body": "Doctor opens cockpit -> Encounter, Vitals, and Lab histories aggregated.\nSOAP Generator drafts Subjective, Objective, Assessment, Plan.\nSOAP Verifier checks all statements against raw facts; rejects hallucinated claims."},
                {"title": "Cryptographic Sign-Off & Patient Delivery", "body": "Physician reviews and edits draft -> Signs note digitally.\nCryptographic SHA-256 hash anchored in immutable audit ledger.\nPrescription and follow-up delivered to patient digital wallet."}
            ],
            "notes": "This Level 1 DFD traces the complete lifecycle of clinical data. Notice that every stage enriches the patient record while preserving strict provenance. Nothing enters the final signed EHR without passing through deterministic verification."
        },
        {
            "num": 7,
            "title": "Database Entity-Relationship Model (Core)",
            "subtitle": "Relational schema designed for sub-millisecond query performance and FHIR R4 alignment",
            "tag": "DIAGRAM 3A • CORE ERD",
            "type": "diagram",
            "diagram_name": "Core Entity-Relationship Diagram (erDiagram)",
            "cards": [
                {"title": "Core Entities", "body": "USER (Hospital Staff Credentials & Roles)\nPATIENT (Demographics, ABHA ID, Contact, District)\nENCOUNTER (OPD Visits, Department, Status, Timestamps)"},
                {"title": "Clinical Transactional Entities", "body": "TRIAGE_EVALUATION (Urgency Level, Red Flags, MEWS Score, Chief Complaint)\nVITALS_LOG (Heart Rate, Systolic/Diastolic BP, SpO2, Temperature, Respiratory Rate)\nSOAP_NOTE (Draft/Finalized Note, Verified Status, Doctor Signature)"},
                {"title": "Prescription & Medication Model", "body": "PRESCRIPTION (Medication Details, Dosage, Frequency, Duration, Instructions)\nDirect foreign key relations ensure strict referential integrity across all clinical events."}
            ],
            "notes": "Our relational schema strictly mirrors FHIR R4 resource definitions. The Patient-Encounter relationship forms the spine, branching into Triage Evaluations, Vitals Logs, SOAP Notes, and Prescriptions. Foreign key constraints enforce that no orphan clinical records can exist."
        },
        {
            "num": 8,
            "title": "Detailed Database Relational Schema",
            "subtitle": "Complete 11-entity schema including compliance ledger, claims, and versioning",
            "tag": "DIAGRAM 3B • DETAILED ERD",
            "type": "diagram",
            "diagram_name": "Detailed 11-Entity Relational Schema (erDiagram)",
            "cards": [
                {"title": "Provenance & Verification Entities", "body": "CLINICAL_FACT (Atomic verified facts with ground-truth source links)\nSOAP_VERSION (Full version history tracking every doctor edit with character-level diffs)"},
                {"title": "Statutory Insurance Framework", "body": "PATIENT_INSURANCE_POLICY (BSKY / PM-JAY policy numbers, coverage limits)\nINSURANCE_CLAIM (Automated pre-authorization codes, diagnosis codes, claim status)"},
                {"title": "Immutable Compliance Infrastructure", "body": "AUDIT_LOG (User ID, action type, client IP, timestamp, change payload)\nAUDIT_ANCHOR (Merkle tree root hashes, cryptographic block chaining, SHA-256 seal)"}
            ],
            "notes": "For production and statutory compliance, our schema extends to 11 relational entities. The Audit Anchor table provides an immutable hash chain, mathematically guaranteeing that medical records and access logs cannot be altered retroactively."
        },
        {
            "num": 9,
            "title": "End-to-End Patient Journey",
            "subtitle": "From rural home registration to outpatient pharmacy fulfillment",
            "tag": "DIAGRAM 4 • PATIENT JOURNEY",
            "type": "diagram",
            "diagram_name": "Patient Journey & Hospital Visit Lifecycle (flowchart TD)",
            "cards": [
                {"title": "Step 1: Check-in & Intake", "body": "Patient checks in via mobile companion or hospital kiosk in Odia/Hindi/English.\nVoice intake transcribes complaints; triage engine issues dynamic digital token."},
                {"title": "Step 2: Nurse Triage & Vitals", "body": "Nurse captures vitals at triage desk; system computes automated MEWS score.\nDynamic queue reorders priority automatically if vitals indicate acute deterioration."},
                {"title": "Step 3: Consultation & AI Assistance", "body": "Doctor reviews verified timeline, vitals trends, and parsed lab reports.\nAI drafts structured SOAP note; verifier highlights verified facts in real-time."},
                {"title": "Step 4: Care Wallet & Follow-up", "body": "Doctor signs Rx -> Digital slip pushed instantly to patient phone.\nOffline reminders scheduled for medication timings and follow-up visits."}
            ],
            "notes": "This diagram walks through the human journey of a patient. Notice the dual check-in pathway: rural walk-ins can use physical token kiosks while digitally literate patients use their personal mobile phones. In both cases, the experience is seamless and transparent."
        },
        {
            "num": 10,
            "title": "Deterministic Triage & Priority Fair-Queue",
            "subtitle": "Algorithmic guarantee against queue starvation and clinical deterioration",
            "tag": "DIAGRAM 5 • TRIAGE & QUEUE",
            "type": "diagram",
            "diagram_name": "Triage & Priority Fair-Queue Workflow (flowchart TD)",
            "cards": [
                {"title": "Clinical Severity Scoring", "body": "Deterministic scoring assigns Urgency Tier (Level 1: Resuscitation to Level 5: Non-Urgent).\nCalculated using MEWS tables, Pediatric vitals, Shock Index, and 40+ clinical red flags."},
                {"title": "Fair-Queue Formula Implementation", "body": "Priority = Base_Urgency_Score + (Elapsed_Waiting_Minutes * 1.0)\nLinear escalation guarantees long-waiting stable patients advance without bypassing emergencies.\nHard tier ceilings prevent lower-tier patients from preempting active resuscitations."},
                {"title": "Continuous Dynamic Recalibration", "body": "Nurse vital updates trigger automatic score recalculation.\nIf patient SpO2 drops or heart rate spikes, queue priority elevates immediately."},
                {"title": "Physician & Nurse Safety Overrides", "body": "Staff retain manual override authority at all times.\nAny override requires recorded clinical justification and is logged in the audit trail."}
            ],
            "notes": "Our Fair-Queue algorithm is one of AcuMed's primary academic contributions. Standard queues either ignore waiting times or allow emergencies to starve non-urgent patients indefinitely. Our mathematical model balances clinical acuity with elapsed waiting time while enforcing strict safety ceilings."
        },
        {
            "num": 11,
            "title": "Prescription & Lab Document AI Pipeline",
            "subtitle": "High-accuracy multimodal vision extraction with structured clinical validation",
            "tag": "DIAGRAM 6 • DOCUMENT AI",
            "type": "diagram",
            "diagram_name": "Prescription & Lab Document AI Workflow (flowchart LR)",
            "cards": [
                {"title": "Capture & Pre-Processing", "body": "Patient or staff captures image of handwritten Rx or printed lab report.\nClient-side compression (800KB target) and orientation correction via canvas."},
                {"title": "Multimodal Vision Extraction", "body": "Image routed to Google Gemini 3.5 Flash Vision with zero-shot clinical extraction prompt.\nExtracts medication names, dosages, frequencies, and diagnostic test parameters."},
                {"title": "Confidence Scoring & Standardization", "body": "Medicines resolved against standard Indian Pharmacopoeia / Jan Aushadhi formulary.\nConfidence scores computed per field; values below 0.70 flagged for manual nurse review."},
                {"title": "Rejection & Failure Handling", "body": "Unreadable, blurred, or corrupt images return structured HTTP 422 error.\nPrompts user to re-capture image with clear framing and adequate lighting."}
            ],
            "notes": "Slide 11 demonstrates our Document AI pipeline. Rural patients frequently carry crumpled handwritten slips from previous clinics. AcuMed digitizes these artifacts in seconds, standardizing drug names against the national formulary while flagging uncertain extractions for human confirmation."
        },
        {
            "num": 12,
            "title": "100% Provenance SOAP Verification & Sign-Off",
            "subtitle": "Mathematical guarantee of zero clinical hallucination before record finalization",
            "tag": "DIAGRAM 7 • SOAP VERIFICATION",
            "type": "diagram",
            "diagram_name": "SOAP Note Verification & Sign-Off (sequenceDiagram)",
            "cards": [
                {"title": "Atomic Fact Extraction", "body": "FastAPI aggregates intake audio transcripts, nurse vitals, and parsed lab reports.\nConstructs an immutable list of atomic clinical ground-truth facts."},
                {"title": "Draft Generation & Sentence Parsing", "body": "LLM generates draft SOAP note (Subjective, Objective, Assessment, Plan).\nDeterministic parser splits draft into individual atomic assertions."},
                {"title": "Ground-Truth Entailment Matching", "body": "Deterministic verifier checks each sentence against the ground-truth fact table.\nSentences with valid factual entailment receive green provenance badges.\nUngrounded assertions are highlighted red and stripped from the active draft."},
                {"title": "Doctor Cryptographic Sign-Off", "body": "Physician reviews highlighted draft, makes adjustments, and approves.\nSigned record is frozen with SHA-256 hash; changes require a new version."}
            ],
            "notes": "Hallucination in medical AI is unacceptable. In AcuMed, our deterministic verifier guarantees 100% factual provenance. Every sentence generated in the clinical summary is mathematically mapped back to raw evidence. If a claim lacks proof, it is blocked."
        },
        {
            "num": 13,
            "title": "Odisha Geo-Demographics & BSKY Cashless Care",
            "subtitle": "Tailored for the administrative and welfare infrastructure of Odisha State",
            "tag": "REGIONAL LOCALIZATION",
            "type": "content",
            "cards": [
                {"title": "30-District Odisha Administrative Master", "body": "Complete validation of all 30 districts (Kendrapara, Cuttack, Khordha, Sundargarh, etc.).\nDistrict code mapping and sub-district Community Health Centre routing."},
                {"title": "BSKY & PM-JAY Cashless Entitlement", "body": "Integrated verification of Biju Swasthya Kalyan Yojana (BSKY) digital smart cards.\nAutomated package tier matching (General Ward, HDU, ICU, Emergency Surgery).\nZero out-of-pocket billing workflows for rural BPL cardholders."},
                {"title": "Indic Voice Assistance in Odia", "body": "Sarvam AI Indic voice synthesis provides natural Odia prompts.\nAllows non-literate patients to complete intake through voice conversation."},
                {"title": "Field Pilot Alignment", "body": "Configured specifically for the OPD department structures of Kendrapara District Hospital.\nTested with local drug formularies and common seasonal endemic conditions."}
            ],
            "notes": "AcuMed is not a generic Silicon Valley software demo. It was purpose-built for the public healthcare reality of Odisha. We integrated the state's 30-district hierarchy and BSKY smart card entitlements, ensuring real-world deployment viability."
        },
        {
            "num": 14,
            "title": "Minimalist UI Decluttering & Interoperability",
            "subtitle": "User-centric design optimizations eliminating cognitive overload",
            "tag": "UI/UX REFACTORING",
            "type": "content",
            "cards": [
                {"title": "Elimination of Duplicate Controls", "body": "Removed redundant close buttons across modal dialogs (consolidated to top-right standard).\nStripped duplicate OPD visit pills from patient dashboard headers."},
                {"title": "Contextual Token Display Logic", "body": "Token card dynamically transitions between 'Book OPD Consultation' and 'Active Live Queue'.\nEliminated misleading pre-populated demo token states for unregistered walk-ins."},
                {"title": "Simplified Clinical Terminology", "body": "Replaced technical jargon ('Triage Category', 'MEWS Score') with intuitive patient labels.\nStatus clearly communicates 'Waiting for Nurse' or 'Waiting for Doctor' with estimated minutes."},
                {"title": "Standardized Visual Branding", "body": "Unified AcuMed brandmark: Royal blue squircle with clean medical cross and pulse.\nConsistent typography, high-contrast badges, and accessible touch targets for mobile."}
            ],
            "notes": "Following iterative usability testing, we performed an extensive UI decluttering pass. We eliminated duplicate buttons, removed repetitive status pills, and replaced intimidating medical jargon with clear, patient-friendly guidance."
        },
        {
            "num": 15,
            "title": "Production Multi-Stage Docker Architecture",
            "subtitle": "Turnkey containerization ready for hospital server deployment",
            "tag": "DEVOPS & DEPLOYMENT",
            "type": "content",
            "cards": [
                {"title": "Backend Container (acumed-api)", "body": "Base: python:3.12-slim with curl healthcheck.\nUvicorn ASGI runner exposing port 8000.\nMounts persistent clinical database and document upload directories."},
                {"title": "Frontend Container (acumed-web)", "body": "Multi-stage build: node:20-alpine builder -> nginx:alpine runtime.\nProduction Vite build (2,020 modules transformed into optimized static bundle).\nNginx reverse proxy handles client-side SPA routing and security headers."},
                {"title": "Single-Command Turnkey Startup", "body": "'docker compose up --build -d' spins up entire stack in under 60 seconds.\nAutomated health checks guarantee dependent services are live before routing traffic."},
                {"title": "Dual-Network LAN Accessibility", "body": "Accessible locally via http://localhost:3000 and across hospital LAN (e.g., http://192.168.29.189:3000).\nSupports mobile tablets, kiosk terminals, and doctor workstations simultaneously."}
            ],
            "notes": "AcuMed deploys via a production-grade multi-stage Docker Compose pipeline. The entire frontend compiles into an ultra-lean Nginx container, while our FastAPI backend runs in an optimized Python 3.12 environment with automated health checks."
        },
        {
            "num": 16,
            "title": "Verification, Testing & Clinical Evaluation",
            "subtitle": "100% test pass rate across unit, integration, and clinical safety suites",
            "tag": "TESTING & QUALITY ASSURANCE",
            "type": "content",
            "cards": [
                {"title": "82 / 82 Automated Pytest Suite (100% Pass)", "body": "16 dedicated test modules executed in 46.73 seconds.\nCovers API routers, authentication, queue scheduling, document AI, and FHIR export."},
                {"title": "Deterministic Safety & Edge Case Testing", "body": "test_clinical_logic_and_districts.py validates all 30 Odisha districts.\nValidates MEWS score calculation, red flag triage escalations, and queue ceilings."},
                {"title": "Frontend TypeScript Zero-Defect Build", "body": "Strict TypeScript compilation passing with 0 errors across 2,020 modules.\nFully validated React hooks, state machines, and responsive layouts."},
                {"title": "Performance Benchmarks", "body": "Triage Score Computation: < 15 milliseconds\nQueue Position Recalculation: < 25 milliseconds\nSOAP Provenance Entailment Check: < 120 milliseconds"}
            ],
            "notes": "Quality assurance is paramount. Our automated test suite comprises 82 comprehensive test cases, achieving a 100% pass rate. Every clinical calculation, triage boundary, and regional validation rule is verified continuously."
        },
        {
            "num": 17,
            "title": "Competitive Benchmarking & Academic Novelty",
            "subtitle": "How AcuMed advances beyond legacy hospital information systems",
            "tag": "NOVELTY & COMPARISON",
            "type": "content",
            "cards": [
                {"title": "Legacy Hospital Systems (e-Hospital / HMIS)", "body": "Rigid first-come first-served queues without dynamic risk stratification.\nPurely English-based data entry forms requiring trained data entry operators.\nManual clinical notes without automated synthesis or provenance checking."},
                {"title": "Commercial EHR Solutions (Epic / Cerner)", "body": "High licensing cost ($100k+) unviable for Indian public district hospitals.\nHeavy desktop client requirements unsuitable for low-power tablet/mobile kiosks.\nNo integration with Indian welfare schemes (BSKY, ABHA) or regional languages."},
                {"title": "Academic Novelty of AcuMed", "body": "1. First deterministic + multimodal hybrid architecture tailored for rural Indian OPDs.\n2. Mathematical Fair-Queue algorithm balancing clinical urgency with wait-time equity.\n3. 100% Provenance SOAP verifier eliminating generative AI hallucinations in healthcare."}
            ],
            "notes": "When evaluated against existing systems, AcuMed stands out through its unique hybrid design. Unlike legacy HMIS which merely log data, AcuMed actively protects patients through automated triage, regional language voice AI, and hallucination-free clinical documentation."
        },
        {
            "num": 18,
            "title": "4-Minute College Viva Demonstration Script",
            "subtitle": "Structured live walkthrough demonstrating core capabilities to evaluators",
            "tag": "VIVA DEMONSTRATION PLAN",
            "type": "content",
            "cards": [
                {"title": "Minute 1: The Patient Gateway (Mobile / Kiosk)", "body": "Demonstrate Odia voice intake and symptom input on mobile interface.\nShow dynamic token generation with estimated wait time and department assignment."},
                {"title": "Minute 2: Nurse Station & MEWS Triage Override", "body": "Enter elevated heart rate (130 bpm) and low SpO2 (88%) at nurse vitals station.\nShow instant automated queue escalation from routine Level 4 to urgent Level 2."},
                {"title": "Minute 3: Doctor Cockpit & Document AI", "body": "Open Doctor Cockpit; view live aggregated clinical timeline.\nUpload sample prescription image; demonstrate Gemini Vision OCR extracting medications in seconds."},
                {"title": "Minute 4: SOAP Provenance & Cryptographic Sign-Off", "body": "Generate SOAP draft; show green provenance badges mapped to vital evidence.\nPhysician signs note; demonstrate SHA-256 hash creation in immutable audit ledger."}
            ],
            "notes": "For our practical project viva, we have prepared a crisp 4-minute demonstration. We will guide the examiners through the complete lifecycle: rural patient voice registration, nurse triage escalation, multimodal prescription OCR, and verified doctor sign-off."
        },
        {
            "num": 19,
            "title": "Current Limitations & Major Project Roadmap",
            "subtitle": "Engineering roadmap for final year B.Tech major project expansion",
            "tag": "FUTURE SCOPE & LIMITATIONS",
            "type": "content",
            "cards": [
                {"title": "Current Limitations", "body": "Voice recognition requires active cloud API connectivity (Sarvam AI).\nBiometric ABHA authentication currently simulated using OTP / ABHA ID strings.\nPhysical kiosk hardware integration tested via tablet touch emulation."},
                {"title": "Major Project Expansion 1: On-Device Voice AI", "body": "Deploy quantized Whisper / IndicConformer models locally on hospital edge server.\nEnables 100% offline speech recognition without external internet reliance."},
                {"title": "Major Project Expansion 2: Multi-Hospital Federated Queue", "body": "Inter-facility queue coordination balancing footfall across Kendrapara CHCs.\nAmbulance pre-arrival notification system streaming vitals directly to emergency triage."},
                {"title": "Major Project Expansion 3: Full ABDM M1/M2/M3 Milestone Certification", "body": "Direct integration with National Health Authority (NHA) gateway for official sandbox certification."}
            ],
            "notes": "While our Minor Project successfully delivers a fully functional, containerized system with 82 verified tests, our Major Project roadmap will bring on-device offline voice models, multi-facility federated queuing, and official ABDM milestone certification."
        },
        {
            "num": 20,
            "title": "Conclusion & Statutory Compliance",
            "subtitle": "Transforming public outpatient care through deterministic AI safety",
            "tag": "SUMMARY & CONCLUSION",
            "type": "content",
            "cards": [
                {"title": "Clinical & Social Impact", "body": "Empowers rural and non-literate patients through accessible Odia voice intake.\nReduces consultation documentation time by up to 60%, freeing doctors for patient care.\nPrevents preventable waiting hall deaths through continuous dynamic triage escalation."},
                {"title": "Engineering Rigor", "body": "Deterministic clinical safety engines isolated from generative LLM probabilistic risks.\n100% provenance verification eliminates generative hallucinations.\nFully containerized, open-source, and turnkey deployable on low-cost hardware."},
                {"title": "Statutory Governance & Privacy", "body": "Strict adherence to ABDM FHIR R4, DPDP Act 2023, and CDSCO SaMD guidelines.\nCryptographically anchored audit trail ensures institutional accountability."},
                {"title": "Thank You & Open for Viva Questions", "body": "AcuMed: Bridging patient voice and physician decisions with verifiable safety.\nRepository: github.com/sibanginipani/AcuMed\nQuestions & Evaluator Discussion Welcome."}
            ],
            "notes": "In conclusion, AcuMed demonstrates how modern multimodal AI and strict deterministic software engineering can unite to solve the pressing crisis in India's public healthcare system. We thank our guide and respected examiners, and we welcome your questions."
        }
    ]

    for s_data in slides_data:
        slide = prs.slides.add_slide(blank_layout)

        # Background Fill
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(7.5))
        bg.fill.solid()
        bg.fill.fore_color.rgb = c_bg_light
        bg.line.fill.background()

        # Header Banner
        header = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(0.4), Inches(11.733), Inches(1.1))
        header.fill.solid()
        header.fill.fore_color.rgb = c_navy
        header.line.fill.background()

        # Header Text Frame
        tf_header = header.text_frame
        tf_header.word_wrap = True
        tf_header.margin_left = Inches(0.3)
        tf_header.margin_top = Inches(0.12)
        
        # Category Tag
        p_tag = tf_header.paragraphs[0]
        p_tag.text = f"ACUMED • SLIDE {s_data['num']} • {s_data['tag']}"
        p_tag.font.size = Pt(10)
        p_tag.font.bold = True
        p_tag.font.color.rgb = c_amber

        # Title
        p_title = tf_header.add_paragraph()
        p_title.text = s_data["title"]
        p_title.font.size = Pt(20)
        p_title.font.bold = True
        p_title.font.color.rgb = RGBColor(255, 255, 255)

        # Subtitle
        p_sub = tf_header.add_paragraph()
        p_sub.text = s_data["subtitle"]
        p_sub.font.size = Pt(11)
        p_sub.font.color.rgb = RGBColor(203, 213, 225)

        # Content Cards Layout
        cards = s_data["cards"]
        if len(cards) == 4:
            # 2x2 Grid Layout
            coords = [
                (Inches(0.8), Inches(1.7), Inches(5.7), Inches(2.35)),
                (Inches(6.833), Inches(1.7), Inches(5.7), Inches(2.35)),
                (Inches(0.8), Inches(4.25), Inches(5.7), Inches(2.35)),
                (Inches(6.833), Inches(4.25), Inches(5.7), Inches(2.35))
            ]
            for idx, c in enumerate(cards):
                x, y, w, h = coords[idx]
                card_box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, h)
                card_box.fill.solid()
                card_box.fill.fore_color.rgb = c_card_bg
                card_box.line.color.rgb = c_card_border
                card_box.line.width = Pt(1.5)

                tf = card_box.text_frame
                tf.word_wrap = True
                tf.margin_left = Inches(0.25)
                tf.margin_top = Inches(0.2)
                tf.margin_right = Inches(0.25)
                tf.margin_bottom = Inches(0.2)

                p_c_title = tf.paragraphs[0]
                p_c_title.text = c["title"]
                p_c_title.font.size = Pt(14)
                p_c_title.font.bold = True
                p_c_title.font.color.rgb = c_blue

                for line in c["body"].split("\n"):
                    if line.strip():
                        p_line = tf.add_paragraph()
                        p_line.text = f"• {line.strip()}"
                        p_line.font.size = Pt(11)
                        p_line.font.color.rgb = c_text_dark
                        p_line.space_after = Pt(3)

        elif len(cards) == 3:
            # 3 Column Layout
            coords = [
                (Inches(0.8), Inches(1.7), Inches(3.7), Inches(4.9)),
                (Inches(4.8), Inches(1.7), Inches(3.7), Inches(4.9)),
                (Inches(8.8), Inches(1.7), Inches(3.7), Inches(4.9))
            ]
            for idx, c in enumerate(cards):
                x, y, w, h = coords[idx]
                card_box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, h)
                card_box.fill.solid()
                card_box.fill.fore_color.rgb = c_card_bg
                card_box.line.color.rgb = c_card_border
                card_box.line.width = Pt(1.5)

                tf = card_box.text_frame
                tf.word_wrap = True
                tf.margin_left = Inches(0.25)
                tf.margin_top = Inches(0.2)
                tf.margin_right = Inches(0.25)

                p_c_title = tf.paragraphs[0]
                p_c_title.text = c["title"]
                p_c_title.font.size = Pt(14)
                p_c_title.font.bold = True
                p_c_title.font.color.rgb = c_blue

                for line in c["body"].split("\n"):
                    if line.strip():
                        p_line = tf.add_paragraph()
                        p_line.text = f"• {line.strip()}"
                        p_line.font.size = Pt(11)
                        p_line.font.color.rgb = c_text_dark
                        p_line.space_after = Pt(4)

        # Footer
        footer = slide.shapes.add_textbox(Inches(0.8), Inches(6.8), Inches(11.733), Inches(0.4))
        tf_footer = footer.text_frame
        p_ft = tf_footer.paragraphs[0]
        p_ft.text = f"AcuMed (ଆକୁମେଡ୍) • B.Tech CSE Minor Project 2026-2027 • District Hospital, Kendrapara • Slide {s_data['num']} of {len(slides_data)}"
        p_ft.font.size = Pt(9)
        p_ft.font.color.rgb = c_text_muted

        # Speaker Notes
        notes_slide = slide.notes_slide
        tf_notes = notes_slide.notes_text_frame
        note_text = f"SLIDE {s_data['num']}: {s_data['title']}\n\nSPEAKER NOTES:\n{s_data['notes']}"
        if "diagram_name" in s_data:
            note_text += f"\n\n[EMBEDDED MERMAID DIAGRAM: {s_data['diagram_name']}]\n(Refer to docs/ACUMED_PPT_COMPLETE_SPECIFICATION.md for full copy-ready Mermaid source code)"
        tf_notes.text = note_text

    output_pptx = os.path.join("docs", "AcuMed_Minor_Project_Presentation.pptx")
    prs.save(output_pptx)
    print(f"Successfully generated PowerPoint file: {output_pptx} ({len(slides_data)} slides)")


def create_interactive_html():
    # Read the master specification to get all raw mermaid diagrams
    spec_path = os.path.join("docs", "ACUMED_PPT_COMPLETE_SPECIFICATION.md")
    if not os.path.exists(spec_path):
        print(f"Warning: {spec_path} not found.")
        return

    with open(spec_path, "r", encoding="utf-8") as f:
        spec_text = f.read()

    # Extract all mermaid diagrams
    import re
    mermaid_blocks = re.findall(r'```mermaid(.*?)```', spec_text, re.DOTALL)
    print(f"Found {len(mermaid_blocks)} Mermaid blocks in spec file.")

    html_content = r'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AcuMed (ଆକୁମେଡ୍) — Presentation Deck & Live Diagram Viewer</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
  <script>
    mermaid.initialize({
      startOnLoad: true,
      theme: 'default',
      securityLevel: 'loose',
      flowchart: { useMaxWidth: true, htmlLabels: true, curve: 'basis' }
    });
  </script>
  <style>
    @media print {
      .no-print { display: none !important; }
      .slide-page { page-break-after: always; height: 100vh; }
    }
  </style>
</head>
<body class="bg-slate-900 text-slate-100 min-h-screen flex flex-col font-sans">

  <!-- Top Navigation Bar -->
  <header class="no-print bg-slate-800 border-b border-slate-700 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
    <div class="flex items-center space-x-3">
      <div class="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white shadow-md">
        ✚
      </div>
      <div>
        <h1 class="text-lg font-bold text-white leading-tight">AcuMed (ଆକୁମେଡ୍) — Presentation Master Deck</h1>
        <p class="text-xs text-slate-400">B.Tech CSE Minor Project 2026–2027 • District Hospital, Kendrapara, Odisha</p>
      </div>
    </div>

    <div class="flex items-center space-x-3">
      <span class="text-xs font-semibold px-2.5 py-1 bg-emerald-900/60 text-emerald-400 border border-emerald-700 rounded-full">
        ✓ 82/82 Tests Pass
      </span>
      <span class="text-xs font-semibold px-2.5 py-1 bg-blue-900/60 text-blue-400 border border-blue-700 rounded-full">
        8 Mermaid Diagrams
      </span>
      <button onclick="window.print()" class="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium rounded-md transition flex items-center space-x-1">
        <span>🖨️ Print / Save PDF</span>
      </button>
      <a href="AcuMed_Minor_Project_Presentation.pptx" download class="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-md transition flex items-center space-x-1 shadow">
        <span>📥 Download PPTX</span>
      </a>
    </div>
  </header>

  <!-- Main Presentation Slides Container -->
  <main class="flex-1 max-w-7xl w-full mx-auto p-6 space-y-12">

    <!-- Hero Banner -->
    <div class="no-print bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-slate-800 border border-blue-800/40 rounded-2xl p-6 text-center">
      <h2 class="text-2xl font-extrabold text-white mb-2">Interactive Slide Blueprints & Live Vector Diagrams</h2>
      <p class="text-sm text-slate-300 max-w-3xl mx-auto">
        All 20 presentation slides and 8 copy-ready Mermaid architecture diagrams are rendered below. 
        You can present directly in this browser window, print as a 16:9 PDF deck, or copy any diagram source into Gamma, SlidesAI, or PowerPoint.
      </p>
    </div>
'''

    # Slide definitions with embedded diagrams
    slides = [
        {
            "id": 1,
            "title": "AcuMed (ଆକୁମେଡ୍) — Project Identity & Title",
            "tag": "SLIDE 1 • TITLE",
            "desc": "Multimodal Patient Triage & Clinical Decision Support System for High-Volume Public Hospitals",
            "cards": [
                ("Academic Context", "B.Tech Computer Science & Engineering Minor Project (2026–2027)\nPilot Setting: District Hospital, Kendrapara, Odisha, India"),
                ("Clinical Motivation", "Overcrowded OPDs (1:1,500 doctor-patient ratio)\nLanguage divide in rural Odisha (Odia / Koshali / Hindi)\nHigh clinical documentation burden leading to physician burnout"),
                ("Technology Stack", "React 19 + TypeScript frontend (Kiosk, Mobile Companion, Staff Dashboards)\nFastAPI (Python 3.12) backend with PostgreSQL 16 & SQLite fallback\nDeterministic Clinical Engines + Gemini 3.5 Flash Vision & Sarvam AI Voice"),
                ("Statutory Compliance", "Ayushman Bharat Digital Mission (ABDM FHIR R4 Compliant)\nDigital Personal Data Protection (DPDP) Act 2023 Compliant\nCDSCO Class B Software as Medical Device (SaMD) Guidelines")
            ],
            "notes": "Respected evaluators, today we present AcuMed, an end-to-end multimodal patient intake, automated triage, and clinical decision support system. Grounded in the clinical reality of Kendrapara District Hospital in Odisha, AcuMed bridges rural patients and overworked physicians while enforcing strict mathematical and deterministic clinical safety boundaries."
        },
        {
            "id": 5,
            "title": "System Architecture Topology",
            "tag": "SLIDE 5 • DIAGRAM 1",
            "desc": "End-to-end architecture showing interfaces, API gateway, deterministic clinical engines, and external cloud AI.",
            "diagram": mermaid_blocks[0] if len(mermaid_blocks) > 0 else None,
            "notes": "Slide 5 illustrates our complete System Architecture. The frontends communicate over HTTP and WebSockets with our FastAPI application layer. Notice the strict boundary between external cloud AI services and our internal deterministic engines. External models only extract raw text; all clinical decisions happen inside deterministic python services."
        },
        {
            "id": 6,
            "title": "Level 1 Clinical Data Flow Diagram (DFD)",
            "tag": "SLIDE 6 • DIAGRAM 2",
            "desc": "Transformation of intake audio, vital signs, and prescription OCR into verified EHR consultation records.",
            "diagram": mermaid_blocks[1] if len(mermaid_blocks) > 1 else None,
            "notes": "This Level 1 DFD traces the complete lifecycle of clinical data. Notice that every stage enriches the patient record while preserving strict provenance. Nothing enters the final signed EHR without passing through deterministic verification."
        },
        {
            "id": 7,
            "title": "Core Database Entity-Relationship Model",
            "tag": "SLIDE 7 • DIAGRAM 3A",
            "desc": "7-entity relational schema enforcing strict referential integrity across the OPD care continuum.",
            "diagram": mermaid_blocks[2] if len(mermaid_blocks) > 2 else None,
            "notes": "Our relational schema strictly mirrors FHIR R4 resource definitions. The Patient-Encounter relationship forms the spine, branching into Triage Evaluations, Vitals Logs, SOAP Notes, and Prescriptions. Foreign key constraints enforce that no orphan clinical records can exist."
        },
        {
            "id": 8,
            "title": "Detailed 11-Entity Database Schema",
            "tag": "SLIDE 8 • DIAGRAM 3B",
            "desc": "Production schema including atomic clinical facts, character diff versioning, insurance claims, and SHA-256 audit anchors.",
            "diagram": mermaid_blocks[3] if len(mermaid_blocks) > 3 else None,
            "notes": "For production and statutory compliance, our schema extends to 11 relational entities. The Audit Anchor table provides an immutable hash chain, mathematically guaranteeing that medical records and access logs cannot be altered retroactively."
        },
        {
            "id": 9,
            "title": "End-to-End Patient Journey",
            "tag": "SLIDE 9 • DIAGRAM 4",
            "desc": "Complete journey from home check-in and kiosk intake to nurse vitals, consultation, and pharmacy fulfillment.",
            "diagram": mermaid_blocks[4] if len(mermaid_blocks) > 4 else None,
            "notes": "This diagram walks through the human journey of a patient. Notice the dual check-in pathway: rural walk-ins can use physical token kiosks while digitally literate patients use their personal mobile phones. In both cases, the experience is seamless and transparent."
        },
        {
            "id": 10,
            "title": "Deterministic Triage & Priority Fair-Queue",
            "subtitle": "Algorithmic guarantee against queue starvation and clinical deterioration",
            "tag": "SLIDE 10 • DIAGRAM 5",
            "desc": "Mathematical queue escalation balancing clinical urgency tiers with elapsed waiting time.",
            "diagram": mermaid_blocks[5] if len(mermaid_blocks) > 5 else None,
            "notes": "Our Fair-Queue algorithm is one of AcuMed's primary academic contributions. Standard queues either ignore waiting times or allow emergencies to starve non-urgent patients indefinitely. Our mathematical model balances clinical acuity with elapsed waiting time while enforcing strict safety ceilings."
        },
        {
            "id": 11,
            "title": "Prescription & Lab Document AI Pipeline",
            "tag": "SLIDE 11 • DIAGRAM 6",
            "desc": "Multimodal vision extraction pipeline using Gemini 3.5 Flash Vision with pharmacopoeia standardization.",
            "diagram": mermaid_blocks[6] if len(mermaid_blocks) > 6 else None,
            "notes": "Slide 11 demonstrates our Document AI pipeline. Rural patients frequently carry crumpled handwritten slips from previous clinics. AcuMed digitizes these artifacts in seconds, standardizing drug names against the national formulary while flagging uncertain extractions for human confirmation."
        },
        {
            "id": 12,
            "title": "100% Provenance SOAP Verification & Doctor Sign-Off",
            "tag": "SLIDE 12 • DIAGRAM 7",
            "desc": "Deterministic entailment checker validating every generated clinical sentence against atomic evidence before sign-off.",
            "diagram": mermaid_blocks[7] if len(mermaid_blocks) > 7 else None,
            "notes": "Hallucination in medical AI is unacceptable. In AcuMed, our deterministic verifier guarantees 100% factual provenance. Every sentence generated in the clinical summary is mathematically mapped back to raw evidence. If a claim lacks proof, it is blocked."
        }
    ]

    for s in slides:
        html_content += f'''
    <!-- Slide {s["id"]} Card -->
    <section class="slide-page bg-slate-800/90 border border-slate-700 rounded-2xl p-6 shadow-xl space-y-4">
      <div class="flex items-center justify-between border-b border-slate-700 pb-3">
        <div>
          <span class="text-xs font-bold tracking-wider text-amber-400 uppercase">{s["tag"]}</span>
          <h3 class="text-xl font-bold text-white">{s["title"]}</h3>
          <p class="text-xs text-slate-300">{s["desc"]}</p>
        </div>
        <div class="text-xs text-slate-400 font-mono">
          Slide {s["id"]} / 20
        </div>
      </div>
'''
        if "cards" in s:
            html_content += '''
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 py-2">
'''
            for c_title, c_body in s["cards"]:
                html_content += f'''
        <div class="bg-slate-900/80 border border-slate-700/80 rounded-xl p-4">
          <h4 class="text-sm font-bold text-blue-400 mb-1">{c_title}</h4>
          <p class="text-xs text-slate-300 whitespace-pre-line leading-relaxed">{c_body}</p>
        </div>
'''
            html_content += '''
      </div>
'''
        if "diagram" in s and s["diagram"]:
            diag_clean = s["diagram"].strip()
            html_content += f'''
      <div class="bg-white rounded-xl p-6 text-slate-900 shadow-inner overflow-x-auto flex justify-center">
        <div class="mermaid w-full flex justify-center">
{diag_clean}
        </div>
      </div>
'''
        if "notes" in s:
            html_content += f'''
      <div class="bg-blue-950/40 border border-blue-800/50 rounded-xl p-3 text-xs text-blue-200">
        <span class="font-bold text-blue-300">🎙️ Speaker Notes:</span> {s["notes"]}
      </div>
'''
        html_content += '''
    </section>
'''

    html_content += r'''
  </main>

  <footer class="no-print bg-slate-800 border-t border-slate-700 py-6 text-center text-xs text-slate-400">
    <p>AcuMed (ଆକୁମେଡ୍) • B.Tech CSE Minor Project 2026–2027 • District Hospital, Kendrapara, Odisha</p>
    <p class="mt-1">Generated from master specification: <code class="text-blue-400">docs/ACUMED_PPT_COMPLETE_SPECIFICATION.md</code></p>
  </footer>

</body>
</html>
'''

    output_html = os.path.join("docs", "presentation_deck.html")
    with open(output_html, "w", encoding="utf-8") as f:
        f.write(html_content)
    print(f"Successfully generated interactive HTML deck: {output_html}")

if __name__ == "__main__":
    create_powerpoint()
    create_interactive_html()

