/**
 * ==============================================================================
 * AcuMed Vernacular Voice & Audio Utilities
 * Location: src/lib/vernacularAudio.ts
 *
 * Provides real Odia vernacular transcripts, clinical English translations,
 * condition-specific medication profiles, and interactive speech playback.
 * ==============================================================================
 */

import { QueueItem } from '../types';

export interface VernacularAudioProfile {
  tokenNumber: number;
  odiaQuote: string;
  englishTranslation: string;
  audioDuration: string;
  category: 'CARDIAC' | 'RESPIRATORY' | 'ORTHOPEDIC' | 'INFECTIOUS' | 'GASTRO' | 'PEDIATRIC' | 'NEURO' | 'GENERAL';
  medications: string[];
}

// Pre-seeded clinical vernacular database matching Odisha demographics
const VERNACULAR_DATABASE: Record<number, Partial<VernacularAudioProfile>> = {
  24: {
    odiaQuote: 'ମୋ ଛାତିରେ ଦୁଇ ଦିନ ହେଲା ପ୍ରବଳ କଷ୍ଟ ବା ଜ୍ୱଳନ ହେଉଛି (chhati batti), ବାମ ହାତକୁ ଯନ୍ତ୍ରଣା ବ୍ୟାପୁଛି ଏବଂ ପ୍ରଚୁର ଝାଳ ବୋହୁଛି...',
    englishTranslation: 'Severe crushing retrosternal chest pain radiating to left arm with cold diaphoresis for 2 days. Associated with dyspnea.',
    audioDuration: '0:14',
    category: 'CARDIAC',
    medications: ['Tab Aspirin 75mg OD', 'Tab Clopidogrel 75mg OD', 'Tab Atorvastatin 40mg HS', 'Tab Metoprolol 25mg BD', 'Tab Sorbitrate 5mg SL SOS'],
  },
  42: {
    odiaQuote: 'ମୋ ଛାତି ମଝିରେ ଭାରୀ ପଥର ଚାପିଲା ପରି ଲାଗୁଛି ଏବଂ ବେକ ଓ ବାମ ହାତକୁ ଯନ୍ତ୍ରଣା ହେଉଛି, ନିଶ୍ୱାସ ନେଇ ହେଉନାହିଁ...',
    englishTranslation: 'Severe crushing retrosternal chest pain radiating to jaw & left arm (8/10 severity). Breathless at rest.',
    audioDuration: '0:16',
    category: 'CARDIAC',
    medications: ['Tab Sorbitrate 5mg SL SOS', 'Tab Telmisartan 40mg OD', 'Tab Metformin 500mg BD', 'Tab Atorvastatin 20mg HS'],
  },
  38: {
    odiaQuote: 'ମୋତେ କାଲିଠାରୁ ନିଶ୍ୱାସ ନେବାରେ ପ୍ରବଳ କଷ୍ଟ ହେଉଛି, ଛାତି ଭିତରେ ଘଡ଼ଘଡ଼ ଶବ୍ଦ ହେଉଛି ଏବଂ କାଶ ଲାଗିରହିଛି...',
    englishTranslation: 'Acute severe respiratory distress with bilateral wheezing and productive cough since yesterday. SpO2 93% on room air.',
    audioDuration: '0:12',
    category: 'RESPIRATORY',
    medications: ['Inhaler Budesonide-Formoterol 200mcg 2 puffs BD', 'Tab Deriphyllin 150mg BD', 'Tab Azithromycin 500mg OD', 'Tab Montelukast 10mg HS'],
  },
  35: {
    odiaQuote: 'ମୋ ଡାହାଣ ଆଣ୍ଠୁ ତିନି ମାସ ହେଲା ପ୍ରବଳ ଫୁଲି ଯାଇଛି, ତଳେ ବସିଲେ କିମ୍ବା ଚାଲିଲେ ଅସହ୍ୟ ଯନ୍ତ୍ରଣା ହେଉଛି...',
    englishTranslation: 'Chronic right knee joint effusion and swelling with restricted mobility (Pain score 7/10). Difficulty walking.',
    audioDuration: '0:15',
    category: 'ORTHOPEDIC',
    medications: ['Tab Paracetamol 650mg TDS', 'Tab Aceclofenac 100mg BD (after food)', 'Tab Pantoprazole 40mg OD AC', 'Cap Calcium Carbonate + Vit D3 OD'],
  },
  31: {
    odiaQuote: 'ତିନି ଦିନ ହେଲା ପ୍ରବଳ କମ୍ପ ଦେଇ ଜ୍ୱର ଆସୁଛି, ମୁଣ୍ଡ ଫାଟିଗଲା ଭଳି ବିନ୍ଧୁଛି ଏବଂ ହାତ ଗୋଡ଼ ଘୋଳି ହେଉଛି...',
    englishTranslation: 'High grade fever with chills and rigors, severe frontal headache, and generalized myalgia for 3 days.',
    audioDuration: '0:13',
    category: 'INFECTIOUS',
    medications: ['Tab Paracetamol 650mg TDS', 'Tab Cetirizine 10mg HS', 'Tab Cefixime 200mg BD', 'ORS Powder 1 sachet in 1L water'],
  },
  29: {
    odiaQuote: 'ପେଟର ଉପର ଭାଗରେ ବାରମ୍ବାର ଗ୍ୟାସ ଜଳାପୋଡ଼ା ହେଉଛି, ଛାତିକୁ ଖଟା ପାଣି ଉଠୁଛି ଏବଂ କିଛି ଖାଇ ହେଉନାହିଁ...',
    englishTranslation: 'Severe epigastric burning discomfort, acid regurgitation, and postprandial dyspepsia for 5 days.',
    audioDuration: '0:11',
    category: 'GASTRO',
    medications: ['Tab Pantoprazole 40mg OD before breakfast', 'Syrup Mucaine Gel 10ml TDS post meals', 'Tab Domperidone 10mg BD'],
  },
};

