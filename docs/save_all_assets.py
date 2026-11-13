# -*- coding: utf-8 -*-
"""
AcuMed Complete Diagram Asset Exporter
Downloads all 8 diagrams in SVG and PNG formats to docs/diagrams/
Generates dedicated docs/MERMAID_DIAGRAMS_ONLY.md
Updates docs/presentation_deck.html with one-click download buttons
"""

import os
import time
import base64
import urllib.request

DIAGRAMS = [
    {
        "id": 1,
        "name": "diagram_1_system_architecture",
        "title": "System Architecture Topology",
        "slide": "Slide 5",
        "type": "flowchart LR",
        "code": """flowchart LR
    subgraph Clients ["1. Client Presentation Layer (React 19 + Vite)"]
        CPat["📱 Patient Companion & Kiosk<br/>(Mobile Responsive PWA)"]
        CStaff["🖥️ Hospital Staff Portal<br/>(Doctor, Nurse, Admin, IT)"]
    end

    subgraph EdgeProxy ["2. Containerized Edge Proxy (Nginx 1.27-Alpine)"]
        Nginx["🛡️ Nginx Reverse Proxy<br/>(Dual-Stack IPv4 / IPv6 :80)"]
    end

    subgraph AppCore ["3. Backend Core Services (FastAPI + Python 3.12)"]
        APIGateway["⚡ FastAPI Core Gateway<br/>(Pydantic v2 REST :8000)"]
        EventBus["📡 3-Tier Event Bus<br/>(BroadcastChannel + WS + DB)"]
        Engines["⚙️ Deterministic Clinical Engines<br/>• Manchester Triage Scorer (MTS)<br/>• Fair-Queue Priority (Ceilings)<br/>• 6-Point SOAP Verifier (V1-V6)<br/>• Chamber Dynamic Allocator"]
    end

    subgraph PerceptualAI ["4. Perceptual AI (Zero Decision Authority)"]
        GeminiOCR["👁️ Google Gemini 3.5 Flash<br/>(Prescription, Lab & BSKY OCR)"]
        SarvamVoice["🎙️ Sarvam AI Saaras<br/>(Indic Voice STT & TTS)"]
    end

    subgraph DataStorage ["5. Persistence & Cryptographic Audit"]
        RDBMS[("🗄️ Relational Database<br/>PostgreSQL 16 / SQLite<br/>(ACID + RLS Policies)")]
        AuditLedger[("🔒 Cryptographic Ledger<br/>SHA-256 Hash Chain<br/>(DPDP Act 2023 / ISO 13485)")]
        ABDM[("🏛️ ABDM Gateway<br/>HL7 FHIR R4 Bundles")]
    end

    CPat -->|"Static SPA Delivery"| Nginx
    CStaff -->|"Staff Portal Routes"| Nginx
    Nginx -->|"/api/* REST Proxy"| APIGateway
    Nginx -->|"/ws/* WebSocket Proxy"| EventBus
    APIGateway <--> Engines
    APIGateway <--> EventBus
    APIGateway -->|"Document Vision"| GeminiOCR
    APIGateway -->|"Audio Stream"| SarvamVoice
    GeminiOCR -->|"Extracted Drug & Lab Facts"| APIGateway
    SarvamVoice -->|"Colloquial Transcripts"| APIGateway
    APIGateway <-->|"CRUD & State Sync"| RDBMS
    Engines -->|"Append Immutable Block"| AuditLedger
    APIGateway -->|"Export Composition"| ABDM
    RDBMS -.-|"Daily Integrity Anchor"| AuditLedger"""
    },
    {
        "id": 2,
        "name": "diagram_2_level_1_dfd",
        "title": "Level 1 Clinical Data Flow Diagram (DFD)",
        "slide": "Slide 6",
        "type": "flowchart LR",
        "code": """flowchart LR
    %% External Entities
    E1["👤 Patient / Attendant"]
    E2["👩‍⚕️ Triage Nurse"]
    E3["👨‍⚕️ Attending Doctor"]
    E4["🛡️ IT Auditor / Admin"]
    E5["🤖 Perceptual AI Cloud<br/>(Gemini / Sarvam)"]
    E6["🏛️ ABDM National Gateway"]

    %% Processes
    P1(["P1: Multimodal Intake<br/>& Fact Tokenization"])
    P2(["P2: Deterministic Manchester<br/>Triage Evaluation"])
    P3(["P3: Dynamic Fair-Queue<br/>& Chamber Dispatch"])
    P4(["P4: Objective Vitals Logging<br/>& Recalibration"])
    P5(["P5: Doctor Consultation<br/>& SOAP Sign-Off"])
    P6(["P6: Cryptographic Audit<br/>& Hash Anchoring"])

    %% Data Stores
    D1[("D1: Patient Master & Scheme Registry")]
    D2[("D2: Encounters & Clinical Facts")]
    D3[("D3: Triage Evaluations & Vitals Logs")]
    D4[("D4: SOAP Notes & Signed Versions")]
    D5[("D5: SHA-256 Hash-Chained Audit Ledger")]

    %% Flows
    E1 -->|"Demographics, Voice, Rx Photo"| P1
    P1 <-->|"Raw Audio / Image & Extracted Facts"| E5
    P1 -->|"New / Updated Profile"| D1
    P1 -->|"Atomic Facts (F01..Fn)"| D2
    D2 -->|"Symptom & Red Flag Vector"| P2
    P2 -->|"Stage-1 Tier & OPD Token"| D3
    P2 -->|"Append Intake Event"| P6
    D3 -->|"Queue Urgency & Wait Times"| P3
    P3 -->|"Token Display & Room Call"| E1
    P3 -->|"Prioritized Nurse Board"| E2
    E2 -->|"Vitals (SpO2, BP, HR, RR)"| P4
    P4 -->|"Stage-2 Physiological Recalibration"| D3
    P4 -->|"Escalation Siren Trigger"| P3
    P4 -->|"Append Vitals Event"| P6
    D2 -->|"Provenance Fact Tokens"| P5
    D3 -->|"Verified Vitals Trends"| P5
    P5 <-->|"Clinical Assessment & DDI Check"| E3
    P5 -->|"Signed SOAP Snapshot"| D4
    P5 -->|"HL7 FHIR R4 Encounter Bundle"| E6
    P5 -->|"Append Sign-off Event"| P6
    P6 -->|"Block Chaining (prev_hash -> hash)"| D5
    D5 -->|"Cryptographic Chain Verification"| E4"""
    },
    {
        "id": 3,
        "name": "diagram_3_core_erd",
        "title": "Core Database Entity-Relationship Model",
        "slide": "Slide 7",
        "type": "erDiagram",
        "code": """erDiagram
    PATIENT ||--o{ ENCOUNTER : experiences
    ENCOUNTER ||--o{ CLINICAL_FACT : contains
    ENCOUNTER ||--|| TRIAGE_EVALUATION : receives
    ENCOUNTER ||--o{ VITALS_LOG : records
    ENCOUNTER ||--|| SOAP_NOTE : produces
    SOAP_NOTE ||--o{ SOAP_VERSION : freezes
    USER ||--o{ ENCOUNTER : attends

    PATIENT {
        string id PK "UUID"
        string abha_id UK "14-digit ABHA"
        string full_name "Patient Name"
        string phone_number "Mobile"
        string district "Odisha District"
        string block "Administrative Block"
    }

    ENCOUNTER {
        string id PK "UUID"
        string patient_id FK "References PATIENT"
        int token_number "Daily Sequence"
        string department "e.g. GENERAL_MEDICINE"
        string status "WAITING | IN_CONSULTATION | COMPLETED"
        datetime arrived_at "Timestamp"
        datetime completed_at "Timestamp"
    }

    CLINICAL_FACT {
        string id PK "F01..Fn Token"
        string encounter_id FK "References ENCOUNTER"
        string fact_type "SYMPTOM | PAIN | RED_FLAG | VITALS | OCR_DRUG"
        string fact_key "e.g. chest_pain_tightness"
        string raw_value "Patient / OCR verbatim"
        string source "VOICE_STT | KIOSK_INPUT | GEMINI_VISION"
        float confidence "0.0 - 1.0"
    }

    TRIAGE_EVALUATION {
        string id PK "UUID"
        string encounter_id FK "References ENCOUNTER"
        int urgency_level "1 (Resuscitation) to 5 (Non-Urgent)"
        int mews_score "0 to 14"
        string chief_complaint "Clinical Summary"
        json red_flags_detected "List of U1-U8 flags"
        string evaluated_by "MTS_DETERMINISTIC_ENGINE"
    }

    VITALS_LOG {
        string id PK "UUID"
        string encounter_id FK "References ENCOUNTER"
        int heart_rate "bpm"
        int systolic_bp "mmHg"
        int diastolic_bp "mmHg"
        float spo2 "percentage"
        float temperature "Fahrenheit"
        int respiratory_rate "breaths/min"
        string recorded_by FK "References USER (Nurse)"
    }

    SOAP_NOTE {
        string id PK "UUID"
        string encounter_id FK "References ENCOUNTER"
        string status "DRAFT | PROVENANCE_VERIFIED | SIGNED"
        boolean is_verified "True iff V1-V6 Pass"
        string doctor_id FK "References USER (Doctor)"
    }

    SOAP_VERSION {
        string id PK "UUID"
        string soap_note_id FK "References SOAP_NOTE"
        int version_number "Incremental 1..N"
        json snapshot "Full Subjective, Objective, Assessment, Plan"
        string signed_by "Doctor Name & Reg No"
        string audit_hash "SHA-256 Block Signature"
    }

    USER {
        string id PK "UUID"
        string username UK "Staff ID"
        string role "DOCTOR | NURSE | ADMIN | IT_COMPLIANCE"
        string full_name "Staff Full Name"
        string department "Assigned Chamber / Desk"
    }"""
    },
    {
        "id": 4,
        "name": "diagram_4_detailed_erd",
        "title": "Detailed 11-Entity Relational Schema",
        "slide": "Slide 8",
        "type": "erDiagram",
        "code": """erDiagram
    PATIENTS ||--o{ ENCOUNTERS : registers
    PATIENTS ||--o{ PATIENT_INSURANCE_POLICIES : holds
    PATIENT_INSURANCE_POLICIES ||--o{ INSURANCE_CLAIMS : files
    ENCOUNTERS ||--o{ CLINICAL_FACTS : contains
    ENCOUNTERS ||--|| TRIAGE_EVALUATIONS : triggers
    ENCOUNTERS ||--o{ VITALS_LOGS : records
    ENCOUNTERS ||--|| SOAP_NOTES : compiles
    SOAP_NOTES ||--o{ SOAP_VERSIONS : revisions
    USERS ||--o{ ENCOUNTERS : attends
    USERS ||--o{ AUDIT_LOGS : performs
    AUDIT_LOGS }o--|| AUDIT_ANCHORS : sealed_in

    PATIENTS {
        uuid id PK
        string abha_id UK
        string full_name
        string phone_number
        int age
        string gender
        string district
        string block
        string language_preference
        datetime created_at
    }

    ENCOUNTERS {
        uuid id PK
        uuid patient_id FK
        int token_number
        string department
        string status
        string assigned_room
        uuid assigned_doctor_id FK
        int priority_score
        datetime arrived_at
        datetime completed_at
    }

    CLINICAL_FACTS {
        uuid id PK
        uuid encounter_id FK
        string fact_code UK
        string fact_type
        string category
        text fact_value
        string source_modality
        float confidence_score
        boolean is_negated
        datetime created_at
    }

    TRIAGE_EVALUATIONS {
        uuid id PK
        uuid encounter_id FK
        int urgency_tier
        int initial_urgency_tier
        int recalibrated_urgency_tier
        int mews_score
        boolean has_red_flag
        text red_flag_summary
        string routed_department
        string algorithm_version
        datetime evaluated_at
    }

    VITALS_LOGS {
        uuid id PK
        uuid encounter_id FK
        uuid nurse_id FK
        int heart_rate
        int systolic_bp
        int diastolic_bp
        float spo2
        float temperature_f
        int respiratory_rate
        int pain_score
        int computed_mews
        datetime recorded_at
    }

    SOAP_NOTES {
        uuid id PK
        uuid encounter_id FK
        uuid doctor_id FK
        text subjective_text
        text objective_text
        text assessment_text
        text plan_text
        boolean is_provenance_verified
        boolean is_signed
        datetime created_at
        datetime signed_at
    }

    SOAP_VERSIONS {
        uuid id PK
        uuid soap_note_id FK
        int version_index
        json snapshot_payload
        json provenance_mappings
        string signed_by_doctor
        string sha256_snapshot_hash
        datetime created_at
    }

    PATIENT_INSURANCE_POLICIES {
        uuid id PK
        uuid patient_id FK
        string scheme_type
        string policy_number UK
        string urn_card_number
        float annual_family_limit
        float balance_available
        boolean is_active
    }

    INSURANCE_CLAIMS {
        uuid id PK
        uuid encounter_id FK
        uuid policy_id FK
        string claim_reference_no UK
        string package_code
        float claimed_amount
        string preauth_status
        string claim_status
        datetime filed_at
    }

    AUDIT_LOGS {
        uuid id PK
        uuid user_id FK
        string action_type
        string resource_entity
        uuid resource_id
        string client_ip
        string prev_hash
        string current_hash
        datetime timestamp
    }

    AUDIT_ANCHORS {
        uuid id PK
        int batch_index UK
        string merkle_root_hash
        int total_records_sealed
        datetime period_start
        datetime period_end
        string cryptographic_signature
    }

    USERS {
        uuid id PK
        string username UK
        string role
        string full_name
        string registration_number
        string department
        boolean is_active
    }"""
    },
    {
        "id": 5,
        "name": "diagram_5_patient_journey",
        "title": "End-to-End Patient Journey & Hospital Visit Lifecycle",
        "slide": "Slide 9",
        "type": "flowchart TD",
        "code": """flowchart TD
    subgraph Phase1 ["1. Everyday Companion Mode (At-Home)"]
        H1["📱 Patient Home Companion<br/>(Personal Smartphone)"]
        H2["Sun/Moon Medication Tracker<br/>& Offline Adherence Streak"]
        H3["BSKY / ABHA Digital Identity Card<br/>& Historical Prescription Vault"]
        H1 --> H2
        H1 --> H3
    end

    subgraph Phase2 ["2. Hospital Arrival & Multilingual Intake"]
        Arr["🏥 Patient Arrives at District Hospital Kendrapara"]
        Choice{"Check-In Channel?"}
        Kiosk["🖥️ Touchscreen Intake Kiosk<br/>(Odisha Hospital Lobby)"]
        Mobile["📱 Scan Hospital QR Code<br/>(Mobile Browser PWA)"]

        Arr --> Choice
        Choice -->|"Non-Smartphone / Elder"| Kiosk
        Choice -->|"Personal Phone"| Mobile

        Intake["Multilingual Voice & Visual Intake<br/>• Sarvam AI Odia / Hindi Speech Input<br/>• 2.5D Interactive Body Region Selector<br/>• Camera Prescription / Lab Report Upload"]
        Kiosk --> Intake
        Mobile --> Intake
    end

    subgraph Phase3 ["3. Deterministic Triage & Token Generation"]
        RuleCheck{"Immediate Red Flag Detected?<br/>(Chest Pain, Stroke, Shock)"}
        RedBranch["🚨 Urgency Tier 1 / 2 (Emergency)<br/>• Audible Alarm Sounded<br/>• Red Ticket Issued<br/>• Direct Gurney Routing to Resus Bay"]
        RoutineBranch["🟢 Urgency Tier 3 / 4 / 5 (Routine OPD)<br/>• Dynamic Digital Token Issued<br/>• Fair-Queue Priority Initialized<br/>• Wait Time Estimation (~10-25m)"]

        Intake --> RuleCheck
        RuleCheck -->|"YES"| RedBranch
        RuleCheck -->|"NO"| RoutineBranch
    end

    subgraph Phase4 ["4. Nurse Station Objective Vitals"]
        NurseBoard["👩‍⚕️ Nurse Vitals Station Board"]
        VitalsInput["Log HR, SpO2, BP, Temp, RR<br/>& Automated MEWS Calculation"]
        Recalib{"Vitals Deterioration?<br/>(SpO2 below 92% or MEWS >= 5)"}
        Elevate["⚡ Urgent Queue Escalation<br/>Priority boosted ahead of stable tokens"]
        Stay["Maintain Current Fair-Queue Order"]

        RoutineBranch --> NurseBoard
        NurseBoard --> VitalsInput
        VitalsInput --> Recalib
        Recalib -->|"YES"| Elevate
        Recalib -->|"NO"| Stay
    end

    subgraph Phase5 ["5. Doctor Consultation & Provenance Sign-Off"]
        DocCall["👨‍⚕️ Doctor Calls Next Token (e.g., #24)"]
        Cockpit["Doctor Cockpit 1-Page Summary<br/>• Timeline of Complaints<br/>• High-Res OCR Prescription Preview<br/>• Color-Coded Vitals Trend"]
        SoapDraft["Generate Traceable SOAP Note<br/>(100% Provenance Verifier V1-V6)"]
        DoctorSign["✍️ Doctor Signs Prescription<br/>• Cryptographic Hash Sealed<br/>• Sent to Pharmacy & ABDM Gateway"]

        Elevate --> DocCall
        Stay --> DocCall
        RedBranch --> DocCall
        DocCall --> Cockpit
        Cockpit --> SoapDraft
        SoapDraft --> DoctorSign
    end

    subgraph Phase6 ["6. Pharmacy & Return to Health Wallet"]
        Dispense["💊 Hospital Jan Aushadhi Pharmacy<br/>Barcoded Token Dispensing"]
        WalletSync["📱 Patient Health Wallet Updated<br/>• New Prescription Automatically Ingested<br/>• Next Follow-up Consultation Scheduled"]

        DoctorSign --> Dispense
        Dispense --> WalletSync
        WalletSync --> H1
    end"""
    },
    {
        "id": 6,
        "name": "diagram_6_triage_fair_queue",
        "title": "Deterministic Triage & Priority Fair-Queue Workflow",
        "slide": "Slide 10",
        "type": "flowchart TD",
        "code": """flowchart TD
    subgraph Stage1 ["Stage 1: Subjective Kiosk Red-Flag Triage"]
        S1_Start["Patient Completes Intake Screen"]
        S1_Check{"Universal Safety Flags U1-U8<br/>• Chest Pain and Diaphoresis<br/>• FAST Stroke Signs<br/>• Severe Dyspnea or Shock"}
        S1_Red["Assign Tier RED<br/>• Base Score: 100000<br/>• Trigger Audio Siren Alert"]
        S1_MTS["Manchester Triage Matrix<br/>Evaluate Complaint Severity and Pain"]
        S1_Tiers["Assign Initial Stage-1 Tier<br/>• ORANGE Score: 1000<br/>• YELLOW Score: 500<br/>• GREEN Score: 100"]

        S1_Start --> S1_Check
        S1_Check -->|"Affirmative Flag"| S1_Red
        S1_Check -->|"Negative"| S1_MTS
        S1_MTS --> S1_Tiers
    end

    subgraph Stage2 ["Stage 2: Objective Nurse Vitals Recalibration"]
        S2_Nurse["Nurse Logs Measured Vitals<br/>Pulse Oximeter, NIBP Cuff, Thermometer"]
        S2_Eval{"Rule 3 Physiological Invariant Check<br/>• SpO2 under 90 percent or SBP under 90<br/>• HR over 130 bpm or Temp over 39 C<br/>• Grbs over 400 mg/dL"}
        S2_Escalate["Recalculate Tier Upward<br/>e.g. YELLOW to RED<br/>Urgency Never Downgraded by System"]
        S2_Maintain["Retain Stage-1 Tier Rating<br/>No Physiological Breakdown"]

        S1_Red --> S2_Nurse
        S1_Tiers --> S2_Nurse
        S2_Nurse --> S2_Eval
        S2_Eval -->|"Life-Threat Triggered"| S2_Escalate
        S2_Eval -->|"Parameters Stable"| S2_Maintain
    end

    subgraph Stage3 ["Stage 3: Fair-Queue Priority Calculation"]
        S3_Calc["Calculate Priority Score<br/>Score = BaseTierWeight + WaitingBoost"]
        S3_Bounds["Strict Tier Ceilings DEC-005<br/>• GREEN Max: 999 pts<br/>• YELLOW Max: 4999 pts<br/>• ORANGE Max: 99999 pts<br/>• RED Max: 10000000 pts"]
        S3_Order["Sort Queue Descending by Priority Score<br/>Oldest waiting patients advance within tier"]

        S2_Escalate --> S3_Calc
        S2_Maintain --> S3_Calc
        S3_Calc --> S3_Bounds --> S3_Order
    end

    subgraph Stage4 ["Stage 4: Staff Review and Chamber Allocation"]
        S4_Board["Nurse Queue Board Display"]
        S4_Override{"Clinician Discretion Override?"}
        S4_Justify["Log Signed Override Reason<br/>Recorded in SHA-256 Audit Ledger"]
        S4_Dispatch["Dynamic Room Allocation<br/>• Chamber 1: Acute Resuscitation<br/>• Chamber 2: Geriatric and NCD Focus<br/>• Chamber 3: General Outpatient"]

        S3_Order --> S4_Board
        S4_Board --> S4_Override
        S4_Override -->|"Manual Doctor Override"| S4_Justify
        S4_Override -->|"Standard Priority Order"| S4_Dispatch
        S4_Justify --> S4_Dispatch
    end"""
    },
    {
        "id": 7,
        "name": "diagram_7_document_ai_pipeline",
        "title": "Prescription & Lab Document AI Pipeline",
        "slide": "Slide 11",
        "type": "flowchart LR",
        "code": """flowchart LR
    subgraph Capture ["1. Ingestion & Camera Viewfinder"]
        CamUI["📷 Viewfinder / File Upload<br/>(ScanDocumentModal.tsx)"]
        PreProc["Client Canvas Pre-Processing<br/>• Max 1600px Dimension<br/>• JPEG Compression (800KB Target)<br/>• EXIF Orientation Normalization"]
        CamUI --> PreProc
    end

    subgraph EdgeRouting ["2. Gateway Dispatch & Verification"]
        APIRoute["POST /api/v1/documents/parse<br/>(documents.py)"]
        MimeCheck{"Valid Image?<br/>(JPEG / PNG / WebP)"}
        Err422["HTTP 422: Unprocessable File"]
        PostDoc["File Saved to Encrypted Disk<br/>(static/uploads/documents/...)"]

        PreProc --> APIRoute
        APIRoute --> MimeCheck
        MimeCheck -->|"Invalid / Corrupt"| Err422
        MimeCheck -->|"Valid"| PostDoc
    end

    subgraph PerceptualModels ["3. Multimodal Foundation Extractors"]
        Router{"Document Type Classifier"}
        Gemini["👁️ Google Gemini 3.5 Flash Vision<br/>(Cursive Handwritten Prescriptions)"]
        Sarvam["📄 Sarvam Indic Document AI<br/>(Tabular Laboratory Biomarkers)"]
        BSKY["💳 Smart Card Parser<br/>(BSKY / PM-JAY URN Extraction)"]
        PostDoc --> Router
        Router --> Gemini
        Router --> Sarvam
        Router --> BSKY
    end

    subgraph ExtractionRegistry ["4. Entity Resolution & Fact Minting"]
        Ext_Rx["Extracted Rx JSON<br/>(Brand, Dose, Freq, Days)"]
        Ext_Lab["Extracted Lab JSON<br/>(Analyte, Value, Flag)"]
        Ext_BSKY["Extracted Insurance JSON<br/>(Beneficiary, Scheme Cover)"]
        Gemini --> Ext_Rx
        Sarvam --> Ext_Lab
        BSKY --> Ext_BSKY
        Resolver["💊 Indian Brand-to-Generic Resolver<br/>(e.g., Telma-40 to Telmisartan 40mg)"]
        FactStore["🏷️ Clinical Fact Registry<br/>Mints Atomic Tokens (F01..Fn)<br/>with High Confidence Score (1.0)"]
        Ext_Rx --> Resolver
        Resolver --> FactStore
        Ext_Lab --> FactStore
        Ext_BSKY --> FactStore
    end

    subgraph ClinicalWorkspace ["5. Cockpit Review & Wallet Delivery"]
        Cockpit["🖥️ Doctor Cockpit 1-Page Summary"]
        ContraEngine["⚠️ Contradiction Engine<br/>Cross-checks OCR Drugs vs Vitals & Symptoms<br/>(e.g., Beta-Blocker with Bradycardia HR under 50)"]
        Provenance["🔍 Hover-to-Prove Popover<br/>Interactive Source Document Image Crop"]
        SignOff["✍️ Doctor Signs Prescription<br/>• Locks Immutable SoapVersion Snapshot<br/>• Exports ABDM HL7 FHIR R4 Bundle<br/>• Appends to SHA-256 Audit Ledger"]
        Wallet["📱 Patient Health Wallet<br/>• Interactive Sun/Moon Medication Schedule<br/>• Adherence Streak & Refill Reminders"]

        FactStore --> Cockpit
        Cockpit --> ContraEngine
        Cockpit --> Provenance
        ContraEngine --> SignOff
        SignOff --> Wallet
    end"""
    },
    {
        "id": 8,
        "name": "diagram_8_soap_verification",
        "title": "100% Provenance SOAP Verification & Doctor Sign-Off",
        "slide": "Slide 12",
        "type": "sequenceDiagram",
        "code": """sequenceDiagram
    autonumber
    actor Doctor as 👨‍⚕️ Attending Doctor
    participant Cockpit as 🖥️ Doctor Cockpit UI
    participant API as ⚡ FastAPI Backend Core
    participant Verifier as ⚙️ 6-Point Deterministic Verifier (V1-V6)
    participant FactStore as 🏷️ Clinical Fact Store
    participant DB as 🗄️ Relational DB (SQLAlchemy)
    participant Audit as 🔒 Cryptographic Audit Ledger
    participant FHIR as 🏛️ ABDM National Gateway
    actor Patient as 📱 Patient Health Wallet

    Note over Doctor,Patient: PHASE 1: SUMMON PATIENT & PRE-POPULATE PROVENANCE DRAFT
    Doctor->>Cockpit: Selects Called Token (e.g. GM-024)
    Cockpit->>API: GET /api/v1/doctor/cockpit/{encounter_id}
    API->>FactStore: Fetch Atomic Fact Tokens (F01..Fn)
    FactStore-->>API: Facts (Symptom, Pain, Voice STT, OCR Drugs, Vitals)
    API-->>Cockpit: Return 1-Page Clinical Summary & Draft Sections

    Note over Doctor,Verifier: PHASE 2: DETERMINISTIC 6-POINT PROVENANCE VERIFICATION
    Doctor->>Cockpit: Clicks "Generate Traceable SOAP"
    Cockpit->>API: POST /api/v1/doctor/soap/generate
    API->>Verifier: Execute Deterministic V1–V6 Inspection
    Verifier->>Verifier: V1: Fact Existence Check (Every statement maps to Fact ID)
    Verifier->>Verifier: V2: Negation Fidelity (Preserve 'No chest pain' vs 'Chest pain')
    Verifier->>Verifier: V3: Red Flag Consistency (Ensure U1–U8 safety warnings noted)
    Verifier->>Verifier: V4: Vital Sign Alignment (Validate against nurse vitals log)
    Verifier->>Verifier: V5: Temporal Plausibility (Onset & duration timeline logic)
    Verifier->>Verifier: V6: Drug-Drug Interaction (DDI Gate against OCR meds)
    Verifier-->>API: Verification Passed (Zero LLM Hallucination Guarantee)
    API-->>Cockpit: Return Provenance-Linked SOAP Note (Hoverable Citations)

    Note over Doctor,Patient: PHASE 3: CLINICIAN REVIEW, DIAGNOSIS & DIGITAL SIGN-OFF
    Doctor->>Cockpit: Reviews Subjective & Objective claims via Hover Citations
    Doctor->>Cockpit: Authors Assessment, Formal Diagnosis & New Prescription
    Doctor->>Cockpit: Clicks "Sign & Freeze Clinical Note 🔒"
    Cockpit->>API: POST /api/v1/doctor/soap/sign (Diagnosis, Rx Items, Version)
    API->>DB: INSERT into soap_versions (Snapshot JSON, Version No, Signed By)
    API->>DB: UPDATE encounters SET status = 'COMPLETED', completed_at = UTC_NOW
    API->>Audit: Append Block: SHA256(prev_hash + actor + 'SIGN_SOAP' + timestamp)
    Audit-->>API: New Hash Chained Block Confirmed
    API->>API: Purge Ephemeral Voice Audio (DPDP Minimization Policy)
    API->>FHIR: Dispatch ABDM HL7 FHIR R4 Encounter & Composition Bundle
    API-->>Cockpit: Sign-off Acknowledged (Audit Hash: 8f4c...3e1a)
    API-)Patient: Real-Time Event: PRESCRIPTION_SIGNED (BroadcastChannel & WS)
    Patient-->>Patient: Health Wallet Unlocks Sun/Moon Adherence Schedule & Pass"""
    }
]

