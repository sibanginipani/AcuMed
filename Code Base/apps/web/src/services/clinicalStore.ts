/**
 * ==============================================================================
 * AcuMed Real-Time Bidirectional Clinical Synchronization Bus
 * File: src/services/clinicalStore.ts
 * 
 * Purpose:
 * Establishes real-time, zero-latency communication between the Patient Mobile/Kiosk
 * App and the Hospital Staff Portal across browser tabs and cloud PostgreSQL.
 * 
 * Dual Synchronization Channels:
 * 1. Cloud: Supabase PostgreSQL & Realtime channel for cross-device synchronization.
 * 2. Local: BroadcastChannel API ('acumed_clinical_bus') & localStorage for instant zero-latency tabs.
 * 3. Audit Ledger: Automatically logs patient intakes, nurse vitals, and doctor calls to DPDP audit trail.
 * ==============================================================================
 */

import { QueueItem, VitalsData, TriageTier, PatientProfile } from '../types';
import { MOCK_QUEUE_ITEMS } from '../data/mockData';
import {
  isSupabaseConfigured,
  fetchQueueFromSupabase,
  createEncounterInSupabase,
  logVitalsInSupabase,
  recordAuditLog,
  supabase,
} from '../lib/supabase';
import {
  apiSubmitIntake,
  apiLogVitals,
  apiCallPatient,
  apiFetchDepartmentQueue,
  connectClinicalWebSocket,
} from '../lib/apiClient';

export type ClinicalEventType = 
  | 'PATIENT_INTAKE_SUBMITTED'
  | 'RED_FLAG_ALERT'
  | 'VITALS_LOGGED'
  | 'PATIENT_CALLED'
  | 'PRESCRIPTION_SIGNED'
  | 'QUEUE_UPDATED';

export interface ClinicalEvent {
  type: ClinicalEventType;
  payload: any;
  timestamp: string;
}

export interface PrescriptionItem {
  id: string;
  name: string;
  dose: string;
  timing: 'morning' | 'afternoon' | 'evening' | 'night' | 'twice_daily' | 'thrice_daily';
  instruction: string;
}

export interface DoctorChamberInfo {
  chamberId: 'CHAMBER_1' | 'CHAMBER_2' | 'CHAMBER_3' | 'CHAMBER_4';
  chamberName: string;
  doctorName: string;
  specialty: string;
  roomNumber: string;
  description: string;
}

export const CLINICAL_CHAMBERS: Record<string, DoctorChamberInfo> = {
  CHAMBER_1: {
    chamberId: 'CHAMBER_1',
    chamberName: 'Chamber 1 (Emergency)',
    doctorName: 'Dr. Subhashree Dash, MD',
    specialty: 'Emergency Medicine & Resuscitation',
    roomNumber: 'Chamber 1 (Emergency)',
    description: 'Acuity RED/ORANGE, severe chest pain, dyspnea, trauma & critical collapse',
  },
  CHAMBER_2: {
    chamberId: 'CHAMBER_2',
    chamberName: 'Chamber 2 (Chronic Care & Geriatrics)',
    doctorName: 'Dr. A. K. Mishra, MD',
    specialty: 'Chronic Care & Geriatric Medicine',
    roomNumber: 'Chamber 2 (Chronic Care & Geriatrics)',
    description: 'Age >= 50 or Diabetes, Hypertension, Arthritis, CKD, and chronic NCD complaints',
  },
  CHAMBER_3: {
    chamberId: 'CHAMBER_3',
    chamberName: 'Chamber 3 (General Medicine)',
    doctorName: 'Dr. Debi Prasad Jena, MD',
    specialty: 'General Medicine & Infectious Diseases',
    roomNumber: 'Chamber 3 (General Medicine)',
    description: 'Fever, pyrexia, infectious illnesses, gastrointestinal & acute routine complaints',
  },
  CHAMBER_4: {
    chamberId: 'CHAMBER_4',
    chamberName: 'Chamber 4 (Pediatrics & Family Medicine)',
    doctorName: 'Dr. Priyadarshini Mohanty, MD',
    specialty: 'Pediatrics & Maternal/Family Care',
    roomNumber: 'Chamber 4 (Pediatrics & Family Medicine)',
    description: 'Age <= 14, neonates, pediatric diarrhea/fever, maternal & antenatal cases',
  },
};

export interface AutoAssignInput {
  age?: number;
  sex?: string;
  tier?: TriageTier | string;
  chiefComplaint?: string;
  ruleDescription?: string;
  ruleId?: string;
  vitals?: Partial<VitalsData>;
  isChild?: boolean;
  isElderly?: boolean;
}

export interface AutoAssignResult {
  chamber: string;
  doctorName: string;
  specialty: string;
  assignmentReason: string;
}

