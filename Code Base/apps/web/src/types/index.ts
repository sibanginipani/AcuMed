// ==============================================================================
// AcuMed Clinical Types & Interface Specifications
// ==============================================================================

export type Language = 'or' | 'hi' | 'en';

export type TriageTier = 'RED' | 'ORANGE' | 'YELLOW' | 'GREEN';

export type UserRole = 'PATIENT' | 'DOCTOR' | 'NURSE' | 'SENIOR_NURSE' | 'ADMIN' | 'VOLUNTEER' | 'IT_COMPLIANCE';

export type PatientStep =
  | 'SIGN_IN'
  | 'HOME'
  | 'WELCOME'
  | 'CONSENT'
  | 'PROXY'
  | 'REGISTRATION'
  | 'SAFETY'
  | 'COMPLAINT'
  | 'PAIN_SCALE'
  | 'VOICE'
  | 'DOCUMENT'
  | 'READ_BACK'
  | 'EMERGENCY'
  | 'QUEUE'
  | 'WALLET'
  | 'ELDERLY'
  | 'CHILD';

export interface PatientProfile {
  id: string;
  encounterId?: string;
  mrn?: string;
  tokenNumber: number;
  fullName: string;
  yearOfBirth: number;
  age: number;
  sex: 'MALE' | 'FEMALE' | 'OTHER';
  phone: string;
  abhaNumber?: string;
  preferredLanguage: Language;
  department?: string;
  triageTier?: string;
  isProxy: boolean;
  proxyRelation?: string;
  isChild: boolean;
  isElderly: boolean;
}

export interface VitalsData {
  spo2: number;
  systolicBp: number;
  diastolicBp: number;
  heartRate: number;
  respirationRate: number;
  temperatureCelsius: number;
  bloodGlucoseMgDl?: number;
  recordedAt: string;
  recordedBy: string;
}

export interface ClinicalFact {
  id: string;
  sourceType: 'VOICE_EXTRACTED' | 'TOUCH_CARD' | 'BODY_MAP' | 'PAIN_SCALE' | 'OCR_DOCUMENT' | 'NURSE_VITALS';
  category: string;
  displayName: string;
  rawValue: string; // Odia | English
  numericValue?: number;
  unit?: string;
  isNegated: boolean;
  isRedFlag: boolean;
  confidence: number;
  provenanceQuote?: string;
  audioClipDuration?: string;
  hasPrescriptionCrop?: boolean;
}

export interface QueueItem {
  tokenNumber: number;
  patientId: string;
  name: string;
  age: number;
  sex: string;
  arrivedTime: string;
  waitMinutes: number;
  tier: TriageTier;
  ruleId: string;
  ruleDescription: string;
  chiefComplaint: string;
  vitalsLogged: boolean;
  vitals?: VitalsData;
  score: number;
  isOverdue: boolean;
  assignedChamber?: string; // 'Chamber 1 (Emergency)' | 'Chamber 2 (Dr. Mishra)' | 'Chamber 3 (Dr. Jena)'
  assignedDoctorName?: string;
  status?: 'WAITING_NURSE' | 'QUEUED_FOR_DOCTOR' | 'IN_CONSULTATION' | 'COMPLETED';
  calledAt?: string;
}

export interface SoapNote {
  encounterId: string;
  subjective: {
    sentences: Array<{
      text: string;
      factIds: string[];
      isNegated: boolean;
      isContradicted?: boolean;
    }>;
  };
  objective: {
    vitalsSummary: string;
    labsSummary: string;
    ocrSummary: string;
  };
  assessment: string;
  plan: string;
  isSigned: boolean;
  signedBy?: string;
  signedAt?: string;
}

export interface AuditEntry {
  id: number;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  resource: string;
  prevHash: string;
  rowHash: string;
  isValid: boolean;
}
