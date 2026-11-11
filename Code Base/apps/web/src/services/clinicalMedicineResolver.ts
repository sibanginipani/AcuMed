/**
 * ==============================================================================
 * District Hospital, Kendrapara — Clinical Medicine & Indication Knowledge Base
 * File: src/services/clinicalMedicineResolver.ts
 *
 * Provides deterministic mapping of Indian brand names and generics to:
 * 1. True clinical indication (acidity, vertigo, glycemic control, BP, anti-emetic, etc.)
 * 2. Patient-friendly doctor instruction quotes in EN, OR, HI
 * 3. Sanitizer for dosage/route abbreviations (IV Stat, Stat, OD, BD, TDS, SOS)
 * ==============================================================================
 */

import { Language } from '../types';

export interface MedicineClinicalProfile {
  indication: {
    en: string;
    or: string;
    hi: string;
  };
  instructions: {
    en: string;
    or: string;
    hi: string;
  };
}

const CLINICAL_PROFILES: Record<string, MedicineClinicalProfile> = {
  // 1. Gastric / Anti-acid / Proton Pump & H2 Blockers
  ranitidine: {
    indication: {
      en: 'Acid reduction & gastric protection',
      or: 'ଅମ୍ଳ ଓ ଗ୍ୟାସ୍ ନିୟନ୍ତ୍ରଣ',
      hi: 'एसिडिटी व पेट में जलन से राहत',
    },
    instructions: {
      en: 'Take as prescribed by doctor for gastric acid relief and stomach protection.',
      or: 'ଗ୍ୟାସ ଓ ପେଟ ଯନ୍ତ୍ରଣାରୁ ଉପଶମ ପାଇଁ ଡାକ୍ତରଙ୍କ ନିର୍ଦ୍ଦେଶ ଅନୁଯାୟୀ ଖାଆନ୍ତୁ।',
      hi: 'पेट में जलन व एसिडिटी से आराम हेतु डॉक्टर के निर्देशानुसार लें।',
    },
  },
  rapcid: {
    indication: {
      en: 'Acid reduction & gastric protection',
      or: 'ଅମ୍ଳ ଓ ଗ୍ୟାସ୍ ନିୟନ୍ତ୍ରଣ',
      hi: 'एसिडिटी व पेट में जलन से राहत',
    },
    instructions: {
      en: 'Take as prescribed by doctor for gastric acid relief and stomach protection.',
      or: 'ଗ୍ୟାସ ଓ ପେଟ ଯନ୍ତ୍ରଣାରୁ ଉପଶମ ପାଇଁ ଡାକ୍ତରଙ୍କ ନିର୍ଦ୍ଦେଶ ଅନୁଯାୟୀ ଖାଆନ୍ତୁ।',
      hi: 'पेट में जलन व एसिडिटी से आराम हेतु डॉक्टर के निर्देशानुसार लें।',
    },
  },
  pantoprazole: {
    indication: {
      en: 'Gastric acid suppression & reflux prevention',
      or: 'ଅମ୍ଳ ଓ ଗ୍ୟାସ୍ ନିୟନ୍ତ୍ରଣ',
      hi: 'गैस व एसिड रिफ्लक्स नियंत्रण',
    },
    instructions: {
      en: 'Take once daily before breakfast on an empty stomach.',
      or: 'ସକାଳେ ଖାଲି ପେଟରେ ଜଳଖିଆ ପୂର୍ବରୁ ୧ଟି ବଟିକା ଖାଆନ୍ତୁ।',
      hi: 'सुबह खाली पेट नाश्ते से पहले 1 गोली लें।',
    },
  },
  pan: {
    indication: {
      en: 'Gastric acid suppression & reflux prevention',
      or: 'ଅମ୍ଳ ଓ ଗ୍ୟାସ୍ ନିୟନ୍ତ୍ରଣ',
      hi: 'गैस व एसिड रिफ्लक्स नियंत्रण',
    },
    instructions: {
      en: 'Take once daily before breakfast on an empty stomach.',
      or: 'ସକାଳେ ଖାଲି ପେଟରେ ଜଳଖିଆ ପୂର୍ବରୁ ୧ଟି ବଟିକା ଖାଆନ୍ତୁ।',
      hi: 'सुबह खाली पेट नाश्ते से पहले 1 गोली लें।',
    },
  },
  omeprazole: {
    indication: {
      en: 'Stomach ulcer healing & acid relief',
      or: 'ପେଟ ଘାଆ ଓ ଏସିଡିଟି ନିୟନ୍ତ୍ରଣ',
      hi: 'अल्सर व एसिडिटी से राहत',
    },
    instructions: {
      en: 'Take 30 minutes before breakfast with water.',
      or: 'ଜଳଖିଆ ଖାଇବାର ୩୦ ମିନିଟ୍ ପୂର୍ବରୁ ପାଣି ସହିତ ଖାଆନ୍ତୁ।',
      hi: 'नाश्ते से 30 मिनट पहले पानी के साथ लें।',
    },
  },

  // 2. Vertigo / Vestibular / Labyrinthine Sedatives
  stemetil: {
    indication: {
      en: 'Vertigo, nausea & dizziness relief',
      or: 'ମୁଣ୍ଡ ବୁଲାଇବା ଓ ବାନ୍ତି ନିୟନ୍ତ୍ରଣ',
      hi: 'चक्कर आना व उल्टी की रोकथाम',
    },
    instructions: {
      en: 'Take as prescribed to relieve vertigo, dizziness, and inner-ear imbalance.',
      or: 'ମୁଣ୍ଡ ବୁଲାଇବା ଓ ଅସୁସ୍ଥତା ଦୂର କରିବା ପାଇଁ ପରାମର୍ଶ ମୁତାବକ ଖାଆନ୍ତୁ।',
      hi: 'चक्कर व उल्टी से राहत पाने के लिए चिकित्सक निर्देशानुसार लें।',
    },
  },
  prochlorperazine: {
    indication: {
      en: 'Vertigo, nausea & dizziness relief',
      or: 'ମୁଣ୍ଡ ବୁଲାଇବା ଓ ବାନ୍ତି ନିୟନ୍ତ୍ରଣ',
      hi: 'चक्कर आना व उल्टी की रोकथाम',
    },
    instructions: {
      en: 'Take as prescribed to relieve vertigo, dizziness, and inner-ear imbalance.',
      or: 'ମୁଣ୍ଡ ବୁଲାଇବା ଓ ଅସୁସ୍ଥତା ଦୂର କରିବା ପାଇଁ ପରାମର୍ଶ ମୁତାବକ ଖାଆନ୍ତୁ।',
      hi: 'चक्कर व उल्टी से राहत पाने के लिए चिकित्सक निर्देशानुसार लें।',
    },
  },
  vertin: {
    indication: {
      en: 'Inner-ear blood flow & vertigo control',
      or: 'ମୁଣ୍ଡ ଘୂରାଇବା ଓ କାନ ସମସ୍ୟା ନିୟନ୍ତ୍ରଣ',
      hi: 'चक्कर व कान के संतुलन का इलाज',
    },
    instructions: {
      en: 'Take with or after meals to prevent dizziness episodes.',
      or: 'ମୁଣ୍ଡ ବୁଲାଇବା ରୋକିବା ପାଇଁ ଖାଇବା ପରେ ଖାଆନ୍ତୁ।',
      hi: 'चक्कर आने से बचाव के लिए भोजन के बाद लें।',
    },
  },

  // 3. Anti-emetic / Vomiting Prevention
  ondansetron: {
    indication: {
      en: 'Nausea & vomiting prevention',
      or: 'ବାନ୍ତି ରୋକିବା ପାଇଁ',
      hi: 'उल्टी व मितली की रोकथाम',
    },
    instructions: {
      en: 'Take as directed for prompt control of nausea and stomach upset.',
      or: 'ବାନ୍ତି ବନ୍ଦ କରିବା ପାଇଁ ଡାକ୍ତରଙ୍କ ନିର୍ଦ୍ଦେଶ ଅନୁଯାୟୀ ଖାଆନ୍ତୁ।',
      hi: 'उल्टी व मितली रोकने के लिए निर्देशानुसार लें।',
    },
  },
  ondem: {
    indication: {
      en: 'Nausea & vomiting prevention',
      or: 'ବାନ୍ତି ରୋକିବା ପାଇଁ',
      hi: 'उल्टी व मितली की रोकथाम',
    },
    instructions: {
      en: 'Take as directed for prompt control of nausea and stomach upset.',
      or: 'ବାନ୍ତି ବନ୍ଦ କରିବା ପାଇଁ ଡାକ୍ତରଙ୍କ ନିର୍ଦ୍ଦେଶ ଅନୁଯାୟୀ ଖାଆନ୍ତୁ।',
      hi: 'उल्टी व मितली रोकने के लिए निर्देशानुसार लें।',
    },
  },
  emeset: {
    indication: {
      en: 'Nausea & vomiting prevention',
      or: 'ବାନ୍ତି ରୋକିବା ପାଇଁ',
      hi: 'उल्टी व मितली की रोकथाम',
    },
    instructions: {
      en: 'Take as directed for prompt control of nausea and stomach upset.',
      or: 'ବାନ୍ତି ବନ୍ଦ କରିବା ପାଇଁ ଡାକ୍ତରଙ୍କ ନିର୍ଦ୍ଦେଶ ଅନୁଯାୟୀ ଖାଆନ୍ତୁ।',
      hi: 'उल्टी व मितली रोकने के लिए निर्देशानुसार लें।',
    },
  },

  // 4. Diabetes / Glycemic Regulation
  metformin: {
    indication: {
      en: 'Blood sugar & glycemic control',
      or: 'ରକ୍ତ ଶର୍କରା ନିୟନ୍ତ୍ରଣ',
      hi: 'ब्लड शुगर नियंत्रण',
    },
    instructions: {
      en: 'Take 1 tablet in the morning with breakfast to maintain glycemic balance.',
      or: 'ସକାଳେ ଜଳଖିଆ ଖାଇବା ସହିତ ୧ଟି ବଟିକା ରକ୍ତ ଶର୍କରା ନିୟନ୍ତ୍ରଣ ପାଇଁ ଖାଆନ୍ତୁ।',
      hi: 'सुबह नाश्ते के साथ 1 गोली ब्लड शुगर नियंत्रण हेतु लें।',
    },
  },
  glycomet: {
    indication: {
      en: 'Blood sugar & glycemic control',
      or: 'ରକ୍ତ ଶର୍କରା ନିୟନ୍ତ୍ରଣ',
      hi: 'ब्लड शुगर नियंत्रण',
    },
    instructions: {
      en: 'Take 1 tablet in the morning with breakfast to maintain glycemic balance.',
      or: 'ସକାଳେ ଜଳଖିଆ ଖାଇବା ସହିତ ୧ଟି ବଟିକା ରକ୍ତ ଶର୍କରା ନିୟନ୍ତ୍ରଣ ପାଇଁ ଖାଆନ୍ତୁ।',
      hi: 'सुबह नाश्ते के साथ 1 गोली ब्लड शुगर नियंत्रण हेतु लें।',
    },
  },

  // 5. Anti-Hypertensive / Cardiovascular
  telmisartan: {
    indication: {
      en: 'Blood pressure & vascular protection',
      or: 'ରକ୍ତଚାପ (BP) ନିୟନ୍ତ୍ରଣ',
      hi: 'रक्तचाप (BP) नियंत्रण',
    },
    instructions: {
      en: 'Take 1 tablet at night after dinner for cardiovascular BP control.',
      or: 'ରାତ୍ରିଭୋଜନ ପରେ ୧ଟି ବଟିକା ରକ୍ତଚାପ (BP) ନିୟନ୍ତ୍ରଣ ପାଇଁ ଖାଆନ୍ତୁ।',
      hi: 'रात के भोजन के बाद 1 गोली बीपी नियंत्रण के लिए लें।',
    },
  },
  telma: {
    indication: {
      en: 'Blood pressure & vascular protection',
      or: 'ରକ୍ତଚାପ (BP) ନିୟନ୍ତ୍ରଣ',
      hi: 'रक्तचाप (BP) नियंत्रण',
    },
    instructions: {
      en: 'Take 1 tablet at night after dinner for cardiovascular BP control.',
      or: 'ରାତ୍ରିଭୋଜନ ପରେ ୧ଟି ବଟିକା ରକ୍ତଚାପ (BP) ନିୟନ୍ତ୍ରଣ ପାଇଁ ଖାଆନ୍ତୁ।',
      hi: 'रात के भोजन के बाद 1 गोली बीपी नियंत्रण के लिए लें।',
    },
  },
  telmikind: {
    indication: {
      en: 'Blood pressure & vascular protection',
      or: 'ରକ୍ତଚାପ (BP) ନିୟନ୍ତ୍ରଣ',
      hi: 'रक्तचाप (BP) नियंत्रण',
    },
    instructions: {
      en: 'Take 1 tablet at night after dinner for cardiovascular BP control.',
      or: 'ରାତ୍ରିଭୋଜନ ପରେ ୧ଟି ବଟିକା ରକ୍ତଚାପ (BP) ନିୟନ୍ତ୍ରଣ ପାଇଁ ଖାଆନ୍ତୁ।',
      hi: 'रात के भोजन के बाद 1 गोली बीपी नियंत्रण के लिए लें।',
    },
  },

  // 6. Analgesic / Antipyretic
  paracetamol: {
    indication: {
      en: 'Fever & mild to moderate pain relief',
      or: 'ଜ୍ୱର ଓ ଶରୀର ଦରଜ ଉପଶମ',
      hi: 'बुखार व दर्द निवारण',
    },
    instructions: {
      en: 'Take after food with water as directed for fever or pain relief.',
      or: 'ଜ୍ୱର ବା ଦରଜ ଥିଲେ ଖାଇବା ପରେ ପାଣି ସହିତ ଖାଆନ୍ତୁ।',
      hi: 'बुखार या दर्द होने पर भोजन के बाद पानी से लें।',
    },
  },
  pacimol: {
    indication: {
      en: 'Fever & mild to moderate pain relief',
      or: 'ଜ୍ୱର ଓ ଶରୀର ଦରଜ ଉପଶମ',
      hi: 'बुखार व दर्द निवारण',
    },
    instructions: {
      en: 'Take after food with water as directed for fever or pain relief.',
      or: 'ଜ୍ୱର ବା ଦରଜ ଥିଲେ ଖାଇବା ପରେ ପାଣି ସହିତ ଖାଆନ୍ତୁ।',
      hi: 'बुखार या दर्द होने पर भोजन के बाद पानी से लें।',
    },
  },
  dolo: {
    indication: {
      en: 'Fever & body ache relief',
      or: 'ଜ୍ୱର ଓ ଶରୀର ଯନ୍ତ୍ରଣା ଉପଶମ',
      hi: 'बुखार व बदन दर्द निवारण',
    },
    instructions: {
      en: 'Take with water after meals as advised by doctor.',
      or: 'ଖାଇବା ପରେ ପାଣି ସହିତ ୧ଟି ବଟିକା ଖାଆନ୍ତୁ।',
      hi: 'भोजन के बाद पानी के साथ 1 गोली लें।',
    },
  },

  // 7. Anti-inflammatory / NSAID
  dynapar: {
    indication: {
      en: 'Joint & muscle pain and inflammation relief',
      or: 'ମାଂସପେଶୀ ଓ ଗଣ୍ଠି ଯନ୍ତ୍ରଣା ଉପଶମ',
      hi: 'जोड़ों व मांसपेशियों के दर्द से राहत',
    },
    instructions: {
      en: 'Take after food with plenty of water. Do not take on empty stomach.',
      or: 'ଖାଲି ପେଟରେ ଖାଆନ୍ତୁ ନାହିଁ। ଖାଇସାରିବା ପରେ ପାଣି ସହିତ ଖାଆନ୍ତୁ।',
      hi: 'खाली पेट न लें। भोजन के बाद पर्याप्त पानी से लें।',
    },
  },
  diclofenac: {
    indication: {
      en: 'Joint & muscle pain and inflammation relief',
      or: 'ମାଂସପେଶୀ ଓ ଗଣ୍ଠି ଯନ୍ତ୍ରଣା ଉପଶମ',
      hi: 'जोड़ों व मांसपेशियों के दर्द से राहत',
    },
    instructions: {
      en: 'Take after food with plenty of water. Do not take on empty stomach.',
      or: 'ଖାଲି ପେଟରେ ଖାଆନ୍ତୁ ନାହିଁ। ଖାଇସାରିବା ପରେ ପାଣି ସହିତ ଖାଆନ୍ତୁ।',
      hi: 'खाली पेट न लें। भोजन के बाद पर्याप्त पानी से लें।',
    },
  },

  // 8. Vitamins & Supplements
  calcirol: {
    indication: {
      en: 'Bone strength & nerve wellness',
      or: 'ହାଡ଼ ମଜବୁତ ଓ ସ୍ନାୟୁ ଶକ୍ତି',
      hi: 'हड्डी मजबूती व नसों की ऊर्जा',
    },
    instructions: {
      en: 'Take 1 capsule after lunch with a full glass of water.',
      or: 'ମଧ୍ୟାହ୍ନ ଭୋଜନ ପରେ ଏକ ଗ୍ଲାସ୍ ପାଣି ସହିତ ୧ଟି କ୍ୟାପସୁଲ୍ ଖାଆନ୍ତୁ।',
      hi: 'दोपहर भोजन के बाद 1 कैप्सूल पानी के साथ लें।',
    },
  },
};