/**
 * Intelligent Multi-Specialty Automatic Doctor & Chamber Assignment Engine
 * 
 * Rules:
 * 1. Chamber 1 (Emergency): Dr. Subhashree Dash, MD / Duty Emergency Physician, MD
 *    - Acuity RED or ORANGE, severe chest pain, dyspnea/hypoxia (SpO2 < 92%), trauma, stroke, shock
 * 2. Chamber 4 (Pediatrics & Family Medicine): Dr. Priyadarshini Mohanty, MD
 *    - Age <= 14, neonates, pediatric diarrhea/fever, maternal/antenatal/ANC cases
 * 3. Chamber 2 (Chronic Care & Geriatrics): Dr. A. K. Mishra, MD
 *    - Age >= 50 or Diabetes, Hypertension, Arthritis, CKD, chronic complaints, BSKY NCD refill
 * 4. Chamber 3 (General Medicine): Dr. Debi Prasad Jena, MD
 *    - Fever, infectious, gastro, routine acute complaints
 * 5. Intelligent load-balancing:
 *    - Standard visits balanced so patients do not bottleneck Dr. Jena when Chamber 3 queue is elevated.
 */
export function autoAssignDoctorAndChamber(
  input: AutoAssignInput,
  currentQueue: QueueItem[] = []
): AutoAssignResult {
  const { age, tier, chiefComplaint = '', ruleDescription = '', ruleId = '', vitals } = input;
  const text = `${chiefComplaint} ${ruleDescription} ${ruleId}`.toLowerCase();
  const normalizedTier = (tier || '').toUpperCase();

  // 1. Emergency / Resuscitation -> Chamber 1 (Dr. Subhashree Dash, MD)
  const isEmergencyAcuity = normalizedTier === 'RED';
  const hasSevereHypoxiaOrInstability = Boolean(
    vitals && (
      (vitals.spo2 && vitals.spo2 < 92) ||
      (vitals.systolicBp && (vitals.systolicBp >= 180 || vitals.systolicBp < 85)) ||
      (vitals.diastolicBp && vitals.diastolicBp >= 115) ||
      (vitals.heartRate && (vitals.heartRate >= 130 || vitals.heartRate < 45)) ||
      (vitals.respirationRate && vitals.respirationRate >= 30)
    )
  );

  const emergencyKeywords = [
    'chest pain', 'chhati batti', 'coronary', 'stemi', 'nstemi', 'infarction', 'angina',
    'dyspnea', 'breathless', 'stridor', 'cyanosis', 'respiratory fail',
    'stroke', 'hemiparesis', 'facial droop', 'unconscious', 'seizure', 'convulsion', 'fits',
    'trauma', 'hemorrhage', 'profuse bleeding', 'snakebite', 'poison', 'toxic', 'anaphylaxis',
    'rf_acs', 'rf_resp', 'rf_stroke', 'rf_bleed', 'rf_poison', 'rf_seizure'
  ];
  const hasEmergencyKeywords = emergencyKeywords.some(kw => text.includes(kw));

  if (isEmergencyAcuity || hasSevereHypoxiaOrInstability || (normalizedTier === 'ORANGE' && hasEmergencyKeywords) || text.includes('rf_acs')) {
    return {
      chamber: CLINICAL_CHAMBERS.CHAMBER_1.chamberName,
      doctorName: CLINICAL_CHAMBERS.CHAMBER_1.doctorName,
      specialty: CLINICAL_CHAMBERS.CHAMBER_1.specialty,
      assignmentReason: 'Critical/Emergency acuity (RED/ORANGE, severe ACS, hypoxia or trauma)',
    };
  }

  // 2. Pediatrics & Maternal Care -> Chamber 4 (Dr. Priyadarshini Mohanty, MD)
  const isPediatricAge = age !== undefined && age <= 14;
  const pediatricKeywords = [
    'child', 'infant', 'neonate', 'baby', 'pediatric', 'ped_', 'immunization', 'mr booster',
    'teething', 'diaper rash', 'growth faltering', 'malnutrition'
  ];
  const maternalKeywords = [
    'pregnant', 'pregnancy', 'antenatal', 'anc', 'gravida', 'maternal', 'trimester', 'postpartum', 'lactation'
  ];
  const hasPediatricKeywords = pediatricKeywords.some(kw => text.includes(kw));
  const hasMaternalKeywords = maternalKeywords.some(kw => text.includes(kw));

  if (isPediatricAge || input.isChild || hasPediatricKeywords || hasMaternalKeywords) {
    return {
      chamber: CLINICAL_CHAMBERS.CHAMBER_4.chamberName,
      doctorName: CLINICAL_CHAMBERS.CHAMBER_4.doctorName,
      specialty: CLINICAL_CHAMBERS.CHAMBER_4.specialty,
      assignmentReason: isPediatricAge ? `Pediatric patient (Age ${age} <= 14)` : 'Pediatric / Maternal Family Medicine presentation',
    };
  }

  // 3. Chronic Care & Geriatrics -> Chamber 2 (Dr. A. K. Mishra, MD)
  const isGeriatricAge = age !== undefined && age >= 50;
  const chronicKeywords = [
    'diabetes', 'diabetic', 'hyperglycemia', 'hba1c', 'sugar',
    'hypertension', 'high bp', 'blood pressure', 'htn',
    'arthritis', 'osteoarthritis', 'knee swelling', 'joint pain', 'rheumatoid',
    'ckd', 'kidney disease', 'renal', 'creatinine', 'pedal edema',
    'copd', 'chronic bronchitis', 'neuropathy', 'ncd', 'niramaya refill', 'bsky refill', 'chronic'
  ];
  const hasChronicKeywords = chronicKeywords.some(kw => text.includes(kw));

  if (isGeriatricAge || input.isElderly || hasChronicKeywords) {
    return {
      chamber: CLINICAL_CHAMBERS.CHAMBER_2.chamberName,
      doctorName: CLINICAL_CHAMBERS.CHAMBER_2.doctorName,
      specialty: CLINICAL_CHAMBERS.CHAMBER_2.specialty,
      assignmentReason: isGeriatricAge ? `Geriatric / Chronic Care (Age ${age} >= 50)` : 'Chronic disease / NCD management profile',
    };
  }

  // 4. General Medicine & Intelligent Load Balancing
  // Calculate queue depths of non-completed patients in each chamber
  const chamber2Count = currentQueue.filter(q => q.status !== 'COMPLETED' && q.assignedChamber?.includes('Chamber 2')).length;
  const chamber3Count = currentQueue.filter(q => q.status !== 'COMPLETED' && q.assignedChamber?.includes('Chamber 3')).length;
  const chamber4Count = currentQueue.filter(q => q.status !== 'COMPLETED' && q.assignedChamber?.includes('Chamber 4')).length;

  // Load balancing: if Chamber 3 is loaded and patient is adult (>= 35) or standard routine issue, balance to Chamber 2
  if (chamber3Count >= chamber2Count + 2 && (age === undefined || age >= 35)) {
    return {
      chamber: CLINICAL_CHAMBERS.CHAMBER_2.chamberName,
      doctorName: CLINICAL_CHAMBERS.CHAMBER_2.doctorName,
      specialty: CLINICAL_CHAMBERS.CHAMBER_2.specialty,
      assignmentReason: `Intelligent load-balancing: Chamber 3 depth (${chamber3Count}) > Chamber 2 (${chamber2Count})`,
    };
  }

  // If Chamber 3 is loaded and patient is adolescent/young adult (age 15-21) with family health / routine issue, balance to Chamber 4
  if (chamber3Count >= chamber4Count + 3 && age !== undefined && age <= 21 && chamber4Count <= 2) {
    return {
      chamber: CLINICAL_CHAMBERS.CHAMBER_4.chamberName,
      doctorName: CLINICAL_CHAMBERS.CHAMBER_4.doctorName,
      specialty: CLINICAL_CHAMBERS.CHAMBER_4.specialty,
      assignmentReason: `Intelligent load-balancing to Family Medicine (Chamber 3 depth ${chamber3Count})`,
    };
  }

  return {
    chamber: CLINICAL_CHAMBERS.CHAMBER_3.chamberName,
    doctorName: CLINICAL_CHAMBERS.CHAMBER_3.doctorName,
    specialty: CLINICAL_CHAMBERS.CHAMBER_3.specialty,
    assignmentReason: 'General Medicine / Acute triage routing (Dr. Debi Prasad Jena, MD)',
  };
}

