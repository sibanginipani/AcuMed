import { createClient } from '@supabase/supabase-js';
import type { QueueItem, VitalsData } from '../types';

/**
 * Supabase Client Configuration
 * 
 * Clinical & Architectural Intent:
 * AcuMed connects to Supabase for:
 * 1. PostgreSQL Relational Storage (Encounters, Clinical Facts, Vitals, SOAP notes)
 * 2. Supabase Realtime (Subscribes to table updates for live Nurse Queue Board)
 * 3. Supabase Storage (Encrypted prescription images & audio recordings)
 * 
 * Resilient Fallback:
 * If environment variables are not yet provided, this module provides an unconfigured
 * safe client and flags `isConfigured = false`, allowing the app to gracefully fall back
 * to local mock data without crashing.
 */

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl !== 'https://your-project-id.supabase.co' &&
  !supabaseUrl.includes('placeholder')
);

export const supabase = createClient(
  isSupabaseConfigured ? supabaseUrl : 'https://placeholder.supabase.co',
  isSupabaseConfigured ? supabaseAnonKey : 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  }
);

/**
 * Service Helper: Fetch all active waiting encounters from Supabase
 */
export async function fetchQueueFromSupabase(): Promise<QueueItem[] | null> {
  if (!isSupabaseConfigured) return null;

  try {
    const { data, error } = await supabase
      .from('encounters')
      .select(`
        token_number,
        patient_id,
        full_name,
        age,
        sex,
        arrived_at,
        tier,
        rule_id,
        rule_description,
        chief_complaint,
        priority_score,
        vitals_logs (
          spo2,
          systolic_bp,
          diastolic_bp,
          heart_rate,
          respiration_rate,
          temperature_celsius,
          blood_glucose_mg_dl,
          recorded_at,
          recorded_by
        )
      `)
      .order('tier', { ascending: true })
      .order('priority_score', { ascending: false });

    if (error) {
      console.warn('Supabase fetchQueue error:', error);
      return null;
    }

    if (!data) return [];

    // Map database rows to frontend QueueItem interface
    return data.map((row: any) => {
      const arrivedDate = new Date(row.arrived_at);
      const now = new Date();
      const waitMinutes = Math.max(0, Math.floor((now.getTime() - arrivedDate.getTime()) / 60000));
      const latestVitals = row.vitals_logs && row.vitals_logs.length > 0 ? row.vitals_logs[0] : null;

      return {
        tokenNumber: row.token_number,
        patientId: row.patient_id,
        name: row.full_name,
        age: row.age,
        sex: row.sex,
        arrivedTime: arrivedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        waitMinutes,
        tier: row.tier,
        ruleId: row.rule_id || 'GENERAL',
        ruleDescription: row.rule_description || 'Standard OPD',
        chiefComplaint: row.chief_complaint,
        vitalsLogged: Boolean(latestVitals),
        vitals: latestVitals ? {
          spo2: latestVitals.spo2,
          systolicBp: latestVitals.systolic_bp,
          diastolicBp: latestVitals.diastolic_bp,
          heartRate: latestVitals.heart_rate,
          respirationRate: latestVitals.respiration_rate,
          temperatureCelsius: latestVitals.temperature_celsius,
          bloodGlucoseMgDl: latestVitals.blood_glucose_mg_dl,
          recordedAt: latestVitals.recorded_at,
          recordedBy: latestVitals.recorded_by,
        } : undefined,
        score: row.priority_score,
        isOverdue: false,
      };
    });
  } catch (err) {
    console.error('Failed to query Supabase queue:', err);
    return null;
  }
}

/**
 * Service Helper: Create a new encounter in Supabase (e.g. from Kiosk or Front Desk)
 */
export async function createEncounterInSupabase(encounterData: {
  tokenNumber: number;
  patientId: string;
  name: string;
  age: number;
  sex: 'MALE' | 'FEMALE' | 'OTHER';
  phone: string;
  chiefComplaint: string;
  painScore: number;
  tier: 'RED' | 'ORANGE' | 'YELLOW' | 'GREEN';
  ruleId?: string;
  ruleDescription?: string;
}) {
  if (!isSupabaseConfigured) return false;

  const { error } = await supabase.from('encounters').insert([
    {
      token_number: encounterData.tokenNumber,
      patient_id: encounterData.patientId,
      full_name: encounterData.name,
      age: encounterData.age,
      sex: encounterData.sex,
      phone: encounterData.phone,
      chief_complaint: encounterData.chiefComplaint,
      pain_score: encounterData.painScore,
      tier: encounterData.tier,
      rule_id: encounterData.ruleId,
      rule_description: encounterData.ruleDescription,
      priority_score: encounterData.tier === 'RED' ? 100000 : 500,
    },
  ]);

  if (error) {
    console.error('Failed to insert encounter into Supabase:', error);
    return false;
  }
  return true;
}

/**
 * Service Helper: Record Nurse Stage-2 Vitals in Supabase
 */
export async function logVitalsInSupabase(tokenNumber: number, vitals: VitalsData) {
  if (!isSupabaseConfigured) return false;

  // Find encounter UUID first
  const { data: encounter } = await supabase
    .from('encounters')
    .select('id')
    .eq('token_number', tokenNumber)
    .single();

  if (!encounter) return false;

  const { error } = await supabase.from('vitals_logs').insert([
    {
      encounter_id: encounter.id,
      spo2: vitals.spo2,
      systolic_bp: vitals.systolicBp,
      diastolic_bp: vitals.diastolicBp,
      heart_rate: vitals.heartRate,
      respiration_rate: vitals.respirationRate,
      temperature_celsius: vitals.temperatureCelsius,
      blood_glucose_mg_dl: vitals.bloodGlucoseMgDl,
      recorded_by: vitals.recordedBy,
    },
  ]);

  return !error;
}
