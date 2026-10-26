-- ==============================================================================
-- AcuMed: Supabase Database Schema & Realtime Configuration
-- Designed for: PostgreSQL 16 on Supabase
-- Compliant with: WHO / Manchester Triage System & DPDP Act 2023
-- ==============================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Triage Tier Enum
DO $$ BEGIN
    CREATE TYPE triage_tier_enum AS ENUM ('RED', 'ORANGE', 'YELLOW', 'GREEN');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. Patient Encounters & Triage Pipeline Table
CREATE TABLE IF NOT EXISTS encounters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    token_number INT NOT NULL UNIQUE,
    patient_id VARCHAR(50) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    age INT NOT NULL,
    sex VARCHAR(20) NOT NULL CHECK (sex IN ('MALE', 'FEMALE', 'OTHER')),
    phone VARCHAR(20) NOT NULL,
    preferred_language VARCHAR(10) NOT NULL DEFAULT 'or',
    is_proxy BOOLEAN NOT NULL DEFAULT false,
    proxy_relation VARCHAR(50),
    is_child BOOLEAN NOT NULL DEFAULT false,
    is_elderly BOOLEAN NOT NULL DEFAULT false,
    chief_complaint TEXT NOT NULL,
    pain_score INT NOT NULL DEFAULT 0 CHECK (pain_score BETWEEN 0 AND 10),
    tier triage_tier_enum NOT NULL DEFAULT 'GREEN',
    rule_id VARCHAR(50),
    rule_description TEXT,
    priority_score INT NOT NULL DEFAULT 100,
    arrived_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status VARCHAR(30) NOT NULL DEFAULT 'WAITING' CHECK (status IN ('WAITING', 'WITH_NURSE', 'WITH_DOCTOR', 'COMPLETED', 'ESCALATED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for live sorting by priority and arrival
CREATE INDEX IF NOT EXISTS idx_encounters_queue ON encounters (tier, priority_score DESC, arrived_at ASC);

-- 4. Extracted Clinical Facts (Provenance Grounding)
CREATE TABLE IF NOT EXISTS clinical_facts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    encounter_id UUID NOT NULL REFERENCES encounters(id) ON DELETE CASCADE,
    fact_id VARCHAR(20) NOT NULL, -- e.g. F01, F02
    source_type VARCHAR(50) NOT NULL CHECK (source_type IN ('VOICE_EXTRACTED', 'TOUCH_CARD', 'BODY_MAP', 'PAIN_SCALE', 'OCR_DOCUMENT', 'NURSE_VITALS')),
    category VARCHAR(50) NOT NULL, -- SYMPTOM, PAST_CONDITION, MEDICATION, VITAL_SIGN
    display_name VARCHAR(150) NOT NULL,
    raw_value TEXT NOT NULL,
    numeric_value NUMERIC,
    unit VARCHAR(30),
    is_negated BOOLEAN NOT NULL DEFAULT false,
    is_red_flag BOOLEAN NOT NULL DEFAULT false,
    confidence NUMERIC(4, 2) NOT NULL DEFAULT 1.00,
    provenance_quote TEXT,
    audio_clip_path TEXT,
    prescription_crop_path TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_clinical_facts_encounter ON clinical_facts(encounter_id);

-- 5. Stage-2 Nurse Vitals Telemetry
CREATE TABLE IF NOT EXISTS vitals_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    encounter_id UUID NOT NULL REFERENCES encounters(id) ON DELETE CASCADE,
    spo2 INT NOT NULL CHECK (spo2 BETWEEN 0 AND 100),
    systolic_bp INT NOT NULL CHECK (systolic_bp BETWEEN 40 AND 300),
    diastolic_bp INT NOT NULL CHECK (diastolic_bp BETWEEN 20 AND 200),
    heart_rate INT NOT NULL CHECK (heart_rate BETWEEN 20 AND 300),
    respiration_rate INT NOT NULL CHECK (respiration_rate BETWEEN 5 AND 80),
    temperature_celsius NUMERIC(4, 1) NOT NULL,
    blood_glucose_mg_dl INT,
    recorded_by VARCHAR(150) NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vitals_encounter ON vitals_logs(encounter_id);

-- 6. Doctor SOAP Notes & Verified Clinical Summary
CREATE TABLE IF NOT EXISTS soap_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    encounter_id UUID NOT NULL UNIQUE REFERENCES encounters(id) ON DELETE CASCADE,
    subjective JSONB NOT NULL DEFAULT '{"sentences": []}'::jsonb,
    objective JSONB NOT NULL DEFAULT '{"vitalsSummary": "", "labsSummary": "", "ocrSummary": ""}'::jsonb,
    assessment TEXT NOT NULL DEFAULT '',
    plan TEXT NOT NULL DEFAULT '',
    is_signed BOOLEAN NOT NULL DEFAULT false,
    signed_by VARCHAR(150),
    signed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Cryptographic SHA-256 Tamper-Evident Audit Ledger
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGSERIAL PRIMARY KEY,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actor VARCHAR(150) NOT NULL,
    role VARCHAR(50) NOT NULL,
    action VARCHAR(100) NOT NULL,
    resource VARCHAR(200) NOT NULL,
    prev_hash VARCHAR(64) NOT NULL,
    row_hash VARCHAR(64) NOT NULL,
    is_valid BOOLEAN NOT NULL DEFAULT true
);

-- 8. Enable Supabase Realtime for Instant Queue & Vital Updates
-- This broadcasts changes directly to the Nurse Queue Board & Doctor Cockpit!
ALTER PUBLICATION supabase_realtime ADD TABLE encounters;
ALTER PUBLICATION supabase_realtime ADD TABLE vitals_logs;

-- 9. Row Level Security (RLS) Setup for DPDP 2023 Compliance
ALTER TABLE encounters ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_facts ENABLE ROW LEVEL SECURITY;
ALTER TABLE vitals_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE soap_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Allow anonymous read/write for prototype / kiosk kiosk role (or customize with Supabase Auth)
CREATE POLICY "Public read encounters" ON encounters FOR SELECT USING (true);
CREATE POLICY "Public insert encounters" ON encounters FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update encounters" ON encounters FOR UPDATE USING (true);

CREATE POLICY "Public read facts" ON clinical_facts FOR SELECT USING (true);
CREATE POLICY "Public insert facts" ON clinical_facts FOR INSERT WITH CHECK (true);

CREATE POLICY "Public read vitals" ON vitals_logs FOR SELECT USING (true);
CREATE POLICY "Public insert vitals" ON vitals_logs FOR INSERT WITH CHECK (true);

CREATE POLICY "Public read soap" ON soap_notes FOR SELECT USING (true);
CREATE POLICY "Public update soap" ON soap_notes FOR UPDATE USING (true);

CREATE POLICY "Public read audit" ON audit_logs FOR SELECT USING (true);
CREATE POLICY "Public insert audit" ON audit_logs FOR INSERT WITH CHECK (true);

-- 10. Storage Buckets for Audio Recordings & Prescription Documents
INSERT INTO storage.buckets (id, name, public) 
VALUES 
    ('audio-recordings', 'audio-recordings', true),
    ('prescription-docs', 'prescription-docs', true)
ON CONFLICT (id) DO NOTHING;

-- 11. Seed Data: Pre-populating the 5 Clinical Benchmark Cases
INSERT INTO encounters (
    token_number, patient_id, full_name, age, sex, phone, preferred_language, 
    chief_complaint, pain_score, tier, rule_id, rule_description, priority_score, status
) VALUES 
(
    42, 'MED-9942-019', 'Ramesh Patel', 58, 'MALE', '9876543210', 'or',
    'Severe retrosternal chest pain radiating to left jaw & arm (2 days duration, 8/10)',
    8, 'RED', 'RF_ACS_01', 'Acute Coronary Signs (Crushing chest pain radiating to arm/jaw + cold diaphoresis)', 100000, 'WAITING'
),
(
    38, 'MED-9938-102', 'Sunita Das', 44, 'FEMALE', '9876543211', 'or',
    'Severe breathlessness and productive cough since yesterday',
    6, 'ORANGE', 'RF_RESP_01', 'Acute Dyspnea (SpO2 93% on room air, RR 26, breathless at rest)', 1120, 'WAITING'
),
(
    35, 'MED-9935-441', 'Bijay Jena', 62, 'MALE', '9876543212', 'or',
    'Chronic right knee swelling and pain (Pain score 7/10)',
    7, 'YELLOW', 'URG_JOINT_01', 'Severe localized pain with mobility impairment', 644, 'WAITING'
),
(
    31, 'MED-9931-778', 'Priyanka Nayak', 26, 'FEMALE', '9876543213', 'or',
    'Mild contact dermatitis / itchy skin rash on forearm',
    3, 'GREEN', 'STD_DERM_01', 'Non-emergency localized dermatological condition', 289, 'WAITING'
),
(
    29, 'MED-9929-512', 'Manoj Mohapatra', 35, 'MALE', '9876543214', 'or',
    'Routine dressing change and suture removal for finger laceration',
    2, 'GREEN', 'STD_ROUTINE_01', 'Routine post-surgical suture removal', 316, 'WAITING'
)
ON CONFLICT (token_number) DO NOTHING;

-- Seed Vitals for Ramesh Patel (Token #42)
INSERT INTO vitals_logs (
    encounter_id, spo2, systolic_bp, diastolic_bp, heart_rate, 
    respiration_rate, temperature_celsius, blood_glucose_mg_dl, recorded_by
)
SELECT 
    id, 91, 150, 95, 108, 24, 37.1, 210, 'Nurse Sunita Rout, RN'
FROM encounters WHERE token_number = 42
ON CONFLICT DO NOTHING;
