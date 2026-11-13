import { QueueItem, SoapNote, AuditEntry, ClinicalFact } from '../types';

export const MOCK_QUEUE_ITEMS: QueueItem[] = [
  {
    tokenNumber: 24,
    patientId: 'MED-GM-024',
    name: 'Anil Pradhan',
    age: 58,
    sex: 'MALE',
    arrivedTime: '17:22',
    waitMinutes: 1,
    tier: 'RED',
    ruleId: 'RF_ACS_01',
    ruleDescription: 'Acute Coronary Signs (Crushing retrosternal chest pain + diaphoresis)',
    chiefComplaint: 'Severe retrosternal chest pain radiating to left arm (chhati batti, 2 days)',
    vitalsLogged: true,
    vitals: {
      spo2: 91,
      systolicBp: 154,
      diastolicBp: 96,
      heartRate: 104,
      respirationRate: 24,
      temperatureCelsius: 37.2,
      bloodGlucoseMgDl: 198,
      recordedAt: '17:24',
      recordedBy: 'Nurse Sunita Rout, RN'
    },
    score: 100000,
    isOverdue: false,
    assignedChamber: 'Chamber 1 (Emergency)',
    assignedDoctorName: 'Duty Emergency Physician, MD',
    status: 'IN_CONSULTATION',
    calledAt: '17:25'
  },
  {
    tokenNumber: 42,
    patientId: 'MED-9942-019',
    name: 'Ramesh Patel',
    age: 58,
    sex: 'MALE',
    arrivedTime: '17:16',
    waitMinutes: 7,
    tier: 'RED',
    ruleId: 'RF_ACS_01',
    ruleDescription: 'Acute Coronary Signs (Crushing chest pain radiating to arm/jaw + cold diaphoresis)',
    chiefComplaint: 'Severe retrosternal chest pain radiating to left jaw & arm (2 days duration, 8/10)',
    vitalsLogged: true,
    vitals: {
      spo2: 91,
      systolicBp: 150,
      diastolicBp: 95,
      heartRate: 108,
      respirationRate: 24,
      temperatureCelsius: 37.1,
      bloodGlucoseMgDl: 210,
      recordedAt: '17:18',
      recordedBy: 'Nurse Sunita Rout, RN'
    },
    score: 100000,
    isOverdue: false,
    assignedChamber: 'Chamber 1 (Emergency)',
    assignedDoctorName: 'Duty Emergency Physician, MD',
    status: 'QUEUED_FOR_DOCTOR'
  },
  {
    tokenNumber: 38,
    patientId: 'MED-9938-102',
    name: 'Sunita Das',
    age: 44,
    sex: 'FEMALE',
    arrivedTime: '17:10',
    waitMinutes: 13,
    tier: 'ORANGE',
    ruleId: 'RF_RESP_01',
    ruleDescription: 'Acute Dyspnea (SpO2 93% on room air, RR 26, breathless at rest)',
    chiefComplaint: 'Severe breathlessness and productive cough since yesterday',
    vitalsLogged: true,
    vitals: {
      spo2: 93,
      systolicBp: 134,
      diastolicBp: 86,
      heartRate: 98,
      respirationRate: 26,
      temperatureCelsius: 38.4,
      recordedAt: '17:13',
      recordedBy: 'Nurse Sunita Rout, RN'
    },
    score: 1120,
    isOverdue: false,
    assignedChamber: 'Chamber 1 (Emergency)',
    assignedDoctorName: 'Duty Emergency Physician, MD',
    status: 'QUEUED_FOR_DOCTOR'
  },
  {
    tokenNumber: 35,
    patientId: 'MED-9935-441',
    name: 'Bijay Jena',
    age: 62,
    sex: 'MALE',
    arrivedTime: '16:54',
    waitMinutes: 29,
    tier: 'YELLOW',
    ruleId: 'URG_JOINT_01',
    ruleDescription: 'Severe localized pain with mobility impairment',
    chiefComplaint: 'Chronic right knee swelling and pain (Pain score 7/10)',
    vitalsLogged: true,
    vitals: {
      spo2: 98,
      systolicBp: 138,
      diastolicBp: 86,
      heartRate: 78,
      respirationRate: 18,
      temperatureCelsius: 36.8,
      recordedAt: '16:58',
      recordedBy: 'Nurse Sunita Rout, RN'
    },
    score: 644,
    isOverdue: false,
    assignedChamber: 'Chamber 2 (Dr. Mishra)',
    assignedDoctorName: 'Dr. A. K. Mishra, MD',
    status: 'QUEUED_FOR_DOCTOR'
  },
  {
    tokenNumber: 31,
    patientId: 'MED-9931-778',
    name: 'Priyanka Nayak',
    age: 26,
    sex: 'FEMALE',
    arrivedTime: '16:36',
    waitMinutes: 47,
    tier: 'GREEN',
    ruleId: 'STD_DERM_01',
    ruleDescription: 'Non-emergency localized dermatological condition',
    chiefComplaint: 'Mild contact dermatitis / itchy skin rash on forearm',
    vitalsLogged: true,
    vitals: {
      spo2: 99,
      systolicBp: 118,
      diastolicBp: 74,
      heartRate: 72,
      respirationRate: 16,
      temperatureCelsius: 36.7,
      recordedAt: '16:40',
      recordedBy: 'Nurse Sunita Rout, RN'
    },
    score: 289,
    isOverdue: false,
    assignedChamber: 'Chamber 3 (Dr. Jena)',
    assignedDoctorName: 'Dr. Debi Prasad Jena, MD',
    status: 'QUEUED_FOR_DOCTOR'
  },
  {
    tokenNumber: 29,
    patientId: 'MED-9929-512',
    name: 'Manoj Mohapatra',
    age: 35,
    sex: 'MALE',
    arrivedTime: '16:30',
    waitMinutes: 53,
    tier: 'GREEN',
    ruleId: 'STD_ROUTINE_01',
    ruleDescription: 'Routine post-surgical suture removal',
    chiefComplaint: 'Routine dressing change and suture removal for finger laceration',
    vitalsLogged: false,
    score: 316,
    isOverdue: false,
    assignedChamber: 'Chamber 3 (Dr. Jena)',
    assignedDoctorName: 'Dr. Debi Prasad Jena, MD',
    status: 'WAITING_NURSE'
  }
];