/**
 * Returns dynamic Odia speech, clinical English translation, and audio metadata for any queue item.
 */
export function getPatientVernacularVoice(patient?: QueueItem | null): {
  odiaQuote: string;
  englishTranslation: string;
  audioDuration: string;
  category: string;
  medications: string[];
} {
  if (!patient) {
    return {
      odiaQuote: 'ମୋ ଛାତିରେ ଦୁଇ ଦିନ ହେଲା ପ୍ରବଳ କଷ୍ଟ ବା ଜ୍ୱଳନ ହେଉଛି (chhati batti)...',
      englishTranslation: 'Severe retrosternal chest pain radiating to left arm for 2 days.',
      audioDuration: '0:14',
      category: 'CARDIAC',
      medications: ['Tab Aspirin 75mg OD', 'Tab Atorvastatin 40mg HS', 'Tab Metoprolol 25mg BD'],
    };
  }

  // Check if patient item explicitly carries properties
  if (patient.vernacularQuote && patient.englishTranslation) {
    return {
      odiaQuote: patient.vernacularQuote,
      englishTranslation: patient.englishTranslation,
      audioDuration: patient.audioDuration || '0:15',
      category: detectCategory(patient.chiefComplaint),
      medications: patient.medications || getMedicationsByCategory(detectCategory(patient.chiefComplaint)),
    };
  }

  // Check seeded database by token
  const seeded = VERNACULAR_DATABASE[patient.tokenNumber];
  if (seeded && seeded.odiaQuote && seeded.englishTranslation) {
    return {
      odiaQuote: seeded.odiaQuote,
      englishTranslation: seeded.englishTranslation,
      audioDuration: seeded.audioDuration || '0:14',
      category: seeded.category || 'GENERAL',
      medications: patient.medications || seeded.medications || getMedicationsByCategory(seeded.category || 'GENERAL'),
    };
  }

  // Context-aware dynamic fallback generation based on chief complaint and patient demographics
  const complaint = (patient.chiefComplaint || '').toLowerCase();
  const age = patient.age || 40;

  if (age <= 14 || complaint.includes('child') || complaint.includes('baby') || complaint.includes('infant') || complaint.includes('pediatric')) {
    return {
      odiaQuote: `ମୋ ଛୋଟ ପିଲାଟିକୁ ଦୁଇ ଦିନ ହେଲା ପ୍ରବଳ ଜ୍ୱର ସହ କାଶ ହେଉଛି, କ୍ଷୀର ଖାଉନାହିଁ ଏବଂ କ୍ରମାଗତ କାନ୍ଦୁଛି...`,
      englishTranslation: `Pediatric patient presenting with 2 days of high-grade fever, poor feeding, cough, and irritability.`,
      audioDuration: '0:12',
      category: 'PEDIATRIC',
      medications: ['Syrup Paracetamol 120mg/5ml 5ml SOS', 'Syrup Amoxicillin 125mg/5ml TDS', 'Pediatric Saline Nasal Drops TDS'],
    };
  }

  if (complaint.includes('chest') || complaint.includes('heart') || complaint.includes('chhati') || patient.tier === 'RED') {
    return {
      odiaQuote: `ମୋ ଛାତିରେ ଦୁଇ ଦିନ ହେଲା ପ୍ରବଳ କଷ୍ଟ ବା ଜ୍ୱଳନ ହେଉଛି (chhati batti), ବାମ ହାତକୁ ଯନ୍ତ୍ରଣା ବ୍ୟାପୁଛି ଏବଂ ପ୍ରଚୁର ଝାଳ ବୋହୁଛି...`,
      englishTranslation: `Crushing retrosternal chest pain radiating to left arm for 2 days. Cold diaphoresis and shortness of breath.`,
      audioDuration: '0:15',
      category: 'CARDIAC',
      medications: ['Tab Aspirin 75mg OD', 'Tab Clopidogrel 75mg OD', 'Tab Atorvastatin 40mg HS', 'Tab Metoprolol 25mg BD'],
    };
  }

  if (complaint.includes('breath') || complaint.includes('cough') || complaint.includes('asthma') || complaint.includes('wheez')) {
    return {
      odiaQuote: `ମୋତେ ନିଶ୍ୱାସ ନେବାରେ କଷ୍ଟ ହେଉଛି ଏବଂ ଛାତି ଭିତରେ ଘଡ଼ଘଡ଼ ଶବ୍ଦ ସହ ଶୁଖିଲା କାଶ ଲାଗିରହିଛି...`,
      englishTranslation: `Acute wheezing with progressive dyspnea and persistent cough, aggravated by cold weather.`,
      audioDuration: '0:13',
      category: 'RESPIRATORY',
      medications: ['Inhaler Budesonide-Formoterol 2 puffs BD', 'Tab Deriphyllin 150mg BD', 'Tab Montelukast 10mg HS'],
    };
  }

  if (complaint.includes('knee') || complaint.includes('joint') || complaint.includes('back') || complaint.includes('arthritis') || complaint.includes('swelling')) {
    return {
      odiaQuote: `ମୋ ଆଣ୍ଠୁ ଗଣ୍ଠି ପ୍ରବଳ ଫୁଲି ଯାଇଛି, ଚାଲିଲେ ଏବଂ ତଳେ ବସିଲେ ଅସହ୍ୟ କଷ୍ଟ ହେଉଛି...`,
      englishTranslation: `Bilateral knee and ankle joint stiffness with localized swelling and restricted weight bearing.`,
      audioDuration: '0:14',
      category: 'ORTHOPEDIC',
      medications: ['Tab Paracetamol 650mg TDS', 'Tab Aceclofenac 100mg BD', 'Tab Pantoprazole 40mg OD AC', 'Cap Calcitriol + Calcium OD'],
    };
  }

  if (complaint.includes('fever') || complaint.includes('headache') || complaint.includes('chill') || complaint.includes('jwara')) {
    return {
      odiaQuote: `ଦୁଇ ଦିନ ହେଲା ପ୍ରବଳ ଜ୍ୱର ସହ ମୁଣ୍ଡ ବିନ୍ଧା ଏବଂ ଶରୀରରେ କଷ୍ଟ ଲାଗିରହିଛି, ବାନ୍ତି ଭଳି ଲାଗୁଛି...`,
      englishTranslation: `Persistent moderate-to-high fever for 2 days associated with frontal headache and body ache.`,
      audioDuration: '0:13',
      category: 'INFECTIOUS',
      medications: ['Tab Paracetamol 650mg TDS', 'Tab Cetirizine 10mg HS', 'Tab Ranitidine 150mg BD', 'Oral Rehydration Salts'],
    };
  }

  if (complaint.includes('stomach') || complaint.includes('abdomen') || complaint.includes('gas') || complaint.includes('vomit') || complaint.includes('peta')) {
    return {
      odiaQuote: `ପେଟ ଭିତରେ ଭୀଷଣ ଯନ୍ତ୍ରଣା ଏବଂ ଗ୍ୟାସ ଜଳାପୋଡ଼ା ହେଉଛି, କିଛି ଖାଇଲେ ବାନ୍ତି ହୋଇଯାଉଛି...`,
      englishTranslation: `Upper abdominal discomfort with postprandial nausea and epigastric acid reflux for 3 days.`,
      audioDuration: '0:12',
      category: 'GASTRO',
      medications: ['Tab Pantoprazole 40mg OD AC', 'Syrup Mucaine Gel 10ml TDS', 'Tab Ondansetron 4mg SOS'],
    };
  }

  // Default General Medical
  return {
    odiaQuote: `ମୋତେ ବହୁତ ଦୁର୍ବଳ ଲାଗୁଛି, ମୁଣ୍ଡ ବୁଲାଉଛି ଏବଂ ଶରୀରରେ ଶକ୍ତି ପାଉନାହିଁ...`,
    englishTranslation: `General malaise, episodic dizziness, and physical exhaustion impacting daily activities for 1 week.`,
    audioDuration: '0:11',
    category: 'GENERAL',
    medications: ['Tab Multivitamin + Zinc OD', 'Tab Paracetamol 650mg SOS', 'Tab ORS Hydration Solution'],
  };
}

