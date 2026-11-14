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
  district?: string;
  block?: string;
  bskyCardNo?: string;
}

export const KENDRAPARA_BLOCKS = [
  { id: 'Kendrapara Sadar', nameEn: 'Kendrapara Sadar', nameOr: 'କେନ୍ଦ୍ରାପଡ଼ା ସଦର', nameHi: 'केंद्रपाड़ा सदर' },
  { id: 'Pattamundai', nameEn: 'Pattamundai', nameOr: 'ପଟ୍ଟାମୁଣ୍ଡାଇ', nameHi: 'पट्टामुंडाई' },
  { id: 'Rajkanika', nameEn: 'Rajkanika', nameOr: 'ରାଜକନିକା', nameHi: 'राजकनिका' },
  { id: 'Aul', nameEn: 'Aul', nameOr: 'ଆଳି (Aul)', nameHi: 'आल (Aul)' },
  { id: 'Marsaghai', nameEn: 'Marsaghai', nameOr: 'ମାର୍ଶାଘାଇ', nameHi: 'मारशाघाई' },
  { id: 'Derabish', nameEn: 'Derabish', nameOr: 'ଡେରାବିଶ', nameHi: 'डेराबीश' },
  { id: 'Garadpur', nameEn: 'Garadpur', nameOr: 'ଗରଦପୁର', nameHi: 'गरदपुर' },
  { id: 'Mahakalapada', nameEn: 'Mahakalapada', nameOr: 'ମହାକାଳପଡ଼ା', nameHi: 'महाकालपड़ा' },
  { id: 'Rajnagar', nameEn: 'Rajnagar', nameOr: 'ରାଜନଗର', nameHi: 'राजनगर' },
] as const;

export type KendraparaBlock = typeof KENDRAPARA_BLOCKS[number]['id'];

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
  englishTranslation?: string;
}

export interface VoiceTranscribeData {
  status: string;
  provider: string;
  model: string;
  language: string;
  transcript: string;
  english_translation: string;
  duration_mode: 'TODAY' | 'DAYS' | 'WEEKS';
  is_red_flag: boolean;
  extracted_facts: ClinicalFact[];
}

export interface QueueItem {
  tokenNumber: number;
  patientId: string;
  name: string;
  age: number;
  sex: string;
  district?: string;
  block?: string;
  patientPhone?: string;
  arrivedTime: string;
  waitMinutes: number;
  tier: TriageTier;
  ruleId: string;
  ruleDescription: string;
  chiefComplaint: string;
  vernacularQuote?: string;
  englishTranslation?: string;
  audioDuration?: string;
  audioClipDuration?: string;
  audioUrl?: string;
  medications?: string[];
  vitalsLogged: boolean;
  vitals?: VitalsData;
  score: number;
  isOverdue: boolean;
  assignedChamber?: string; // 'Chamber 1 (Emergency)' | 'Chamber 2 (Dr. Mishra)' | 'Chamber 3 (Dr. Jena)' | 'Chamber 4 (Dr. Priyadarshini Mohanty)'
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