/**
 * Checks if a string is simply route or dosing jargon (e.g. "IV Stat", "Stat", "1 Tab", "OD", "BD", "TDS")
 */
export function isDosingJargon(text?: string | null): boolean {
  if (!text) return true;
  const clean = text.trim();
  if (clean.length === 0) return true;

  // Exact or composite short match
  const jargonRegex = /^(iv|im|po|sc|stat|iv\s*stat|im\s*stat|od|bd|bid|tds|tid|qid|hs|sos|prn|1\s*tab|2\s*tab|1\s*cap|1\s*amp|1\s*inj|tab|cap|inj|syrup|x\s*\d+\s*days?|after\s*meals?|before\s*meals?)$/i;
  if (jargonRegex.test(clean)) return true;

  // Very short strings without lowercase words (e.g., "IV STAT", "BD")
  if (clean.length <= 8 && !/[a-z]{4,}/i.test(clean)) return true;

  return false;
}

/**
 * Resolves clean, professional clinical profile for a medicine
 */
export function resolveMedicineProfile(
  rawName: string,
  rawGeneric?: string,
  rawIndication?: string,
  rawInstruction?: string,
  dosage?: string
): MedicineClinicalProfile {
  const searchKey = `${rawName} ${rawGeneric || ''}`.toLowerCase();

  // Look for match in clinical profiles
  let matchedKey: string | null = null;
  for (const key of Object.keys(CLINICAL_PROFILES)) {
    if (searchKey.includes(key)) {
      matchedKey = key;
      break;
    }
  }

  const profile = matchedKey ? CLINICAL_PROFILES[matchedKey] : null;

  // Determine indication
  let indication = {
    en: 'Cardiometabolic & general health support',
    or: 'ନିୟମିତ ସେବନ ପାଇଁ ଡାକ୍ତରୀ ନିର୍ଦ୍ଦେଶ',
    hi: 'चिकित्सक द्वारा निर्देशित सामान्य उपचार',
  };

  if (profile) {
    indication = profile.indication;
  } else if (rawIndication && !isDosingJargon(rawIndication)) {
    indication = {
      en: rawIndication,
      or: rawIndication,
      hi: rawIndication,
    };
  }

  // Determine instruction quote
  let instructions = {
    en: `Take ${dosage || '1 dose'} as directed by attending physician.`,
    or: 'ଡାକ୍ତରଙ୍କ ପରାମର୍ଶ ଅନୁଯାୟୀ ନିର୍ଦ୍ଧାରିତ ସମୟରେ ଖାଆନ୍ତୁ।',
    hi: 'डॉक्टर के निर्देशानुसार समय पर लें।',
  };

  if (profile) {
    instructions = profile.instructions;
  } else if (rawInstruction && !isDosingJargon(rawInstruction)) {
    instructions = {
      en: rawInstruction,
      or: rawInstruction,
      hi: rawInstruction,
    };
  }

  return { indication, instructions };
}