export const MOCK_CLINICAL_FACTS: ClinicalFact[] = [
  {
    id: 'F01',
    sourceType: 'VOICE_EXTRACTED',
    category: 'SYMPTOM',
    displayName: 'Retrosternal Chest Pain',
    rawValue: 'ମୋ ଛାତିରେ ଦୁଇ ଦିନ ହେଲା ପ୍ରବଳ ଯନ୍ତ୍ରଣା ହେଉଛି | Crushing chest pain for 2 days radiating to left jaw',
    numericValue: 2,
    unit: 'days',
    isNegated: false,
    isRedFlag: true,
    confidence: 0.94,
    provenanceQuote: 'ମୋ ଛାତିରେ ଦୁଇ ଦିନ ହେଲା ପ୍ରବଳ ଯନ୍ତ୍ରଣା ହେଉଛି, ବାମ ହାତକୁ ଯାଉଛି (I have crushing chest pain since 2 days, radiating to left arm)',
    audioClipDuration: '0:04'
  },
  {
    id: 'F02',
    sourceType: 'VOICE_EXTRACTED',
    category: 'SYMPTOM',
    displayName: 'Diaphoresis & Dyspnea',
    rawValue: 'ଝାଳ ବୋହୁଛି ଓ ନିଶ୍ୱାସ ନେବାରେ କଷ୍ଟ ହେଉଛି | Profuse cold sweating and shortness of breath',
    isNegated: false,
    isRedFlag: true,
    confidence: 0.91,
    provenanceQuote: 'ସାଙ୍ଗରେ ଝାଳ ବୋହୁଛି ଏବଂ ନିଶ୍ୱାସ ଫୁଲୁଛି (Accompanied by sweating and breathlessness)',
    audioClipDuration: '0:03'
  },
  {
    id: 'F03',
    sourceType: 'TOUCH_CARD',
    category: 'PAST_CONDITION',
    displayName: 'Known Hypertension',
    rawValue: 'ଉଚ୍ଚ ରକ୍ତଚାପ ଇତିହାସ | Known history of essential hypertension (3 years)',
    isNegated: false,
    isRedFlag: false,
    confidence: 1.0,
    provenanceQuote: 'Tapped touch card: Hypertension (High BP) - Under irregular medication'
  },
  {
    id: 'F04',
    sourceType: 'TOUCH_CARD',
    category: 'PAST_CONDITION',
    displayName: 'Diabetes Mellitus Denial',
    rawValue: 'ମଧୁମେହ ନାହିଁ ବୋଲି କହିଲେ | Patient verbally denies diabetes mellitus',
    isNegated: true,
    isRedFlag: false,
    confidence: 0.98,
    provenanceQuote: 'Patient selected: "No Diabetes" on touch questionnaire'
  },
  {
    id: 'F05',
    sourceType: 'OCR_DOCUMENT',
    category: 'MEDICATION',
    displayName: 'Metformin 500mg BD',
    rawValue: 'Tab Metformin 500mg BD (Prescription 12/04/2026)',
    isNegated: false,
    isRedFlag: false,
    confidence: 0.92,
    hasPrescriptionCrop: true,
    provenanceQuote: 'Prescription OCR (12-Apr-2026): "Tab Metformin 500mg - 1 tab twice daily"'
  },
  {
    id: 'F06',
    sourceType: 'NURSE_VITALS',
    category: 'VITAL_SIGN',
    displayName: 'SpO2 91% (Room Air)',
    rawValue: '91%',
    numericValue: 91,
    unit: '%',
    isNegated: false,
    isRedFlag: true,
    confidence: 1.0,
    provenanceQuote: 'Nurse Sunita Rout logged at 17:18: SpO2 91% on room air (Pulse 108 bpm)'
  }
];

