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
  cardBg: string;
  cardBorder: string;
  badgePillStyle: string;
  renderEmblem: () => React.ReactNode;
}

const SAFETY_QUESTIONS: SafetyQuestion[] = [
  // 1. BREATHING DISTRESS (Human Anatomical Lungs)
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
    cardBg: 'from-cyan-50/90 to-blue-50/50',
    cardBorder: 'border-cyan-200/90',
    badgePillStyle: 'text-cyan-900 bg-cyan-100/90 border border-cyan-300',
    renderEmblem: () => (
      <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none">
        {/* Larynx & Trachea Windpipe */}
        <rect x="29" y="8" width="6" height="15" rx="3" fill="#0284C7" />
        <path d="M28 12h8M28 16h8M28 20h8" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
        
        {/* Left Lung Lobe (Smooth anatomical silhouette) */}
        <path
          d="M29 23 C22 23, 14 26, 12 34 C10 42, 13 50, 19 53 C25 56, 28 50, 29 44 C29 36, 29 28, 29 23 Z"
          fill="#BAE6FD"
          stroke="#0284C7"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Right Lung Lobe */}
        <path
          d="M35 23 C42 23, 50 26, 52 34 C54 42, 51 50, 45 53 C39 56, 36 50, 35 44 C35 36, 35 28, 35 23 Z"
          fill="#BAE6FD"
          stroke="#0284C7"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        
        {/* Bronchial Tree Internal Branches */}
        <path d="M29 24 L21 32 M21 32 L16 38 M21 32 L24 40" stroke="#0369A1" strokeWidth="2" strokeLinecap="round" />
        <path d="M35 24 L43 32 M43 32 L48 38 M43 32 L40 40" stroke="#0369A1" strokeWidth="2" strokeLinecap="round" />

        {/* Airflow / Inhalation Breeze Highlights */}
        <path d="M32 4 L32 7" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M26 6 C28 5, 30 5, 32 6" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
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
    cardBg: 'from-rose-50/90 to-red-50/50',
    cardBorder: 'border-rose-200/90',
    badgePillStyle: 'text-rose-900 bg-rose-100/90 border border-rose-300',
    renderEmblem: () => (
      <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none">
        {/* Aorta and Pulmonary Artery at top */}
        <path d="M26 14 V7 C26 5, 30 5, 30 7 V12" stroke="#BE123C" strokeWidth="3" strokeLinecap="round" fill="#FDA4AF" />
        <path d="M34 14 V5 C34 3, 38 3, 38 5 V13" stroke="#BE123C" strokeWidth="3" strokeLinecap="round" fill="#FDA4AF" />

        {/* Full Anatomical Heart Body */}
        <path
          d="M32 20 C25 11, 11 14, 11 27 C11 38, 22 47, 32 57 C42 47, 53 38, 53 27 C53 14, 39 11, 32 20 Z"
          fill="#FFE4E6"
          stroke="#E11D48"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Inward Crushing Pressure Brackets (Squeezing sensation) */}
        <path d="M7 28 L12 28 M10 24 L13 28 L10 32" stroke="#BE123C" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M57 28 L52 28 M54 24 L51 28 L54 32" stroke="#BE123C" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Sharp Cardiac ECG Monitor Wave Spanning Across Heart */}
        <path
          d="M5 38 H16 L20 28 L24 48 L29 32 L33 42 L37 38 H59"
          stroke="#9F1239"
          strokeWidth="3.2"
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
    cardBg: 'from-purple-50/90 to-indigo-50/50',
    cardBorder: 'border-purple-200/90',
    badgePillStyle: 'text-purple-900 bg-purple-100/90 border border-purple-300',
    renderEmblem: () => (
      <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none">
        {/* Head Profile Silhouette with Neck */}
        <path
          d="M20 54 V46 C16 43, 13 37, 13 30 C13 18, 22 10, 34 10 C46 10, 54 18, 54 30 C54 38, 49 44, 44 47 V54"
          fill="#F5F3FF"
          stroke="#7C3AED"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Brain Hemispheres with Neural Cortex network */}
        <path
          d="M25 24 C25 18, 30 15, 34 15 C38 15, 42 18, 42 24 C42 29, 39 31, 34 31 C29 31, 25 29, 25 24 Z"
          fill="#DDD6FE"
          stroke="#6D28D9"
          strokeWidth="2"
        />
        <path d="M34 15 V31 M26 23 H42" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" />

        {/* Facial Asymmetry: Normal Eye vs Drooping Eye */}
        <circle cx="28" cy="33" r="2" fill="#7C3AED" />
        <circle cx="40" cy="37" r="2.5" fill="#DC2626" />

        {/* Facial Asymmetry: Slanted Mouth Droop (Classic Stroke Deficit) */}
        <path d="M28 44 C32 44, 38 41, 42 38" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />

        {/* Alert Lightning Pulse on Affected Hemisphere */}
        <path d="M44 14 L40 20 H45 L41 27" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    ),
  },

  // 4. SEVERE BLEEDING (Arterial Droplets & Medical Cross)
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
    cardBg: 'from-red-50/90 to-rose-50/50',
    cardBorder: 'border-red-200/90',
    badgePillStyle: 'text-red-900 bg-red-100/90 border border-red-300',
    renderEmblem: () => (
      <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none">
        {/* Large Main Blood Droplet with High Gloss */}
        <path
          d="M32 8 C32 8, 15 26, 15 41 C15 50, 23 57, 32 57 C41 57, 49 50, 49 41 C49 26, 32 8, 32 8 Z"
          fill="#FEE2E2"
          stroke="#DC2626"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />

        {/* Hospital Emergency Cross Inside the Droplet */}
        <rect x="29" y="28" width="6" height="20" rx="2" fill="#DC2626" />
        <rect x="22" y="35" width="20" height="6" rx="2" fill="#DC2626" />

        {/* Secondary Dynamic Blood Droplet */}
        <path
          d="M48 24 C48 24, 43 31, 43 35 C43 38, 45 40, 48 40 C51 40, 53 38, 53 35 C53 31, 48 24, 48 24 Z"
          fill="#DC2626"
        />

        {/* White Specular Highlight on Main Droplet */}
        <path d="M22 36 C22 30, 26 24, 29 21" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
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
    cardBg: 'from-amber-50/90 to-yellow-50/50',
    cardBorder: 'border-amber-200/90',
    badgePillStyle: 'text-amber-900 bg-amber-100/90 border border-amber-300',
    renderEmblem: () => (
      <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none">
        {/* Coiled Serpent Body */}
        <path
          d="M14 48 C18 43, 24 43, 28 47 C32 51, 38 51, 42 47 C46 43, 49 38, 46 32 C43 27, 36 29, 31 31 C25 33, 20 28, 22 22 C24 16, 32 14, 38 17 C42 19, 45 22, 45 26"
          stroke="#D97706"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Snake Head with Hood */}
        <path
          d="M34 16 L43 11 C46 9, 50 11, 51 14 L50 20 C49 23, 45 24, 42 22 L34 16 Z"
          fill="#FEF3C7"
          stroke="#B45309"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="44" cy="14" r="1.5" fill="#78350F" />

        {/* Two Sharp Fang Puncture Bite Wounds (Classic Snakebite Marker) */}
        <g transform="translate(0, 4)">
          <circle cx="45" cy="38" r="3" fill="#DC2626" />
          <circle cx="53" cy="38" r="3" fill="#DC2626" />
          {/* Swelling / Erythema Ring Around Punctures */}
          <ellipse cx="49" cy="38" rx="10" ry="6" stroke="#DC2626" strokeWidth="1.5" strokeDasharray="3 3" />
          {/* Venom Droplet */}
          <path d="M49 29 C49 29, 47 32, 47 33.5 C47 34.5, 48 35.5, 49 35.5 C50 35.5, 51 34.5, 51 33.5 C51 32, 49 29, 49 29 Z" fill="#D97706" />
        </g>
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
    cardBg: 'from-indigo-50/90 to-blue-50/50',
    cardBorder: 'border-indigo-200/90',
    badgePillStyle: 'text-indigo-900 bg-indigo-100/90 border border-indigo-300',
    renderEmblem: () => (
      <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none">
        {/* Collapsed Unresponsive Person Figure */}
        <circle cx="18" cy="22" r="6" stroke="#4F46E5" strokeWidth="3" fill="#EEF2FF" />
        {/* Lying down torso and limbs */}
        <path
          d="M12 44 L22 34 L32 38 L48 30"
          stroke="#4F46E5"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Critical Emergency Flatline ECG Telemetry */}
        <path
          d="M6 50 H20 L24 42 L27 56 L31 50 H58"
          stroke="#DC2626"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Alert / Seizure Aura Waves around head */}
        <path d="M12 14 C15 11, 21 11, 24 14" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M9 10 C14 6, 22 6, 27 10" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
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
    cardBg: 'from-pink-50/90 to-rose-50/50',
    cardBorder: 'border-pink-200/90',
    badgePillStyle: 'text-pink-900 bg-pink-100/90 border border-pink-300',
    renderEmblem: () => (
      <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none">
        {/* Mother Head Profile */}
        <circle cx="28" cy="14" r="5.5" stroke="#DB2777" strokeWidth="2.8" fill="#FDF2F8" />

        {/* Silhouette of Mother with Curved Pregnancy Belly */}
        <path
          d="M26 21 C21 26, 20 36, 23 48 H32 C38 43, 42 36, 42 28 C42 23, 38 21, 33 21 H26 Z"
          fill="#FCE7F3"
          stroke="#DB2777"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Fetal Beating Heart in Womb */}
        <path
          d="M33 34 C31 31.5, 27 33, 27 35.5 C27 38.5, 33 42, 33 42 C33 42, 39 38.5, 39 35.5 C39 33, 35 31.5, 33 34 Z"
          fill="#E11D48"
        />

        {/* Protective Hand Cradling the Belly */}
        <path d="M21 34 C24 38, 29 40, 34 38" stroke="#BE185D" strokeWidth="2.5" strokeLinecap="round" />

        {/* Emergency Warning Pulse around the womb */}
        <path d="M45 28 C48 31, 48 37, 45 40" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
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
    cardBg: 'from-orange-50/90 to-amber-50/50',
    cardBorder: 'border-orange-200/90',
    badgePillStyle: 'text-orange-900 bg-orange-100/90 border border-orange-300',
    renderEmblem: () => (
      <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none">
        {/* Upper Fractured Bone Segment */}
        <path
          d="M17 20 C14 17, 14 11, 19 8 C23 5, 28 6, 30 10 L34 18 L26 25 L17 20 Z"
          fill="#FFEDD5"
          stroke="#EA580C"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <circle cx="17" cy="11" r="2.5" fill="#C2410C" />

        {/* Lower Fractured Bone Segment (Broken & Displaced) */}
        <path
          d="M47 44 C50 47, 50 53, 45 56 C41 59, 36 58, 34 54 L30 46 L38 39 L47 44 Z"
          fill="#FFEDD5"
          stroke="#EA580C"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <circle cx="47" cy="53" r="2.5" fill="#C2410C" />

        {/* Sharp Red Fracture Break Gap with Impact Shockwaves */}
        <path d="M26 25 L34 29 L28 36 L38 39" stroke="#DC2626" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />

        {/* Trauma Flame / Impact Sparks */}
        <path d="M42 18 L46 14 M48 24 L53 23 M36 10 L38 7" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M16 38 L12 42 M20 44 L16 48" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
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
          className={`rounded-3xl p-5 bg-gradient-to-b ${currentQ.cardBg} border ${currentQ.cardBorder} flex flex-col items-center justify-center text-center gap-3.5 shadow-sm relative overflow-hidden transition-all`}
        >
          {/* Animated Center Emblem with Exact Anatomical Icon */}
          <div className="w-24 h-24 rounded-2xl bg-white flex items-center justify-center shadow-md border border-slate-200/80 ring-4 ring-black/5">
            {currentQ.renderEmblem()}
          </div>

          {/* Unmistakable Clinical Category Pill */}
          <div className={`px-3 py-1 rounded-full text-[11px] font-black tracking-tight ${currentQ.badgePillStyle} shadow-2xs`}>
            {categoryLabel}
          </div>

          {/* Clinical Clue Tags */}
          <div className="space-y-0.5 z-10">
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