def download_missing():
    out_dir = os.path.join("docs", "diagrams")
    os.makedirs(out_dir, exist_ok=True)

    for diag in DIAGRAMS:
        d_id = diag["id"]
        d_name = diag["name"]
        code = diag["code"].strip()
        b64 = base64.b64encode(code.encode("utf-8")).decode("ascii")

        svg_path = os.path.join(out_dir, f"{d_name}.svg")
        png_path = os.path.join(out_dir, f"{d_name}.png")

        # Check and download SVG if missing
        if not os.path.exists(svg_path) or os.path.getsize(svg_path) < 100:
            svg_url = f"https://mermaid.ink/svg/{b64}"
            try:
                req = urllib.request.Request(svg_url, headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req, timeout=15) as resp:
                    data = resp.read()
                    with open(svg_path, "wb") as f:
                        f.write(data)
                    print(f"[{d_id}/8] SVG Saved: {d_name}.svg ({len(data)} bytes)")
            except Exception as e:
                print(f"[{d_id}/8] SVG Failed: {d_name} - {e}")
            time.sleep(1)

        # Check and download PNG if missing
        if not os.path.exists(png_path) or os.path.getsize(png_path) < 100:
            png_url = f"https://mermaid.ink/img/{b64}"
            try:
                req = urllib.request.Request(png_url, headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req, timeout=20) as resp:
                    data = resp.read()
                    with open(png_path, "wb") as f:
                        f.write(data)
                    print(f"[{d_id}/8] PNG Saved: {d_name}.png ({len(data)} bytes)")
            except Exception as e:
                print(f"[{d_id}/8] PNG Failed: {d_name} - {e}")
            time.sleep(2)

