import React, { useState } from 'react';
import { Language } from '../../types';
import { Check } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface UniversalSafetyProps {
  language: Language;
  onRedFlagTriggered: (ruleId: string, ruleName: string) => void;
  onClear: () => void;
  onBack: () => void;
}

interface SafetyQuestion {
  id: string;
  ruleId: string;
  ruleName: string;
  categoryLabelEn: string;
  categoryLabelOr: string;
  categoryLabelHi: string;
  questionEn: string;
  questionOr: string;
  questionHi: string;
  cluesEn: string;
  cluesOr: string;
  cluesHi: string;
  safeTextEn: string;
  safeTextOr: string;
  safeTextHi: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  renderIcon: () => React.ReactNode;
}

const SAFETY_QUESTIONS: SafetyQuestion[] = [
  // 1. BREATHING DISTRESS (Human Lungs & Airway)
  {
    id: 'BREATHING',
    ruleId: 'RF_RESP_01',
    ruleName: 'Acute Respiratory Distress',
    categoryLabelEn: '🫁 Lungs & Breathing Difficulty',
    categoryLabelOr: '🫁 ଫୁସଫୁସ୍ ଓ ଶ୍ୱାସକ୍ରିୟା କଷ୍ଟ',
    categoryLabelHi: '🫁 फेफड़े व सांस लेने में तकलीफ',
    questionEn: 'Are you having trouble breathing right now?',
    questionOr: 'ଆପଣଙ୍କର ଏବେ ନିଶ୍ୱାସ ନେବାରେ ଭୀଷଣ କଷ୍ଟ ହେଉଛି କି?',
    questionHi: 'क्या आपको अभी सांस लेने में गंभीर तकलीफ हो रही है?',
    cluesEn: 'Gasping for air • Severe shortness of breath • Wheezing sounds',
    cluesOr: 'ନିଶ୍ୱାସ ନେବାରେ କଷ୍ଟ • ଛାତି ଘଡ଼ଘଡ଼ି • ନୀଳ ପଡ଼ିଯିବା',
    cluesHi: 'सांस फूलना • घरघराहट • होंठ नीले पड़ना',
    safeTextEn: 'No • Breathing is normal',
    safeTextOr: 'ନାହିଁ • ନିଶ୍ୱାସ ସ୍ୱାଭାବିକ ଅଛି',
    safeTextHi: 'नहीं • सांस सामान्य है',
    badgeBg: 'bg-cyan-50/80',
    badgeBorder: 'border-cyan-200',
    badgeText: 'text-cyan-800 bg-cyan-100/90 border border-cyan-300',
    renderIcon: () => (
      <svg className="w-14 h-14" viewBox="0 0 64 64" fill="none">
        {/* Windpipe / Trachea with cartilage rings */}
        <path d="M32 8v16M28 12h8M28 16h8M28 20h8" stroke="#0891B2" strokeWidth="3" strokeLinecap="round" />
        {/* Left Lung and Bronchial Tree */}
        <path
          d="M32 24c-4 5-11 7-15 12-4 5-5 13-2 17 4 4 11 3 15-2 3-4 3-11 2-16"
          fill="#CFFAFE"
          stroke="#0891B2"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Left Bronchial Internal Branches */}
        <path d="M30 26l-7 8M23 34l-4 6M23 34l3 5" stroke="#06B6D4" strokeWidth="2" strokeLinecap="round" />
        {/* Right Lung and Bronchial Tree */}
        <path
          d="M32 24c4 5 11 7 15 12 4 5 5 13 2 17-4 4-11 3-15-2-3-4-3-11-2-16"
          fill="#CFFAFE"
          stroke="#0891B2"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Right Bronchial Internal Branches */}
        <path d="M34 26l7 8M41 34l4 6M41 34l-3 5" stroke="#06B6D4" strokeWidth="2" strokeLinecap="round" />
        {/* Respiratory Airflow Inhalation Ripples */}
        <path d="M25 38c2 2.5 4.5 4 7 4s5-1.5 7-4" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },

  // 2. CHEST PRESSURE / HEART ATTACK (Cardiac Heart + ECG)
  {
    id: 'CHEST_PRESSURE',
    ruleId: 'RF_ACS_01',
    ruleName: 'Acute Coronary Syndrome',
    categoryLabelEn: '🫀 Chest Pain & Heart Alert',
    categoryLabelOr: '🫀 ଛାତି ଯନ୍ତ୍ରଣା ଓ ହୃଦରୋଗ ସତର୍କତା',
    categoryLabelHi: '🫀 सीने में दर्द व दिल का दौरा',
    questionEn: 'Are you feeling heavy chest pressure or crushing pain?',
    questionOr: 'ଛାତିରେ ଭୀଷଣ ଚାପ ବା ପ୍ରବଳ ଯନ୍ତ୍ରଣା ହେଉଛି କି?',
    questionHi: 'क्या सीने में भारी दबाव या तीव्र दर्द महसूस हो रहा है?',
    cluesEn: 'Crushing tightness • Pain radiating to left arm, neck or jaw',
    cluesOr: 'ଛାତି ଭାରୀ ଲାଗିବା • ବାମ ହାତ ବା କାନ୍ଧକୁ ଯନ୍ତ୍ରଣା ବ୍ୟାପିବା',
    cluesHi: 'सीने में जकड़न • बाएं हाथ या जबड़े में दर्द फैलना',
    safeTextEn: 'No • No chest pain',
    safeTextOr: 'ନାହିଁ • ଛାତିରେ କୌଣସି ଯନ୍ତ୍ରଣା ନାହିଁ',
    safeTextHi: 'नहीं • सीने में दर्द नहीं है',
    badgeBg: 'bg-rose-50/80',
    badgeBorder: 'border-rose-200',
    badgeText: 'text-rose-800 bg-rose-100/90 border border-rose-300',
    renderIcon: () => (
      <svg className="w-14 h-14" viewBox="0 0 64 64" fill="none">
        {/* Anatomical Heart Body */}
        <path
          d="M32 20C27 12 14 12 10 23c-4 11 6 23 22 33 16-10 26-22 22-33-4-11-17-11-22-3z"
          fill="#FFE4E6"
          stroke="#E11D48"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Superior Vena Cava & Aorta Arches */}
        <path d="M26 14V8M38 14V8M32 12V6" stroke="#BE123C" strokeWidth="2.8" strokeLinecap="round" />
        {/* Inward Radiating Pressure Arrows (Crushing Pain) */}
        <path d="M8 32h5M56 32h-5" stroke="#E11D48" strokeWidth="2.5" strokeLinecap="round" />
        {/* Sharp Acute Cardiac ECG Wave Spike */}
        <path
          d="M6 35h12l4-8 5 17 4-11 4 6h17"
          stroke="#9F1239"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },

  // 3. STROKE SIGNS (Human Head & Brain Hemispheres - F.A.S.T.)
  {
    id: 'STROKE_SIGNS',
    ruleId: 'RF_STROKE_01',
    ruleName: 'Acute Neurological Deficit',
    categoryLabelEn: '🧠 Stroke Signs (Face / Arm / Speech)',
    categoryLabelOr: '🧠 ପକ୍ଷାଘାତ / ଷ୍ଟ୍ରୋକ୍ ଲକ୍ଷଣ (F.A.S.T.)',
    categoryLabelHi: '🧠 स्ट्रोक / लकवा लक्षण (F.A.S.T.)',
    questionEn: 'Is there sudden face drooping, slurred speech, or arm weakness?',
    questionOr: 'ହଠାତ୍ ମୁହଁ ବଙ୍କା ହେବା, କଥା ଅସ୍ପଷ୍ଟ ହେବା ବା ହାତ ଦୁର୍ବଳ ଲାଗୁଛି କି?',
    questionHi: 'क्या अचानक चेहरा झुकना, आवाज लड़खड़ाना या हाथ में कमजोरी है?',
    cluesEn: 'Facial asymmetry • Arm drifting down • Speech difficulty',
    cluesOr: 'ମୁହଁ ବଙ୍କା • କଥା ଅସ୍ପଷ୍ଟ • ଗୋଟିଏ ପାଖ ଦୁର୍ବଳ',
    cluesHi: 'चेहरा टेढ़ा होना • बोली अस्पष्ट • एक तरफ कमजोरी',
    safeTextEn: 'No • No signs of stroke',
    safeTextOr: 'ନାହିଁ • କୌଣସି ଦୁର୍ବଳତା ନାହିଁ',
    safeTextHi: 'नहीं • ऐसी कोई समस्या नहीं है',
    badgeBg: 'bg-purple-50/80',
    badgeBorder: 'border-purple-200',
    badgeText: 'text-purple-800 bg-purple-100/90 border border-purple-300',
    renderIcon: () => (
      <svg className="w-14 h-14" viewBox="0 0 64 64" fill="none">
        {/* Human Head Profile Silhouette */}
        <path
          d="M18 54v-8c-4-3-7-8-7-14 0-11 9-20 21-20s21 9 21 20c0 6-3 11-7 14v8"
          stroke="#7C3AED"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Brain Hemispheres with Neural Activity */}
        <path
          d="M24 26c0-4 3-8 8-8s8 4 8 8M32 18v16M25 34c2-3 4-4 7-4s5 1 7 4"
          stroke="#A855F7"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Asymmetric Facial Drooping Points */}
        <circle cx="26" cy="32" r="2" fill="#7C3AED" />
        <circle cx="38" cy="35" r="2.5" fill="#DC2626" />
        {/* Slanted Mouth Droop (Classic Stroke Sign) */}
        <path d="M28 42c2 1 6-1 8-3" stroke="#DC2626" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    ),
  },

  // 4. SEVERE BLEEDING (Blood Droplets with Hemorrhage Cross)
  {
    id: 'SEVERE_BLEEDING',
    ruleId: 'RF_HEM_01',
    ruleName: 'Active Hemorrhage',
    categoryLabelEn: '🩸 Severe Uncontrolled Bleeding',
    categoryLabelOr: '🩸 ପ୍ରବଳ ଅନିୟନ୍ତ୍ରିତ ରକ୍ତସ୍ରାବ',
    categoryLabelHi: '🩸 अनियंत्रित भारी रक्तस्राव',
    questionEn: 'Is there continuous heavy bleeding or vomiting blood?',
    questionOr: 'ଲଗାତାର ପ୍ରବଳ ରକ୍ତସ୍ରାବ ବା ରକ୍ତ ବାନ୍ତି ହେଉଛି କି?',
    questionHi: 'क्या लगातार भारी रक्तस्राव या खून की उल्टी हो रही है?',
    cluesEn: 'Uncontrolled blood flow • Coughing or vomiting blood • Dark stools',
    cluesOr: 'ରକ୍ତସ୍ରାବ ବନ୍ଦ ନହେବା • ରକ୍ତ ବାନ୍ତି • କଳା ଝାଡ଼ା',
    cluesHi: 'अनियंत्रित खून बहना • खून की उल्टी',
    safeTextEn: 'No • No active bleeding',
    safeTextOr: 'ନାହିଁ • କୌଣସି ରକ୍ତସ୍ରାବ ନାହିଁ',
    safeTextHi: 'नहीं • कोई रक्तस्राव नहीं है',
    badgeBg: 'bg-red-50/80',
    badgeBorder: 'border-red-200',
    badgeText: 'text-red-800 bg-red-100/90 border border-red-300',
    renderIcon: () => (
      <svg className="w-14 h-14" viewBox="0 0 64 64" fill="none">
        {/* Main Large Blood Droplet */}
        <path
          d="M32 8C32 8 16 26 16 39a16 16 0 0 0 32 0C48 26 32 8 32 8z"
          fill="#FEE2E2"
          stroke="#DC2626"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Emergency Medical Cross Inside Droplet */}
        <path d="M32 29v14M25 36h14" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" />
        {/* Secondary Splatter Drop */}
        <path
          d="M47 36c0-3-4-8-4-8s-4 5-4 8a4 4 0 0 0 8 0z"
          fill="#DC2626"
        />
        {/* Bleeding Flow Wave */}
        <path d="M22 56c4 3 8 3 12 0s8-3 12 0" stroke="#B91C1C" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },

  // 5. SNAKE BITE & TOXIN (Viper / Snake with Fang Marks)
  {
    id: 'SNAKE_BITE',
    ruleId: 'RF_TOX_01',
    ruleName: 'Suspected Envenomation',
    categoryLabelEn: '🐍 Snake Bite & Poisoning',
    categoryLabelOr: '🐍 ସାପ କାମୁଡ଼ା ଓ ବିଷାକ୍ତ ସତର୍କତା',
    categoryLabelHi: '🐍 सांप का काटना व जहर का खतरा',
    questionEn: 'Has there been a snake bite or suspected poisoning?',
    questionOr: 'ସାପ କାମୁଡ଼ା ବା କୌଣସି ବିଷାକ୍ତ ଦ୍ରବ୍ୟ ଖାଇଛନ୍ତି କି?',
    questionHi: 'क्या सांप का काटना या संदिग्ध विषाक्तता की घटना हुई है?',
    cluesEn: 'Fang puncture marks • Rapid swelling • Chemical or toxin exposure',
    cluesOr: 'ସାପ ଦାନ୍ତ ଚିହ୍ନ • ଅଙ୍ଗ ଫୁଲିବା • ବିଷ ବା କୀଟନାଶକ ଦୁର୍ଘଟଣା',
    cluesHi: 'सांप के काटने का निशान • सूजन • जहरीला पदार्थ लेना',
    safeTextEn: 'No • No bite or poison',
    safeTextOr: 'ନାହିଁ • କୌଣସି ବିଷ ବା କାମୁଡ଼ା ନାହିଁ',
    safeTextHi: 'नहीं • ऐसा कुछ नहीं हुआ',
    badgeBg: 'bg-amber-50/80',
    badgeBorder: 'border-amber-200',
    badgeText: 'text-amber-800 bg-amber-100/90 border border-amber-300',
    renderIcon: () => (
      <svg className="w-14 h-14" viewBox="0 0 64 64" fill="none">
        {/* Coiled Viper Body */}
        <path
          d="M16 48c5-5 11-5 16 0s11 5 16 0c3-3 4-7 2-11-4-5-11-4-16-1s-11 4-14-1c-3-5 1-12 8-15 8-3 18 0 20 8"
          stroke="#D97706"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Snake Head with Fangs */}
        <path
          d="M35 16l8-5 6 5-3 7-8 2-3-9z"
          fill="#FEF3C7"
          stroke="#B45309"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Venom Droplet Falling from Fang */}
        <circle cx="48" cy="27" r="1.5" fill="#D97706" />
        {/* Two Sharp Red Fang Puncture Bite Marks */}
        <circle cx="45" cy="27" r="2.5" fill="#DC2626" />
        <circle cx="52" cy="27" r="2.5" fill="#DC2626" />
        {/* Red Reaction Halo Around Bite */}
        <circle cx="48.5" cy="27" r="7" stroke="#DC2626" strokeWidth="1.5" strokeDasharray="3 3" />
      </svg>
    ),
  },

  // 6. UNCONSCIOUS & SEIZURE (Person Unresponsive / Fainting)
  {
    id: 'UNCONSCIOUS',
    ruleId: 'RF_NEURO_02',
    ruleName: 'Altered Mental Status',
    categoryLabelEn: '⚡ Unconscious / Fainting / Seizure',
    categoryLabelOr: '⚡ ବେହୋସ୍ / ଅଚେତ ଅବସ୍ଥା ବା ବାତ',
    categoryLabelHi: '⚡ बेहोशी / दौरे पड़ना',
    questionEn: 'Has the patient fainted, had a seizure, or become unresponsive?',
    questionOr: 'ରୋଗୀ ଅଚେତ ହୋଇପଡ଼ିଛନ୍ତି କିମ୍ବା ବାତ ମାରୁଛି କି?',
    questionHi: 'क्या मरीज बेहोश हो गया है या दौरा पड़ा है?',
    cluesEn: 'Loss of consciousness • Shaking convulsions • Will not wake up',
    cluesOr: 'ବେହୋସ ହେବା • ବାତ ମାରିବା • ଡାକିଲେ ଆଖି ନଖୋଲିବା',
    cluesHi: 'बेहोशी • झटके / दौरा पड़ना • प्रतिक्रिया न देना',
    safeTextEn: 'No • Alert and awake',
    safeTextOr: 'ନାହିଁ • ସମ୍ପୂର୍ଣ୍ଣ ସଚେତନ ଅଛନ୍ତି',
    safeTextHi: 'नहीं • पूरी तरह होश में हैं',
    badgeBg: 'bg-indigo-50/80',
    badgeBorder: 'border-indigo-200',
    badgeText: 'text-indigo-800 bg-indigo-100/90 border border-indigo-300',
    renderIcon: () => (
      <svg className="w-14 h-14" viewBox="0 0 64 64" fill="none">
        {/* Collapsed Figure Head */}
        <circle cx="20" cy="24" r="6.5" stroke="#4F46E5" strokeWidth="3" />
        {/* Collapsed Figure Body Horizontal */}
        <path
          d="M12 48l11-13 11 5 16-8"
          stroke="#4F46E5"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Emergency Alert EEG Flatline Wave */}
        <path
          d="M8 52h18l4-8 5 13 4-5h17"
          stroke="#DC2626"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Seizure Convulsion Sparks */}
        <path d="M46 16l3 4-4 2 4 4M14 14l-2 3 3 1-2 3" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },

  // 7. MATERNAL DANGER (Pregnant Mother Silhouette with Fetal Care)
  {
    id: 'MATERNAL_DANGER',
    ruleId: 'RF_OB_01',
    ruleName: 'Obstetric Emergency',
    categoryLabelEn: '🤰 Pregnancy & Maternal Emergency',
    categoryLabelOr: '🤰 ଗର୍ଭାବସ୍ଥା ଜରୁରୀକାଳୀନ ପରିସ୍ଥିତି',
    categoryLabelHi: '🤰 गर्भावस्था आपातकालीन स्थिति',
    questionEn: 'If pregnant, is there severe bleeding or intense belly pain?',
    questionOr: 'ଗର୍ଭବତୀ ଥିଲେ, ପ୍ରବଳ ରକ୍ତସ୍ରାବ ବା ଅସହ୍ୟ ପେଟ କଷ୍ଟ ହେଉଛି କି?',
    questionHi: 'यदि गर्भवती हैं, तो क्या भारी रक्तस्राव या गंभीर पेट दर्द है?',
    cluesEn: 'Severe contractions • Fluid leakage • Active hemorrhage in pregnancy',
    cluesOr: 'ଗର୍ଭାବସ୍ଥାରେ ରକ୍ତସ୍ରାବ • ଅସହ୍ୟ ପେଟ ଯନ୍ତ୍ରଣା',
    cluesHi: 'गर्भावस्था में रक्तस्राव • पेट में असहनीय दर्द',
    safeTextEn: 'No • Not applicable or safe',
    safeTextOr: 'ନାହିଁ • ଏପରି କିଛି ନାହିଁ',
    safeTextHi: 'नहीं • ऐसी कोई स्थिति नहीं है',
    badgeBg: 'bg-pink-50/80',
    badgeBorder: 'border-pink-200',
    badgeText: 'text-pink-800 bg-pink-100/90 border border-pink-300',
    renderIcon: () => (
      <svg className="w-14 h-14" viewBox="0 0 64 64" fill="none">
        {/* Mother Head in Gentle Profile */}
        <circle cx="28" cy="16" r="6" stroke="#DB2777" strokeWidth="3" />
        {/* Pregnant Belly & Mother Silhouette */}
        <path
          d="M25 24c-4 5-5 16-1 26h8c5-4 9-11 9-19 0-5-4-8-8-8h-8z"
          fill="#FCE7F3"
          stroke="#DB2777"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Fetal Beating Heart in Womb */}
        <path
          d="M34 36c-2.5-2.5-5 0-5 2 0 2.5 5 5 5 5s5-2.5 5-5c0-2-2.5-4.5-5-2z"
          fill="#E11D48"
        />
        {/* Protective Cradling Hand */}
        <path d="M22 36c3 4 8 5 12 3" stroke="#BE185D" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },

  // 8. TRAUMA & BURNS (Bone Fracture & Emergency Impact)
  {
    id: 'SEVERE_BURNS',
    ruleId: 'RF_TRAUMA_01',
    ruleName: 'Major Burn or Trauma',
    categoryLabelEn: '💥 Bone Fracture & Major Trauma',
    categoryLabelOr: '💥 ଗୁରୁତର ଆଘାତ, ହାଡ଼ ଭଙ୍ଗା ବା ପୋଡ଼ିଯିବା',
    categoryLabelHi: '💥 गंभीर चोट, हड्डी टूटना या जलना',
    questionEn: 'Has there been a major burn, fall from height, or severe crash?',
    questionOr: 'ଭୀଷଣ ନିଆଁ ପୋଡ଼ା, ଉଚ୍ଚରୁ ପଡ଼ିଯିବା ବା ଗୁରୁତର ଦୁର୍ଘଟଣା ଘଟିଛି କି?',
    questionHi: 'क्या गंभीर जलना, ऊंचाई से गिरना या भारी दुर्घटना हुई है?',
    cluesEn: 'High-speed accident • Visible broken bone • Deep burns or bleeding',
    cluesOr: 'ଗୁରୁତର ଦୁର୍ଘଟଣା • ହାଡ଼ ଭାଙ୍ଗିବା • ଶରୀର ପୋଡ଼ିଯିବା',
    cluesHi: 'गंभीर दुर्घटना • जलना • गहरी चोट लगना',
    safeTextEn: 'No • No major injury',
    safeTextOr: 'ନାହିଁ • କୌଣସି ଗୁରୁତର ଆଘାତ ନାହିଁ',
    safeTextHi: 'नहीं • कोई गंभीर चोट नहीं है',
    badgeBg: 'bg-orange-50/80',
    badgeBorder: 'border-orange-200',
    badgeText: 'text-orange-800 bg-orange-100/90 border border-orange-300',
    renderIcon: () => (
      <svg className="w-14 h-14" viewBox="0 0 64 64" fill="none">
        {/* Fractured Bone Anatomy (Upper Segment) */}
        <path
          d="M18 22c-3-3-3-8 1-11s8-1 10 3l4 7-4 7-11-6z"
          fill="#FFEDD5"
          stroke="#EA580C"
          strokeWidth="3"
        />
        {/* Fractured Bone Anatomy (Lower Segment Separated) */}
        <path
          d="M46 42c3 3 3 8-1 11s-8 1-10-3l-4-7 4-7 11 6z"
          fill="#FFEDD5"
          stroke="#EA580C"
          strokeWidth="3"
        />
        {/* Red Jagged Fracture Break Line */}
        <path d="M29 30l5-4-3 8 7-4-3 7" stroke="#DC2626" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        {/* Collision Impact Sparks */}
        <path d="M42 16l3-4M50 22l4-1M36 10l-1-4" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
];

export const UniversalSafety: React.FC<UniversalSafetyProps> = ({
  language,
  onRedFlagTriggered,
  onClear,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const currentQ = SAFETY_QUESTIONS[currentIdx];
  const total = SAFETY_QUESTIONS.length;

  const questionText =
    language === 'or' ? currentQ.questionOr : language === 'hi' ? currentQ.questionHi : currentQ.questionEn;
  const cluesText =
    language === 'or' ? currentQ.cluesOr : language === 'hi' ? currentQ.cluesHi : currentQ.cluesEn;
  const safeText =
    language === 'or' ? currentQ.safeTextOr : language === 'hi' ? currentQ.safeTextHi : currentQ.safeTextEn;
  const categoryLabel =
    language === 'or' ? currentQ.categoryLabelOr : language === 'hi' ? currentQ.categoryLabelHi : currentQ.categoryLabelEn;

  const handleYesDanger = () => {
    onRedFlagTriggered(currentQ.ruleId, currentQ.ruleName);
  };

  const handleNoSafe = () => {
    if (currentIdx < total - 1) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      onClear();
    }
  };

  return (
    <div className="flex flex-col justify-between flex-1 py-1 space-y-4">
      {/* Top Header & Progress */}
      <div className="space-y-3">
        {/* Stepper Label */}
        <div className="flex items-center justify-between text-[11px] font-bold text-[#64748B]">
          <span className="uppercase tracking-wider">
            {language === 'or'
              ? `ଜରୁରୀକାଳୀନ ଯାଞ୍ଚ • ${currentIdx + 1} / ${total}`
              : language === 'hi'
              ? `आपातकालीन जांच • ${currentIdx + 1} / ${total}`
              : `SAFETY CHECK • ${currentIdx + 1} OF ${total}`}
          </span>
          <span className="text-[#2878C7] font-extrabold">
            {Math.round(((currentIdx + 1) / total) * 100)}%
          </span>
        </div>

        {/* 8-Segment Stepper */}
        <div className="grid grid-cols-8 gap-1.5">
          {SAFETY_QUESTIONS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i <= currentIdx ? 'bg-[#2878C7] shadow-xs' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        {/* Question Title */}
        <h1 className="text-[20px] sm:text-[22px] font-black text-[#172B45] tracking-tight leading-snug pt-1">
          {questionText}
        </h1>

        {/* Medically Accurate Illustrated Scenario Card */}
        <div
          className={`rounded-3xl p-5 ${currentQ.badgeBg} border ${currentQ.badgeBorder} flex flex-col items-center justify-center text-center gap-3 shadow-xs relative overflow-hidden transition-all`}
        >
          {/* Animated Center Emblem with Exact Anatomical Icon */}
          <div className="w-22 h-22 rounded-full bg-white flex items-center justify-center shadow-md border border-slate-200/80 ring-4 ring-black/5">
            {currentQ.renderIcon()}
          </div>

          {/* Unmistakable Clinical Category Pill */}
          <div className={`px-3 py-1 rounded-full text-[11px] font-black tracking-tight ${currentQ.badgeText} shadow-2xs`}>
            {categoryLabel}
          </div>

          {/* Clinical Clue Tags */}
          <div className="space-y-0.5 z-10 pt-1">
            <span className="text-[10px] uppercase font-bold text-[#64748B] tracking-wider block">
              Watch for Symptoms
            </span>
            <p className="text-xs font-bold text-[#172B45] leading-relaxed max-w-[280px]">
              {cluesText}
            </p>
          </div>
        </div>

        {/* Spoken Prompt Audio Banner */}
        <SpokenPromptBanner
          promptText={language === 'or' ? 'ପ୍ରଶ୍ନଟି ପୁଣି ଶୁଣନ୍ତୁ' : language === 'hi' ? 'प्रश्न फिर से सुनें' : 'Hear the question again'}
          speechText={questionText}
          language={language}
        />
      </div>

      {/* Action Buttons */}
      <div className="space-y-2.5 pt-2">
        {/* Red Immediate Emergency Button */}
        <button
          type="button"
          onClick={handleYesDanger}
          className="w-full py-3.5 px-5 rounded-2xl bg-[#DC2626] hover:bg-[#b91c1c] active:scale-[0.98] text-white font-bold text-sm sm:text-base shadow-lg shadow-red-600/30 flex items-center justify-center gap-2.5 transition-all cursor-pointer border border-red-500"
        >
          <span className="text-lg">✋</span>
          <span>
            {language === 'or'
              ? 'ହଁ • ମୋତେ ତୁରନ୍ତ ସାହାଯ୍ୟ ଦରକାର'
              : language === 'hi'
              ? 'हाँ • मुझे तुरंत मदद चाहिए'
              : 'Yes • I need help now'}
          </span>
        </button>

        {/* White Reassuring Safe Button */}
        <button
          type="button"
          onClick={handleNoSafe}
          className="w-full py-3.5 px-5 rounded-2xl bg-white hover:bg-slate-50 active:scale-[0.98] border-2 border-[#E4EAF2] hover:border-[#2878C7] text-[#172B45] font-bold text-sm sm:text-base shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Check size={18} strokeWidth={3} className="text-[#299764]" />
          <span>{safeText}</span>
        </button>
      </div>
    </div>
  );
};

export default UniversalSafety;