/**
 * Resolves doctor name for a given chamber string, avoiding Dr. Jena fallback for Chambers 1, 2, 4
 */
export function resolveDoctorNameForChamber(chamberStr?: string, existingDoc?: string): string {
  if (existingDoc && existingDoc.trim().length > 0 && existingDoc !== 'Dr. Debi Prasad Jena, MD') {
    return existingDoc;
  }
  if (!chamberStr) return CLINICAL_CHAMBERS.CHAMBER_3.doctorName;
  if (chamberStr.includes('Chamber 1') || chamberStr.toLowerCase().includes('emergency')) {
    return CLINICAL_CHAMBERS.CHAMBER_1.doctorName;
  }
  if (chamberStr.includes('Chamber 2') || chamberStr.toLowerCase().includes('mishra') || chamberStr.toLowerCase().includes('chronic')) {
    return CLINICAL_CHAMBERS.CHAMBER_2.doctorName;
  }
  if (chamberStr.includes('Chamber 4') || chamberStr.toLowerCase().includes('mohanty') || chamberStr.toLowerCase().includes('pediatric')) {
    return CLINICAL_CHAMBERS.CHAMBER_4.doctorName;
  }
  return CLINICAL_CHAMBERS.CHAMBER_3.doctorName;
}

const STORAGE_QUEUE_KEY = 'acumed_live_queue_v1';
const STORAGE_WALLET_KEY = 'acumed_wallet_cache_v1';
const STORAGE_CALLING_TOKEN_KEY = 'acumed_current_calling_token_v1';