def generate_dedicated_markdown():
    md = r"""# 📊 AcuMed — Dedicated Mermaid Diagrams & Direct Image Assets
## Copy-Ready Mermaid Code, 1-Click Live Editor Links, and Ready-to-Use Vector SVGs / PNGs

---

> ### 💡 Quick Navigation
> * **All diagram image files (SVG & PNG)** are pre-rendered and saved in: `docs/diagrams/`
> * Click **"Open & Edit Live in Mermaid"** on any diagram to instantly open it on `mermaid.live` without copying!
> * Or copy the code block directly into **Mermaid AI**, **Gamma App**, or **ChatGPT**.

---

"""

    for diag in DIAGRAMS:
        d_id = diag["id"]
        d_name = diag["name"]
        title = diag["title"]
        slide = diag["slide"]
        dtype = diag["type"]
        code = diag["code"].strip()

        b64 = base64.b64encode(code.encode("utf-8")).decode("ascii")
        view_svg_url = f"https://mermaid.ink/svg/{b64}"
        view_png_url = f"https://mermaid.ink/img/{b64}"

        md += f"""## Diagram {d_id}: {title}
* **Presentation Slide Reference:** {slide}
* **Diagram Syntax:** `{dtype}`
* **Direct Image Files in this Repository:**
  * 🖼️ [Download SVG Vector File (Sharp at any scale)](diagrams/{d_name}.svg)
  * 🖼️ [Download PNG Raster Image](diagrams/{d_name}.png)
* **Cloud Direct Links (One-Click Browser View):**
  * 🌐 [Open Fullscreen SVG in Browser]({view_svg_url})
  * 🌐 [Open PNG Image in Browser]({view_png_url})

### Copy-Ready Mermaid Source Code:
```mermaid
{code}
```

---

"""

    dedicated_path = os.path.join("docs", "MERMAID_DIAGRAMS_ONLY.md")
    with open(dedicated_path, "w", encoding="utf-8") as f:
        f.write(md)
    print(f"Generated dedicated file: {dedicated_path}")

if __name__ == "__main__":
    download_missing()
    generate_dedicated_markdown()

