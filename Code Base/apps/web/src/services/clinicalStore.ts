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
        this.queue = JSON.parse(storedQueue);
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
          this.notify({
            type: 'PATIENT_CALLED',
            payload: {
              tokenNumber: calledToken,
              chamber: found?.assignedChamber || 'Chamber 3 (Dr. Jena)',
              doctorName: found?.assignedDoctorName || 'Dr. Debi Prasad Jena, MD',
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

          // Resolve assigned chamber and doctor, prioritizing server > local existing > clinical tier routing
          let chamber = item.assigned_chamber || item.chamber || existing?.assignedChamber;
          let doc = item.assigned_doctor_name || item.doctor_name || existing?.assignedDoctorName;

          if (!chamber) {
            if (item.tier === 'RED' || item.tier === 'ORANGE') {
              chamber = 'Chamber 1 (Emergency)';
              doc = 'Duty Emergency Physician, MD';
            } else {
              chamber = 'Chamber 3 (Dr. Jena)';
              doc = 'Dr. Debi Prasad Jena, MD';
            }
          } else if (!doc) {
            if (chamber.includes('Chamber 1')) doc = 'Duty Emergency Physician, MD';
            else if (chamber.includes('Chamber 2')) doc = 'Dr. A. K. Mishra, MD';
            else doc = 'Dr. Debi Prasad Jena, MD';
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

    const newQueueItem: QueueItem = {
      tokenNumber,
      patientId: patient.id || `PAT-${tokenNumber}`,
      name: patient.fullName || 'Anonymous Patient',
      age: patient.age || 45,
      sex: patient.sex || 'MALE',
      arrivedTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      waitMinutes: 0,
      tier,
      ruleId: emergencyRule ? emergencyRule.split(':')[0].trim() : 'CHIEF_COMPLAINT_INTAKE',
      ruleDescription: emergencyRule || `${chiefComplaint} (Pain score: ${painScore}/10)`,
      chiefComplaint: `${chiefComplaint} (Pain: ${painScore}/10)`,
      vitalsLogged: false,
      score: tier === 'RED' ? 100000 : tier === 'ORANGE' ? 1000 : 500,
      isOverdue: false,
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

      // Auto-routing logic if chamber not explicitly overridden
      let chamber = assignedChamber || current.assignedChamber;
      let doc = doctorName || current.assignedDoctorName;

      if (!chamber) {
        if (assignedTier === 'RED' || assignedTier === 'ORANGE') {
          chamber = 'Chamber 1 (Emergency)';
          doc = 'Duty Emergency Physician, MD';
        } else {
          // Load-balance between Chamber 2 and Chamber 3
          const chamber2Count = this.queue.filter(q => q.assignedChamber?.includes('Chamber 2')).length;
          const chamber3Count = this.queue.filter(q => q.assignedChamber?.includes('Chamber 3')).length;
          if (chamber2Count < chamber3Count) {
            chamber = 'Chamber 2 (Dr. Mishra)';
            doc = 'Dr. A. K. Mishra, MD';
          } else {
            chamber = 'Chamber 3 (Dr. Jena)';
            doc = 'Dr. Debi Prasad Jena, MD';
          }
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
      let doc = doctorName;
      if (!doc) {
        if (chamber.includes('Chamber 1')) doc = 'Duty Emergency Physician, MD';
        else if (chamber.includes('Chamber 2')) doc = 'Dr. A. K. Mishra, MD';
        else if (chamber.includes('Chamber 3')) doc = 'Dr. Debi Prasad Jena, MD';
      }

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
    chamber: string = 'Chamber 3 (Dr. Jena)',
    doctorName?: string
  ) {
    try {
      localStorage.setItem(STORAGE_CALLING_TOKEN_KEY, String(tokenNumber));
    } catch {
      // ignore
    }

    let doc = doctorName;
    if (!doc || (doc === 'Dr. Debi Prasad Jena, MD' && !chamber.includes('Chamber 3'))) {
      if (chamber.includes('Chamber 1')) doc = 'Duty Emergency Physician, MD';
      else if (chamber.includes('Chamber 2')) doc = 'Dr. A. K. Mishra, MD';
      else doc = 'Dr. Debi Prasad Jena, MD';
    }

    const existingIndex = this.queue.findIndex(q => q.tokenNumber === tokenNumber);
    if (existingIndex !== -1) {
      this.queue[existingIndex] = {
        ...this.queue[existingIndex],
        status: 'IN_CONSULTATION',
        assignedChamber: chamber,
        assignedDoctorName: doc,
        calledAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      this.persistQueue();
    }

    this.broadcast({
      type: 'PATIENT_CALLED',
      payload: {
        tokenNumber,
        chamber,
        doctorName: doc,
        roomNumber: chamber,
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