class ClinicalStoreService {
  private channel: BroadcastChannel | null = null;
  private listeners: Set<(event: ClinicalEvent) => void> = new Set();
  private queue: QueueItem[] = [];

  constructor() {
    this.initStore();
    this.initChannel();
  }

  /**
   * Initializes local state from localStorage, Supabase PostgreSQL, or seed mock data
   */
  private initStore() {
    try {
      const storedQueue = localStorage.getItem(STORAGE_QUEUE_KEY);
      if (storedQueue) {
        const parsed = JSON.parse(storedQueue);
        // Automatically upgrade to rich seed data if cached queue is from older small dataset
        if (Array.isArray(parsed) && parsed.length >= 18) {
          this.queue = parsed;
        } else {
          this.queue = [...MOCK_QUEUE_ITEMS];
          this.persistQueue();
        }
      } else {
        this.queue = [...MOCK_QUEUE_ITEMS];
        this.persistQueue();
      }
    } catch {
      this.queue = [...MOCK_QUEUE_ITEMS];
    }

    // Cloud Supabase Realtime synchronization
    if (isSupabaseConfigured) {
      fetchQueueFromSupabase().then((remoteItems) => {
        if (remoteItems && remoteItems.length > 0) {
          this.queue = remoteItems;
          this.persistQueue();
          this.notify({
            type: 'QUEUE_UPDATED',
            payload: this.queue,
            timestamp: new Date().toISOString(),
          });
        }
      });

      // Subscribe to cloud table modifications
      supabase
        .channel('clinical_store_realtime_encounters')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'encounters' }, async () => {
          const freshQueue = await fetchQueueFromSupabase();
          if (freshQueue && freshQueue.length > 0) {
            this.queue = freshQueue;
            this.persistQueue();
            this.notify({
              type: 'QUEUE_UPDATED',
              payload: this.queue,
              timestamp: new Date().toISOString(),
            });
          }
        })
        .subscribe();
    }

    // Connect to FastAPI live WebSocket stream
    if (typeof window !== 'undefined') {
      connectClinicalWebSocket((event) => {
        if (event.type === 'PATIENT_REGISTERED' || event.type === 'QUEUE_UPDATED' || event.type === 'VITALS_RECORDED') {
          this.syncFromFastApi();
        } else if (event.type === 'PATIENT_CALLED') {
          this.broadcast({
            type: 'PATIENT_CALLED',
            payload: event.payload,
            timestamp: event.timestamp || new Date().toISOString(),
          });
        } else if (event.type === 'RED_FLAG_ALERT') {
          this.broadcast({
            type: 'RED_FLAG_ALERT',
            payload: event.payload,
            timestamp: event.timestamp || new Date().toISOString(),
          });
        }
      });

      // Fetch initial queue from FastAPI backend
      this.syncFromFastApi();
    }
  }

  /**
   * Sets up cross-tab real-time event listener using BroadcastChannel
   */
  private initChannel() {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      this.channel = new BroadcastChannel('acumed_clinical_bus');
      this.channel.onmessage = (messageEvent) => {
        const event = messageEvent.data as ClinicalEvent;
        this.handleIncomingEvent(event);
      };
    }

    // Storage event listener fallback for cross-window reactivity
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_QUEUE_KEY && e.newValue) {
          try {
            this.queue = JSON.parse(e.newValue);
            this.notify({
              type: 'QUEUE_UPDATED',
              payload: this.queue,
              timestamp: new Date().toISOString(),
            });
          } catch {
            // Ignore parse errors
          }
        } else if (e.key === STORAGE_CALLING_TOKEN_KEY && e.newValue) {
          const calledToken = parseInt(e.newValue, 10);
          const found = this.queue.find((q) => q.tokenNumber === calledToken);
          const ch = found?.assignedChamber || CLINICAL_CHAMBERS.CHAMBER_3.chamberName;
          const doc = resolveDoctorNameForChamber(ch, found?.assignedDoctorName);
          this.notify({
            type: 'PATIENT_CALLED',
            payload: {
              tokenNumber: calledToken,
              chamber: ch,
              doctorName: doc,
            },
            timestamp: new Date().toISOString(),
          });
        }
      });
    }
  }

  /**
   * Broadcasts an event to all open tabs and notifies local listeners
   */
  private broadcast(event: ClinicalEvent) {
    if (this.channel) {
      this.channel.postMessage(event);
    }
    this.notify(event);
  }

  private notify(event: ClinicalEvent) {
    this.listeners.forEach((listener) => {
      try {
        listener(event);
      } catch (err) {
        console.error('Error in clinicalStore subscriber:', err);
      }
    });
  }

  private handleIncomingEvent(event: ClinicalEvent) {
    if (event.type === 'PATIENT_INTAKE_SUBMITTED' || event.type === 'VITALS_LOGGED' || event.type === 'QUEUE_UPDATED') {
      const stored = localStorage.getItem(STORAGE_QUEUE_KEY);
      if (stored) {
        try {
          this.queue = JSON.parse(stored);
        } catch {
          // ignore
        }
      }
    }
    this.notify(event);
  }

  private persistQueue() {
    try {
      localStorage.setItem(STORAGE_QUEUE_KEY, JSON.stringify(this.queue));
    } catch {
      // Storage quota exceeded or disabled
    }
  }

  /**
   * Fetches the latest live queue from the FastAPI backend service
   */
  public async syncFromFastApi() {
    try {
      const res = await apiFetchDepartmentQueue('General Medicine');
      if (res.data && res.data.length > 0) {
        const mappedItems: QueueItem[] = res.data.map((item: any) => {
          const existing = this.queue.find((q) => q.tokenNumber === item.token_number);

          // Resolve assigned chamber and doctor, prioritizing server > intelligent multi-specialty auto-routing
          let chamber = item.assigned_chamber || item.chamber;
          let doc = item.assigned_doctor_name || item.doctor_name;

          if (!chamber || !doc) {
            const assignment = autoAssignDoctorAndChamber({
              age: item.age,
              sex: item.biological_sex,
              tier: item.tier as TriageTier,
              chiefComplaint: item.chief_complaint,
              ruleDescription: item.chief_complaint,
              vitals: item.vitals ? {
                spo2: item.vitals.spo2_percent,
                heartRate: item.vitals.heart_rate_bpm,
                respirationRate: item.vitals.resp_rate_cpm,
                systolicBp: item.vitals.systolic_bp,
                diastolicBp: item.vitals.diastolic_bp,
                temperatureCelsius: item.vitals.temp_celsius,
                bloodGlucoseMgDl: item.vitals.blood_glucose_mg_dl,
              } : existing?.vitals,
            }, this.queue);

            chamber = chamber || existing?.assignedChamber || assignment.chamber;
            doc = doc || existing?.assignedDoctorName || assignment.doctorName;
          }

          // Map full clinical vitals from FastAPI response or retain local vitals
          let vitals: VitalsData | undefined = existing?.vitals;
          if (item.vitals) {
            vitals = {
              spo2: item.vitals.spo2_percent ?? existing?.vitals?.spo2 ?? 98,
              heartRate: item.vitals.heart_rate_bpm ?? existing?.vitals?.heartRate ?? 76,
              respirationRate: item.vitals.resp_rate_cpm ?? existing?.vitals?.respirationRate ?? 18,
              systolicBp: item.vitals.systolic_bp ?? existing?.vitals?.systolicBp ?? 120,
              diastolicBp: item.vitals.diastolic_bp ?? existing?.vitals?.diastolicBp ?? 80,
              temperatureCelsius: item.vitals.temp_celsius ?? existing?.vitals?.temperatureCelsius ?? 37.0,
              bloodGlucoseMgDl: item.vitals.blood_glucose_mg_dl ?? existing?.vitals?.bloodGlucoseMgDl,
              recordedAt: item.vitals.recorded_at || existing?.vitals?.recordedAt || new Date(item.arrived_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' IST',
              recordedBy: existing?.vitals?.recordedBy || 'Nurse Sunita Rout, RN (Triage Counter 1)',
            };
          }

          return {
            tokenNumber: item.token_number,
            patientId: item.patient_id,
            name: item.patient_name,
            age: item.age,
            sex: item.biological_sex,
            arrivedTime: new Date(item.arrived_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            waitMinutes: item.waiting_minutes,
            tier: item.tier as TriageTier,
            ruleId: 'FASTAPI_STAGE1',
            ruleDescription: item.chief_complaint || 'General OPD',
            chiefComplaint: item.chief_complaint || 'Consultation',
            vitalsLogged: Boolean(item.vitals || existing?.vitalsLogged),
            vitals,
            assignedChamber: chamber,
            assignedDoctorName: doc,
            score: item.tier === 'RED' ? 100000 : item.tier === 'ORANGE' ? 1000 : 500,
            isOverdue: item.waiting_minutes > (item.tier === 'ORANGE' ? 15 : item.tier === 'YELLOW' ? 60 : 120),
          };
        });
        this.queue = mappedItems;
        this.persistQueue();
        this.notify({
          type: 'QUEUE_UPDATED',
          payload: this.queue,
          timestamp: new Date().toISOString(),
        });
      }
    } catch {
      // Non-blocking fallback
    }
  }

  // ============================================================================
  // Public Clinical API Methods
  // ============================================================================

  /**
   * Called by the Patient Mobile/Kiosk App when a patient completes intake or hits emergency
   */
  public submitPatientIntake(
    patient: Partial<PatientProfile>,
    chiefComplaint: string,
    painScore: number,
    emergencyRule?: string
  ): QueueItem {
    const isEmergency = Boolean(emergencyRule);
    const tier: TriageTier = isEmergency ? 'RED' : painScore >= 8 ? 'ORANGE' : 'YELLOW';
    const tokenNumber = patient.tokenNumber || Math.floor(20 + Math.random() * 80);

    // Multi-specialty automatic doctor and chamber routing
    const assignment = autoAssignDoctorAndChamber({
      age: patient.age,
      sex: patient.sex,
      tier,
      chiefComplaint,
      ruleDescription: emergencyRule || `${chiefComplaint} (Pain score: ${painScore}/10)`,
      isChild: patient.isChild,
      isElderly: patient.isElderly,
    }, this.queue);

    const newQueueItem: QueueItem = {
      tokenNumber,
      patientId: patient.id || `PAT-${tokenNumber}`,
      name: patient.fullName || 'Anonymous Patient',
      age: patient.age || 45,
      sex: patient.sex || 'MALE',
      district: patient.district || 'Kendrapara',
      block: patient.block || 'Kendrapara Sadar',
      patientPhone: patient.phone || '9876543210',
      arrivedTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      waitMinutes: 0,
      tier,
      ruleId: emergencyRule ? emergencyRule.split(':')[0].trim() : 'CHIEF_COMPLAINT_INTAKE',
      ruleDescription: emergencyRule || `${chiefComplaint} (Pain score: ${painScore}/10)`,
      chiefComplaint: `${chiefComplaint} (Pain: ${painScore}/10)`,
      vitalsLogged: false,
      score: tier === 'RED' ? 100000 : tier === 'ORANGE' ? 1000 : 500,
      isOverdue: false,
      assignedChamber: assignment.chamber,
      assignedDoctorName: assignment.doctorName,
      status: 'WAITING_NURSE',
    };

    // Prepend to queue so new patients appear at top of incoming queue
    this.queue = [newQueueItem, ...this.queue.filter(q => q.tokenNumber !== tokenNumber)];
    this.persistQueue();

    // Broadcast across all connected staff consoles
    this.broadcast({
      type: 'PATIENT_INTAKE_SUBMITTED',
      payload: newQueueItem,
      timestamp: new Date().toISOString(),
    });

    if (isEmergency) {
      this.broadcast({
        type: 'RED_FLAG_ALERT',
        payload: {
          tokenNumber,
          rule: emergencyRule,
          tier: 'RED',
          patientName: newQueueItem.name,
        },
        timestamp: new Date().toISOString(),
      });
    }

    // Cloud Supabase Replication & Audit Log
    if (isSupabaseConfigured) {
      createEncounterInSupabase({
        tokenNumber,
        patientId: newQueueItem.patientId,
        name: newQueueItem.name,
        age: newQueueItem.age,
        sex: (newQueueItem.sex as any) || 'MALE',
        phone: patient.phone || '9876543210',
        chiefComplaint: newQueueItem.chiefComplaint,
        painScore,
        tier,
        ruleId: newQueueItem.ruleId,
        ruleDescription: newQueueItem.ruleDescription,
      });

      recordAuditLog(
        newQueueItem.name,
        'PATIENT',
        isEmergency ? 'EMERGENCY_INTAKE_RECORDED' : 'OPD_INTAKE_RECORDED',
        `Token #${tokenNumber} - ${newQueueItem.chiefComplaint}`
      );
    }

    // FastAPI Backend Async Replication
    apiSubmitIntake({
      patient: {
        full_name: newQueueItem.name,
        year_of_birth: new Date().getFullYear() - (newQueueItem.age || 45),
        biological_sex: (newQueueItem.sex as any) || 'MALE',
        phone: patient.phone || '9876543210',
        preferred_language: patient.preferredLanguage || 'en',
      },
      chief_complaint: chiefComplaint,
      pain_score: painScore,
      duration: 'DAYS',
      is_emergency: isEmergency,
      emergency_rule: emergencyRule,
    }).catch(() => {
      // Non-blocking offline fallback
    });

    return newQueueItem;
  }

  /**
   * Called by the Nurse Station when entering patient vitals (Stage 2 Triage)
   */
  public saveNurseVitals(
    tokenNumber: number,
    vitals: VitalsData,
    newTier?: TriageTier,
    assignedChamber?: string,
    doctorName?: string
  ) {
    const existingIndex = this.queue.findIndex(q => q.tokenNumber === tokenNumber);
    if (existingIndex !== -1) {
      const current = this.queue[existingIndex];
      const assignedTier = newTier || (vitals.spo2 < 92 ? 'RED' : vitals.spo2 <= 94 ? 'ORANGE' : current.tier);

      // Intelligent auto-routing if chamber not explicitly overridden
      let chamber = assignedChamber;
      let doc = doctorName;

      if (!chamber || !doc) {
        const assignment = autoAssignDoctorAndChamber({
          age: current.age,
          sex: current.sex,
          tier: assignedTier,
          chiefComplaint: current.chiefComplaint,
          ruleDescription: current.ruleDescription,
          ruleId: current.ruleId,
          vitals,
        }, this.queue);

        chamber = chamber || current.assignedChamber || assignment.chamber;
        doc = doc || current.assignedDoctorName || assignment.doctorName;

        // If tier escalated to RED or vitals severely hypoxic/unstable, override chamber to Emergency
        if ((assignedTier === 'RED' || vitals.spo2 < 92) && !chamber?.includes('Chamber 1')) {
          chamber = CLINICAL_CHAMBERS.CHAMBER_1.chamberName;
          doc = CLINICAL_CHAMBERS.CHAMBER_1.doctorName;
        }
      }

      this.queue[existingIndex] = {
        ...current,
        tier: assignedTier,
        vitalsLogged: true,
        vitals,
        score: assignedTier === 'RED' ? 100000 : assignedTier === 'ORANGE' ? 1000 : current.score,
        assignedChamber: chamber,
        assignedDoctorName: doc,
        status: 'QUEUED_FOR_DOCTOR',
      };

      this.persistQueue();

      this.broadcast({
        type: 'VITALS_LOGGED',
        payload: {
          tokenNumber,
          vitals,
          tier: assignedTier,
          assignedChamber: chamber,
          assignedDoctorName: doc,
        },
        timestamp: new Date().toISOString(),
      });

      // Cloud Supabase Replication & Audit Log
      if (isSupabaseConfigured) {
        logVitalsInSupabase(tokenNumber, vitals);
        recordAuditLog(
          vitals.recordedBy || 'Nurse Sunita Rout, RN',
          'NURSE',
          'STAGE2_VITALS_RECORDED',
          `Token #${tokenNumber} SpO2: ${vitals.spo2}%, BP: ${vitals.systolicBp}/${vitals.diastolicBp} routed to ${chamber}`
        );
      }

      // FastAPI Backend Async Replication
      apiLogVitals(String(tokenNumber), {
        spo2_percent: vitals.spo2,
        systolic_bp: vitals.systolicBp,
        diastolic_bp: vitals.diastolicBp,
        heart_rate_bpm: vitals.heartRate,
        resp_rate_cpm: vitals.respirationRate,
        temp_celsius: vitals.temperatureCelsius,
        blood_glucose_mg_dl: vitals.bloodGlucoseMgDl,
      }).catch(() => {
        // Non-blocking offline fallback
      });
    }
  }

  /**
   * Assigns or transfers a patient to a specific doctor chamber
   */
  public assignChamber(tokenNumber: number, chamber: string, doctorName?: string) {
    const existingIndex = this.queue.findIndex(q => q.tokenNumber === tokenNumber);
    if (existingIndex !== -1) {
      const current = this.queue[existingIndex];
      const doc = doctorName || resolveDoctorNameForChamber(chamber, current.assignedDoctorName);

      this.queue[existingIndex] = {
        ...current,
        assignedChamber: chamber,
        assignedDoctorName: doc,
        status: current.status === 'WAITING_NURSE' ? 'WAITING_NURSE' : 'QUEUED_FOR_DOCTOR',
      };

      this.persistQueue();

      this.broadcast({
        type: 'QUEUE_UPDATED',
        payload: this.queue,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Called by the Doctor or Nurse Station to summon a patient into a consultation room
   */
  public callPatient(
    tokenNumber: number,
    chamber?: string,
    doctorName?: string
  ) {
    try {
      localStorage.setItem(STORAGE_CALLING_TOKEN_KEY, String(tokenNumber));
    } catch {
      // ignore
    }

    const existingIndex = this.queue.findIndex(q => q.tokenNumber === tokenNumber);
    const existing = existingIndex !== -1 ? this.queue[existingIndex] : null;

    const targetChamber = chamber || existing?.assignedChamber || CLINICAL_CHAMBERS.CHAMBER_3.chamberName;
    const doc = doctorName || resolveDoctorNameForChamber(targetChamber, existing?.assignedDoctorName);

    if (existingIndex !== -1) {
      this.queue[existingIndex] = {
        ...this.queue[existingIndex],
        status: 'IN_CONSULTATION',
        assignedChamber: targetChamber,
        assignedDoctorName: doc,
        calledAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      this.persistQueue();
    }

    this.broadcast({
      type: 'PATIENT_CALLED',
      payload: {
        tokenNumber,
        chamber: targetChamber,
        doctorName: doc,
        roomNumber: targetChamber,
        calledAt: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    });

    if (isSupabaseConfigured) {
      recordAuditLog(
        doc,
        'DOCTOR',
        'PATIENT_SUMMONED',
        `Token #${tokenNumber} summoned to ${chamber}`
      );
    }

    // Audio chime notification if speech synthesis is available
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const announcement = new SpeechSynthesisUtterance(
          `Token number ${tokenNumber}, please proceed to ${chamber}`
        );
        announcement.rate = 0.9;
        window.speechSynthesis.speak(announcement);
      } catch {
        // Audio synthesis fallback
      }
    }

    // FastAPI Backend Async Replication
    apiCallPatient(tokenNumber).catch(() => {
      // Non-blocking offline fallback
    });
  }

  /**
   * Marks consultation as finished and archives or clears patient from active queue
   */
  public completeConsultation(tokenNumber: number) {
    const existingIndex = this.queue.findIndex(q => q.tokenNumber === tokenNumber);
    if (existingIndex !== -1) {
      this.queue[existingIndex] = {
        ...this.queue[existingIndex],
        status: 'COMPLETED',
      };
      this.persistQueue();

      this.broadcast({
        type: 'QUEUE_UPDATED',
        payload: this.queue,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Called by the Doctor Station when signing the consultation note & prescribing medicines
   */
  public signDoctorPrescription(
    tokenNumber: number,
    doctorName: string,
    medications: PrescriptionItem[],
    aftercareAdvice: string
  ) {
    const walletRecord = {
      tokenNumber,
      doctorName,
      signedAt: new Date().toISOString(),
      medications,
      aftercareAdvice,
    };

    try {
      const existingWallets = JSON.parse(localStorage.getItem(STORAGE_WALLET_KEY) || '{}');
      existingWallets[tokenNumber] = walletRecord;
      localStorage.setItem(STORAGE_WALLET_KEY, JSON.stringify(existingWallets));
    } catch {
      // ignore
    }

    this.broadcast({
      type: 'PRESCRIPTION_SIGNED',
      payload: walletRecord,
      timestamp: new Date().toISOString(),
    });

    if (isSupabaseConfigured) {
      recordAuditLog(
        doctorName,
        'DOCTOR',
        'PRESCRIPTION_SIGNED',
        `Token #${tokenNumber} - ${medications.length} Rx prescribed`
      );
    }
  }

  /**
   * Called to broadcast an immediate high-priority alert (e.g. kiosk deterioration)
   */
  public publishAlert(alert: { tier: TriageTier; tokenNumber: number; message: string; timestamp: string }) {
    this.broadcast({
      type: 'RED_FLAG_ALERT',
      payload: alert,
      timestamp: new Date().toISOString(),
    });

    if (isSupabaseConfigured) {
      recordAuditLog(
        'Emergency Kiosk Station',
        'PATIENT',
        'RED_FLAG_DETERIORATION_ALERT',
        `Token #${alert.tokenNumber} - ${alert.message}`
      );
    }
  }

  /**
   * Returns current live triage queue
   */
  public getQueue(): QueueItem[] {
    return [...this.queue];
  }

  /**
   * Returns current active calling token
   */
  public getCurrentCallingToken(): number | null {
    try {
      const val = localStorage.getItem(STORAGE_CALLING_TOKEN_KEY);
      return val ? parseInt(val, 10) : 23;
    } catch {
      return 23;
    }
  }

  /**
   * Returns patient wallet data for prescribed medications and aftercare
   */
  public getPatientWallet(tokenNumber: number): any | null {
    try {
      const existingWallets = JSON.parse(localStorage.getItem(STORAGE_WALLET_KEY) || '{}');
      return existingWallets[tokenNumber] || null;
    } catch {
      return null;
    }
  }

  /**
   * Subscribes a React component to live updates
   */
  public subscribe(listener: (event: ClinicalEvent) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

// Export singleton instance
export const clinicalStore = new ClinicalStoreService();
