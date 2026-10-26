/**
 * ==============================================================================
 * AcuMed Real-Time Bidirectional Clinical Synchronization Bus
 * File: src/services/clinicalStore.ts
 * 
 * Purpose:
 * Establishes real-time, zero-latency communication between the Patient Mobile/Kiosk
 * App and the Hospital Staff Portal across browser tabs/windows.
 * 
 * How Data Travels:
 * 1. BroadcastChannel API ('acumed_clinical_bus') publishes events across tabs.
 * 2. LocalStorage serves as persistent fallback and across-window synchronization.
 * 3. Reactive subscriptions notify React components instantly on incoming updates.
 * ==============================================================================
 */

import { QueueItem, VitalsData, TriageTier, PatientProfile } from '../types';
import { MOCK_QUEUE_ITEMS } from '../data/mockData';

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
   * Initializes local state from localStorage or seed mock data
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
        }
      });
    }
  }

  /**
   * Broadcasts an event to all open tabs and notifies local listeners
   */
  private broadcast(event: ClinicalEvent) {
    // 1. Post to BroadcastChannel (other tabs)
    if (this.channel) {
      this.channel.postMessage(event);
    }
    // 2. Notify local component listeners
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
    // Re-sync local queue cache when queue changes in another tab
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

    return newQueueItem;
  }

  /**
   * Called by the Nurse Station when entering patient vitals (Stage 2 Triage)
   */
  public saveNurseVitals(tokenNumber: number, vitals: VitalsData, newTier?: TriageTier) {
    const existingIndex = this.queue.findIndex(q => q.tokenNumber === tokenNumber);
    if (existingIndex !== -1) {
      const current = this.queue[existingIndex];
      const assignedTier = newTier || (vitals.spo2 < 92 ? 'RED' : vitals.spo2 <= 94 ? 'ORANGE' : current.tier);

      this.queue[existingIndex] = {
        ...current,
        tier: assignedTier,
        vitalsLogged: true,
        vitals,
        score: assignedTier === 'RED' ? 100000 : assignedTier === 'ORANGE' ? 1000 : current.score,
      };

      this.persistQueue();

      this.broadcast({
        type: 'VITALS_LOGGED',
        payload: {
          tokenNumber,
          vitals,
          tier: assignedTier,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Called by the Doctor or Nurse Station to summon a patient into a consultation room
   */
  public callPatient(tokenNumber: number, roomNumber: string = 'OPD Room 3') {
    try {
      localStorage.setItem(STORAGE_CALLING_TOKEN_KEY, String(tokenNumber));
    } catch {
      // ignore
    }

    this.broadcast({
      type: 'PATIENT_CALLED',
      payload: {
        tokenNumber,
        roomNumber,
        calledAt: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    });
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