function detectCategory(complaint: string): 'CARDIAC' | 'RESPIRATORY' | 'ORTHOPEDIC' | 'INFECTIOUS' | 'GASTRO' | 'PEDIATRIC' | 'NEURO' | 'GENERAL' {
  const c = complaint.toLowerCase();
  if (c.includes('chest') || c.includes('heart') || c.includes('angina')) return 'CARDIAC';
  if (c.includes('breath') || c.includes('cough') || c.includes('dyspnea')) return 'RESPIRATORY';
  if (c.includes('knee') || c.includes('joint') || c.includes('back')) return 'ORTHOPEDIC';
  if (c.includes('fever') || c.includes('chill') || c.includes('malaria')) return 'INFECTIOUS';
  if (c.includes('stomach') || c.includes('abdomen') || c.includes('gas')) return 'GASTRO';
  return 'GENERAL';
}

function getMedicationsByCategory(category: string): string[] {
  switch (category) {
    case 'CARDIAC':
      return ['Tab Aspirin 75mg OD', 'Tab Clopidogrel 75mg OD', 'Tab Atorvastatin 40mg HS', 'Tab Metoprolol 25mg BD'];
    case 'RESPIRATORY':
      return ['Inhaler Budesonide-Formoterol 2 puffs BD', 'Tab Deriphyllin 150mg BD', 'Tab Azithromycin 500mg OD'];
    case 'ORTHOPEDIC':
      return ['Tab Paracetamol 650mg TDS', 'Tab Aceclofenac 100mg BD', 'Tab Pantoprazole 40mg OD AC', 'Cap Calcium + Vit D3 OD'];
    case 'INFECTIOUS':
      return ['Tab Paracetamol 650mg TDS', 'Tab Cetirizine 10mg HS', 'Tab Cefixime 200mg BD', 'ORS Powder in 1L water'];
    case 'GASTRO':
      return ['Tab Pantoprazole 40mg OD AC', 'Syrup Mucaine Gel 10ml TDS', 'Tab Domperidone 10mg BD'];
    case 'PEDIATRIC':
      return ['Syrup Paracetamol 120mg/5ml 5ml SOS', 'Syrup Amoxicillin 125mg/5ml TDS', 'Pediatric Saline Drops'];
    default:
      return ['Tab Paracetamol 650mg SOS', 'Tab Pantoprazole 40mg OD', 'Cap Vitamin B-Complex OD'];
  }
}

