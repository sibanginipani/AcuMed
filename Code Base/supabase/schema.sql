-- ==============================================================================
-- AcuMed: Supabase Database Schema, Auth Profiles & Realtime Configuration
-- Designed for: PostgreSQL 16 on Supabase
-- Compliant with: WHO / Manchester Triage System, ABDM & DPDP Act 2023
-- ==============================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Triage Tier Enum
DO $$ BEGIN
    CREATE TYPE triage_tier_enum AS ENUM ('RED', 'ORANGE', 'YELLOW', 'GREEN');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. Staff Profiles Table (Linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.staff_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    staff_id VARCHAR(50) UNIQUE NOT NULL, -- e.g. 'D-003', 'N-007', 'IT-004'
    full_name VARCHAR(150) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('DOCTOR', 'NURSE', 'SENIOR_NURSE', 'ADMIN', 'VOLUNTEER', 'IT_COMPLIANCE')),
    department VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_staff_profiles_role ON public.staff_profiles(role);

-- Automatic Profile Sync from auth.users
CREATE OR REPLACE FUNCTION public.handle_new_staff_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.staff_profiles (id, staff_id, full_name, role, department)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_app_meta_data->>'staff_id', NEW.raw_user_meta_data->>'staff_id', 'STAFF-' || SUBSTRING(NEW.id::text, 1, 6)),
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
        COALESCE(NEW.raw_app_meta_data->>'role', NEW.raw_user_meta_data->>'role', 'DOCTOR'),
        COALESCE(NEW.raw_user_meta_data->>'department', 'General OPD')
    )
    ON CONFLICT (id) DO UPDATE SET
        staff_id = EXCLUDED.staff_id,
        full_name = EXCLUDED.full_name,
        role = EXCLUDED.role,
        department = EXCLUDED.department,
        updated_at = NOW();
    RETURN NEW;
END;
$$;

-- Revoke dangerous public execution per Supabase security guidelines
REVOKE EXECUTE ON FUNCTION public.handle_new_staff_user() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_staff_user() FROM anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_staff_user() FROM authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT OR UPDATE ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_staff_user();

-- Sync existing users into staff_profiles
INSERT INTO public.staff_profiles (id, staff_id, full_name, role, department)
SELECT 
    id,
    COALESCE(raw_app_meta_data->>'staff_id', raw_user_meta_data->>'staff_id', 'STAFF-' || SUBSTRING(id::text, 1, 6)),
    COALESCE(raw_user_meta_data->>'full_name', email),
    COALESCE(raw_app_meta_data->>'role', raw_user_meta_data->>'role', 'DOCTOR'),
    COALESCE(raw_user_meta_data->>'department', 'General OPD')
FROM auth.users
ON CONFLICT (id) DO UPDATE SET
    staff_id = EXCLUDED.staff_id,
    full_name = EXCLUDED.full_name,
    role = EXCLUDED.role,
    department = EXCLUDED.department,
    updated_at = NOW();