export const MOCK_SOAP_NOTE: SoapNote = {
  encounterId: 'ENC-2026-1042',
  subjective: {
    sentences: [
      {
        text: 'Patient presents with severe retrosternal crushing chest pain radiating to left jaw and arm for 2 days [F01].',
        factIds: ['F01'],
        isNegated: false
      },
      {
        text: 'Associated with profuse cold diaphoresis and dyspnea on minimal exertion [F02].',
        factIds: ['F02'],
        isNegated: false
      },
      {
        text: 'Known history of essential hypertension on irregular anti-hypertensive therapy [F03].',
        factIds: ['F03'],
        isNegated: false
      },
      {
        text: 'Patient denies history of diabetes mellitus [F04 - Contradicted by Rx & Lab history].',
        factIds: ['F04'],
        isNegated: true,
        isContradicted: true
      }
    ]
  },
  objective: {
    vitalsSummary: 'SpO2 91% (Room air, Low), BP 150/95 mmHg (Elevated), HR 108 bpm (Tachycardia), RR 24/min, Temp 37.1°C (Afebrile), Random Blood Sugar 210 mg/dL.',
    labsSummary: 'Recent HbA1c: 8.2% (12/03/2026 - High). Serum Creatinine: 1.1 mg/dL. ECG: Awaiting stat 12-lead acquisition.',
    ocrSummary: 'Prescription photo dated 12/04/2026 confirms active Tab Metformin 500mg BD and Tab Telmisartan 40mg OD.'
  },
  assessment: '1. Suspected Acute Coronary Syndrome (NSTEMI vs STEMI) in an elderly male with diaphoresis, tachycardia, and hypoxic trend (SpO2 91%).\n2. Stage 2 Essential Hypertension with poor compliance.\n3. Type 2 Diabetes Mellitus (Uncontrolled, HbA1c 8.2%) with lack of patient disease awareness.',
  plan: '1. Stat 12-lead ECG immediately in room 3.\n2. Troponin-I and Cardiac Enzyme panel stat.\n3. Antiplatelet load: Aspirin 300mg + Clopidogrel 300mg stat orally.\n4. Oxygen therapy via nasal prongs at 2 L/min to target SpO2 >= 94%.\n5. Sublingual Sorbitrate 5mg if SBP remains > 100 mmHg.\n6. Immediate referral to On-Call Interventional Cardiology at District Hospital.',
  isSigned: false
};

export const MOCK_AUDIT_LOGS: AuditEntry[] = [
  {
    id: 1082,
    timestamp: '2026-10-19 17:16:04',
    actor: 'Kiosk-Station-01',
    role: 'KIOSK_PATIENT',
    action: 'INTAKE_ANSWER_COMMITTED',
    resource: 'Encounter/ENC-2026-1042',
    prevHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    rowHash: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
    isValid: true
  },
  {
    id: 1083,
    timestamp: '2026-10-19 17:16:05',
    actor: 'TriageEngine/v2026.10',
    role: 'SYSTEM',
    action: 'STAGE1_TRIAGE_FIRED',
    resource: 'Evaluation/TE-901 (RED Tier)',
    prevHash: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
    rowHash: '2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae',
    isValid: true
  },
  {
    id: 1084,
    timestamp: '2026-10-19 17:18:22',
    actor: 'Nurse Sunita Rout (RN-8819)',
    role: 'NURSE',
    action: 'VITALS_LOGGED_STAGE2',
    resource: 'Vitals/VIT-402',
    prevHash: '2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae',
    rowHash: 'fc8252c8dc558f3a9e65250f45609172436b65230e9f1501a65c2893ac995723',
    isValid: true
  },
  {
    id: 1085,
    timestamp: '2026-10-19 17:18:45',
    actor: 'Nurse Sunita Rout (RN-8819)',
    role: 'NURSE',
    action: 'ALERT_ACKNOWLEDGED',
    resource: 'Alert/ALT-ACS-42',
    prevHash: 'fc8252c8dc558f3a9e65250f45609172436b65230e9f1501a65c2893ac995723',
    rowHash: 'a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e',
    isValid: true
  }
];