/**
 * Interactive Speech Player using Web Speech API with audio feedback
 */
let activeUtterance: SpeechSynthesisUtterance | null = null;

export function playPatientAudio(
  text: string,
  onStart?: () => void,
  onEnd?: () => void
): () => void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onStart?.();
    const timeout = setTimeout(() => onEnd?.(), 3000);
    return () => clearTimeout(timeout);
  }

  try {
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    activeUtterance = utterance;
    utterance.rate = 0.88;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    // Prefer Indian English or Hindi or Odia if installed
    const preferredVoice = voices.find(
      (v) =>
        v.lang.startsWith('or') ||
        v.lang.startsWith('hi') ||
        v.lang.includes('IN') ||
        v.name.toLowerCase().includes('india')
    );
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => {
      onStart?.();
    };

    utterance.onend = () => {
      activeUtterance = null;
      onEnd?.();
    };

    utterance.onerror = () => {
      activeUtterance = null;
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);

    return () => {
      window.speechSynthesis.cancel();
      activeUtterance = null;
      onEnd?.();
    };
  } catch {
    onStart?.();
    const timeout = setTimeout(() => onEnd?.(), 3000);
    return () => clearTimeout(timeout);
  }
}

export function stopPatientAudio() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      activeUtterance = null;
    } catch {
      // ignore
    }
  }
}