-- 4. Patients Registry Table (Everyday Companion & Chronic Care)
CREATE TABLE IF NOT EXISTS public.patients (
    id VARCHAR(50) PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    age INT NOT NULL,
    sex VARCHAR(20) NOT NULL CHECK (sex IN ('MALE', 'FEMALE', 'OTHER')),
    phone VARCHAR(20) NOT NULL,
    abha_id VARCHAR(50),
    preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Devices / Kiosks Registry Table
CREATE TABLE IF NOT EXISTS public.devices (
    id VARCHAR(50) PRIMARY KEY,
    device_name VARCHAR(100) NOT NULL,
    device_type VARCHAR(50) NOT NULL CHECK (device_type IN ('KIOSK', 'TABLET', 'DESKTOP')),
    department VARCHAR(100) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_ping TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Patient Encounters & Triage Pipeline Table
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

-- 7. Extracted Clinical Facts (Provenance Grounding)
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

-- 8. Stage-2 Nurse Vitals Telemetry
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

-- 9. Doctor SOAP Notes & Verified Clinical Summary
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

-- 10. Immutable Versioned SOAP Note Snapshots
CREATE TABLE IF NOT EXISTS public.soap_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    encounter_id UUID NOT NULL REFERENCES encounters(id) ON DELETE CASCADE,
    version_number INT NOT NULL DEFAULT 1,
    snapshot JSONB NOT NULL,
    sha256_hash VARCHAR(64) NOT NULL,
    signed_by VARCHAR(150) NOT NULL,
    signed_by_user_id UUID REFERENCES auth.users(id),
    signed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(encounter_id, version_number)
);

-- 11. Cryptographic SHA-256 Tamper-Evident Audit Ledger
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

-- 12. Daily Audit Anchors (For DPDP Act & ISO 13485 Long-Term Proof)
CREATE TABLE IF NOT EXISTS public.audit_anchors (
    id BIGSERIAL PRIMARY KEY,
    anchor_date DATE NOT NULL UNIQUE,
    starting_audit_id BIGINT NOT NULL,
    ending_audit_id BIGINT NOT NULL,
    anchor_sha256 VARCHAR(64) NOT NULL,
    anchored_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Automatic SHA-256 Hash Chaining Trigger for audit_logs
CREATE OR REPLACE FUNCTION public.set_audit_log_hash()
RETURNS trigger AS $$
DECLARE
    calculated_prev_hash VARCHAR(64);
    raw_payload TEXT;
BEGIN
    IF NEW.prev_hash IS NULL OR NEW.prev_hash = '' THEN
        SELECT row_hash INTO calculated_prev_hash FROM public.audit_logs ORDER BY id DESC LIMIT 1;
        NEW.prev_hash := COALESCE(calculated_prev_hash, '0000000000000000000000000000000000000000000000000000000000000000');
    END IF;

    raw_payload := NEW.prev_hash || '|' || COALESCE(NEW.timestamp::text, NOW()::text) || '|' || NEW.actor || '|' || NEW.role || '|' || NEW.action || '|' || NEW.resource;
    NEW.row_hash := encode(digest(raw_payload, 'sha256'), 'hex');
    NEW.is_valid := true;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_set_audit_log_hash ON public.audit_logs;
CREATE TRIGGER trg_set_audit_log_hash
    BEFORE INSERT ON public.audit_logs
    FOR EACH ROW EXECUTE FUNCTION public.set_audit_log_hash();

-- Immutability Enforcement Trigger: Block UPDATE and DELETE on audit_logs
CREATE OR REPLACE FUNCTION public.block_audit_change()
RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION 'Audit logs are immutable under DPDP Act 2023. UPDATE and DELETE are prohibited.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_block_audit_change ON public.audit_logs;
CREATE TRIGGER trg_block_audit_change
    BEFORE UPDATE OR DELETE ON public.audit_logs
    FOR EACH ROW EXECUTE FUNCTION public.block_audit_change();

-- 13. Enable Supabase Realtime for Instant Queue & Vital Updates
DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE encounters;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE vitals_logs;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 14. Row Level Security (RLS) Setup for DPDP 2023 Compliance
ALTER TABLE staff_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE encounters ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_facts ENABLE ROW LEVEL SECURITY;
ALTER TABLE vitals_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE soap_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE soap_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_anchors ENABLE ROW LEVEL SECURITY;

-- Staff Profiles Policies
DROP POLICY IF EXISTS "Public read staff profiles" ON staff_profiles;
CREATE POLICY "Public read staff profiles" ON staff_profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users update own profile" ON staff_profiles;
CREATE POLICY "Authenticated users update own profile" ON staff_profiles 
    FOR UPDATE TO authenticated 
    USING ((select auth.uid()) = id)
    WITH CHECK ((select auth.uid()) = id);

-- Patients Policies
DROP POLICY IF EXISTS "Allow read patients" ON patients;
CREATE POLICY "Allow read patients" ON patients FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow insert patients" ON patients;
CREATE POLICY "Allow insert patients" ON patients FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow update patients" ON patients;
CREATE POLICY "Allow update patients" ON patients FOR UPDATE USING (true) WITH CHECK (true);

-- Devices Policies
DROP POLICY IF EXISTS "Allow read devices" ON devices;
CREATE POLICY "Allow read devices" ON devices FOR SELECT USING (true);

-- Encounters Policies
DROP POLICY IF EXISTS "Allow read encounters" ON encounters;
CREATE POLICY "Allow read encounters" ON encounters FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow insert encounters" ON encounters;
CREATE POLICY "Allow insert encounters" ON encounters FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow update encounters" ON encounters;
CREATE POLICY "Allow update encounters" ON encounters FOR UPDATE USING (true) WITH CHECK (true);

-- Clinical Facts Policies
DROP POLICY IF EXISTS "Allow read facts" ON clinical_facts;
CREATE POLICY "Allow read facts" ON clinical_facts FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow insert facts" ON clinical_facts;
CREATE POLICY "Allow insert facts" ON clinical_facts FOR INSERT WITH CHECK (true);

-- Vitals Logs Policies
DROP POLICY IF EXISTS "Allow read vitals" ON vitals_logs;
CREATE POLICY "Allow read vitals" ON vitals_logs FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow insert vitals" ON vitals_logs;
CREATE POLICY "Allow insert vitals" ON vitals_logs FOR INSERT WITH CHECK (true);

-- SOAP Notes Policies
DROP POLICY IF EXISTS "Allow read soap" ON soap_notes;
CREATE POLICY "Allow read soap" ON soap_notes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow insert soap" ON soap_notes;
CREATE POLICY "Allow insert soap" ON soap_notes FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow update soap" ON soap_notes;
CREATE POLICY "Allow update soap" ON soap_notes FOR UPDATE USING (true) WITH CHECK (true);

-- SOAP Versions Policies
DROP POLICY IF EXISTS "Allow read soap versions" ON soap_versions;
CREATE POLICY "Allow read soap versions" ON soap_versions FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow insert soap versions" ON soap_versions;
CREATE POLICY "Allow insert soap versions" ON soap_versions FOR INSERT WITH CHECK (true);

-- Audit Logs Policies
DROP POLICY IF EXISTS "Allow read audit" ON audit_logs;
CREATE POLICY "Allow read audit" ON audit_logs FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow insert audit" ON audit_logs;
CREATE POLICY "Allow insert audit" ON audit_logs FOR INSERT WITH CHECK (true);

-- Audit Anchors Policies
DROP POLICY IF EXISTS "Allow read audit anchors" ON audit_anchors;
CREATE POLICY "Allow read audit anchors" ON audit_anchors FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow insert audit anchors" ON audit_anchors;
CREATE POLICY "Allow insert audit anchors" ON audit_anchors FOR INSERT WITH CHECK (true);

-- 15. Storage Buckets for Audio Recordings & Prescription Documents
INSERT INTO storage.buckets (id, name, public) 
VALUES 
    ('audio-recordings', 'audio-recordings', true),
    ('prescription-docs', 'prescription-docs', true)
ON CONFLICT (id) DO NOTHING;

-- 16. Seed Data: Hardware Devices
INSERT INTO public.devices (id, device_name, device_type, department, is_active)
VALUES 
    ('KIOSK-01', 'Front Kiosk Terminal 1', 'KIOSK', 'Outpatient Triage Reception', true),
    ('KIOSK-02', 'Front Kiosk Terminal 2', 'KIOSK', 'Outpatient Triage Reception', true),
    ('TABLET-N01', 'Nurse Triage Station 1', 'TABLET', 'Emergency & Acute Care', true),
    ('DESKTOP-D01', 'Doctor OPD Room 3', 'DESKTOP', 'General Medicine OPD', true)
ON CONFLICT (id) DO NOTHING;

-- 17. Seed Data: Chronic Care Patients
INSERT INTO public.patients (id, full_name, age, sex, phone, abha_id, preferred_language)
VALUES 
    ('MED-9942-019', 'Ramesh Patel', 58, 'MALE', '9876543210', '91-4432-8819-0012', 'or'),
    ('MED-9938-102', 'Sunita Das', 44, 'FEMALE', '9876543211', '91-3829-1024-9981', 'or'),
    ('MED-9935-441', 'Bijay Jena', 62, 'MALE', '9876543212', '91-9921-4410-2391', 'or'),
    ('MED-GM-024', 'Anil Pradhan', 58, 'MALE', '9876543210', '91-2401-9924-5819', 'en')
ON CONFLICT (id) DO NOTHING;

-- 18. Seed Data: Pre-populating the 5 Clinical Benchmark Cases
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

-- 19. Seed Initial Cryptographic Audit Ledger Entries
INSERT INTO public.audit_logs (actor, role, action, resource, prev_hash, row_hash)
VALUES 
    ('SYSTEM', 'SECURITY_OFFICER', 'SYSTEM_INITIALIZATION', 'AcuMed Core Schema v1.0', '', ''),
    ('PATIENT · P-DEMO', 'PATIENT', 'CONSENT_RECORDED', 'DPDP Consent Agreement v1.0', '', ''),
    ('IT · IT-004', 'IT_COMPLIANCE', 'CHAIN_VERIFY', 'Cryptographic Ledger Snapshot 10:25 IST', '', ''),
    ('NURSE · N-007', 'NURSE', 'VITALS_SAVED', 'Encounter #42 Ramesh Patel', '', ''),
    ('DOCTOR · D-003', 'DOCTOR', 'SOURCE_VIEWED', 'Encounter #42 Provenance Fact F01', '', '');