export const I18N_STRINGS = {
  or: {
    hospitalName: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ',
    appTitle: 'AcuMed ରୋଗୀ ପଞ୍ଜୀକରଣ ଓ ଡାକ୍ତରୀ ସହାୟତା',
    welcomeHeading: 'ସ୍ୱାଗତମ୍! ଆପଣ କେଉଁ ଭାଷାରେ କଥା ହେବାକୁ ଚାହାନ୍ତି?',
    welcomeSub: 'Touch any card to hear prompts in your language',
    consentTitle: 'ଆପଣଙ୍କ ଗୋପନୀୟତା ଓ ସୁରକ୍ଷା (DPDP ଆଇନ ୨୦୨୩)',
    consentBody: 'ଆମେ ଆପଣଙ୍କ ରୋଗ ବିଷୟରେ ଜାଣିବା ପାଇଁ ସ୍ୱର ରେକର୍ଡ କରିବୁ। ଏହା ସମ୍ପୂର୍ଣ୍ଣ ସୁରକ୍ଷିତ ଓ ଏନକ୍ରିପ୍ଟେଡ୍ ରହିବ। ଡାକ୍ତର ଦେଖିବା ପରେ ଅଡିଓ ସ୍ୱତଃ ଡିଲିଟ୍ ହୋଇଯିବ।',
    consentAgree: '✓ ମୁଁ ସମ୍ମତ ଅଛି',
    consentDecline: 'ନା, ମୁଁ ସମ୍ମତ ନୁହେଁ',
    whoIsThisFor: 'ଏହି ଯାଞ୍ଚ କାହା ପାଇଁ କରାଯାଉଛି?',
    forMyself: 'ମୋ ନିଜ ପାଇଁ (Self)',
    forOther: 'ଅନ୍ୟ କାହା ପାଇଁ (Family / Child)',
    emergencyTitle: 'ଜରୁରୀକାଳୀନ ଯାଞ୍ଚ (Universal Red-Flag Screen)',
    emergencySubtitle: 'ଆପଣଙ୍କର ଏହି ଲକ୍ଷଣଗୁଡ଼ିକ ମଧ୍ୟରୁ କୌଣସି ଗୋଟିଏ ଅଛି କି?',
    rfChestPain: 'ଛାତି ଯନ୍ତ୍ରଣା ବା ଚାପ (Chest Pain / Pressure)',
    rfBreathing: 'ଶ୍ୱାସକ୍ରିୟାରେ ପ୍ରବଳ କଷ୍ଟ (Severe Breathlessness)',
    rfStroke: 'ମୁହଁ ବଙ୍କା ବା ଦୁର୍ବଳତା (Face Droop / Weakness)',
    rfBleeding: 'ପ୍ରବଳ ରକ୍ତସ୍ରାବ ବା ରକ୍ତ ବାନ୍ତି (Severe Bleeding)',
    rfPoison: 'ବିଷାକ୍ତ କିଛି ଖାଇବା ବା ସାପ କାମୁଡ଼ା (Snakebite / Poison)',
    rfSeizure: 'ବାତ ମାରିବା ବା ଅଚେତ ହେବା (Fits / Unconsciousness)',
    noneOfThese: '✓ ଏଥିରୁ କୌଣସିଟି ନାହିଁ — ମୁଁ ସୁରକ୍ଷିତ ଅନୁଭବ କରୁଛି',
    bodyMapTitle: 'କେଉଁଠି ଯନ୍ତ୍ରଣା ହେଉଛି? (Body Pain Locator)',
    painScaleTitle: 'ଯନ୍ତ୍ରଣାର ମାତ୍ରା କେତେ? (Wong-Baker 6-Face Pain Scale)',
    holdToSpeak: '🎙️ ଚିପି ଧରି ଆପଣଙ୍କ ଭାଷାରେ କୁହନ୍ତୁ (Push-to-Talk)',
    listening: 'ଶୁଣୁଛି... କୁହନ୍ତୁ (Listening...)',
    confirmNext: 'ଆଗକୁ ଯାଆନ୍ତୁ (Next)',
    callNurse: 'ନର୍ସ ଡାକନ୍ତୁ (Call Nurse)'
  },
  hi: {
    hospitalName: 'जिला मुख्य चिकित्सालय',
    appTitle: 'AcuMed पूर्व-परामर्श ट्राइएज प्रणाली',
    welcomeHeading: 'स्वागत है! आप किस भाषा में बात करना चाहते हैं?',
    welcomeSub: 'अपनी भाषा में सुनने के लिए कार्ड स्पर्श करें',
    consentTitle: 'आपकी गोपनीयता और डेटा सुरक्षा (DPDP 2023)',
    consentBody: 'डॉक्टर से मिलने से पहले आपके लक्षणों को समझने के लिए आपकी आवाज़ रिकॉर्ड की जाएगी। यह पूरी तरह सुरक्षित और एन्क्रिप्टेड है।',
    consentAgree: '✓ मैं सहमत हूँ',
    consentDecline: 'असहमत',
    whoIsThisFor: 'यह जांच किसके लिए है?',
    forMyself: 'मेरे अपने लिए (Self)',
    forOther: 'परिवार के किसी अन्य सदस्य के लिए',
    emergencyTitle: 'आपातकालीन लक्षण जांच (Universal Red Flags)',
    emergencySubtitle: 'क्या आपको अभी इनमें से कोई गंभीर समस्या है?',
    rfChestPain: 'सीने में दर्द या भारीपन (Chest Pain)',
    rfBreathing: 'सांस लेने में अत्यधिक तकलीफ (Severe Breathlessness)',
    rfStroke: 'मुंह का टेढ़ा होना या कमजोरी (Face Droop / Stroke)',
    rfBleeding: 'गंभीर रक्तस्राव या खून की उल्टी (Severe Bleeding)',
    rfPoison: 'जहरीली वस्तु का सेवन या सांप का काटना',
    rfSeizure: 'दौरा पड़ना या बेहोशी (Fits / Unconscious)',
    noneOfThese: '✓ इनमें से कोई नहीं — कोई आपात स्थिति नहीं है',
    bodyMapTitle: 'शरीर में कहाँ दर्द है? (Body Pain Map)',
    painScaleTitle: 'दर्द कितना तेज है? (Face Pain Scale)',
    holdToSpeak: '🎙️ दबाकर रखें और अपनी भाषा में बोलें',
    listening: 'सुन रहे हैं... बोलिए (Listening...)',
    confirmNext: 'आगे बढ़ें (Next)',
    callNurse: 'नर्स को बुलाएं (Call Nurse)'
  },
  en: {
    hospitalName: 'District Hospital OPD & Emergency',
    appTitle: 'AcuMed Pre-Consultation Triage & Clinical Decision Support',
    welcomeHeading: 'Welcome to AcuMed! Which language do you prefer?',
    welcomeSub: 'Touch any card to hear audio prompts in your language',
    consentTitle: 'Your Privacy & Clinical Consent (DPDP Act 2023)',
    consentBody: 'To assist your doctor, your spoken answers will be transcribed into verified clinical notes. Audio is securely encrypted and automatically purged after doctor consultation.',
    consentAgree: '✓ I Consent & Proceed',
    consentDecline: 'Decline',
    whoIsThisFor: 'Who is this consultation for?',
    forMyself: 'For Myself (Patient)',
    forOther: 'For Someone Else (Proxy / Child / Elderly)',
    emergencyTitle: 'Universal Emergency Safety Check',
    emergencySubtitle: 'Are you experiencing any of these life-threatening symptoms right now?',
    rfChestPain: 'Crushing Chest Pain or Tightness',
    rfBreathing: 'Severe Shortness of Breath / Stridor',
    rfStroke: 'Sudden Face Droop, Weakness, or Slurred Speech',
    rfBleeding: 'Heavy Uncontrolled Bleeding or Vomiting Blood',
    rfPoison: 'Snakebite, Poisoning, or Toxic Ingestion',
    rfSeizure: 'Active Convulsion, Seizure, or Loss of Consciousness',
    noneOfThese: '✓ None of these — I feel safe from immediate emergencies',
    bodyMapTitle: 'Where does it hurt? (Anatomical Pain Map)',
    painScaleTitle: 'How severe is the pain? (Wong-Baker 6-Face Scale)',
    holdToSpeak: '🎙️ Push and hold to describe your story in your own words',
    listening: 'Listening to your voice...',
    confirmNext: 'Confirm & Next',
    callNurse: 'Call Nurse (Emergency)'
  }
};
