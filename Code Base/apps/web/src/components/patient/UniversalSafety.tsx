import React, { useState } from 'react';
import { Language } from '../../types';
import { Wind, Heart, Zap, Flame, Baby, Skull, ShieldAlert, Check, AlertTriangle } from 'lucide-react';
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
  questionEn: string;
  questionOr: string;
  questionHi: string;
  cluesEn: string;
  cluesOr: string;
  cluesHi: string;
  safeTextEn: string;
  safeTextOr: string;
  safeTextHi: string;
  iconBg: string;
  iconColor: string;
  icon: React.ReactNode;
}

const SAFETY_QUESTIONS: SafetyQuestion[] = [
  {
    id: 'BREATHING',
    ruleId: 'RF_RESP_01',
    ruleName: 'Acute Respiratory Distress',
    questionEn: 'Are you having trouble breathing right now?',
    questionOr: 'ଆପଣଙ୍କର ଏବେ ନିଶ୍ୱାସ ନେବାରେ ଭୀଷଣ କଷ୍ଟ ହେଉଛି କି?',
    questionHi: 'क्या आपको अभी सांस लेने में गंभीर तकलीफ हो रही है?',
    cluesEn: 'Gasping for air • Severe shortness of breath • Wheezing',
    cluesOr: 'ନିଶ୍ୱାସ ନେବାରେ କଷ୍ଟ • ଛାତି ଘଡ଼ଘଡ଼ି • ନୀଳ ପଡ଼ିଯିବା',
    cluesHi: 'सांस फूलना • घरघराहट • होंठ नीले पड़ना',
    safeTextEn: 'No • Breathing is normal',
    safeTextOr: 'ନାହିଁ • ନିଶ୍ୱାସ ସ୍ୱାଭାବିକ ଅଛି',
    safeTextHi: 'नहीं • सांस सामान्य है',
    iconBg: 'bg-cyan-100',
    iconColor: 'text-[#06B6D4]',
    icon: <Wind size={36} strokeWidth={2.4} />,
  },
  {
    id: 'CHEST_PRESSURE',
    ruleId: 'RF_ACS_01',
    ruleName: 'Acute Coronary Syndrome',
    questionEn: 'Are you feeling heavy chest pressure or crushing pain?',
    questionOr: 'ଛାତିରେ ଭୀଷଣ ଚାପ ବା ପ୍ରବଳ ଯନ୍ତ୍ରଣା ହେଉଛି କି?',
    questionHi: 'क्या सीने में भारी दबाव या तीव्र दर्द महसूस हो रहा है?',
    cluesEn: 'Crushing chest tightness • Pain radiating to jaw or left arm',
    cluesOr: 'ଛାତି ଭାରୀ ଲାଗିବା • ବାମ ହାତ ବା କାନ୍ଧକୁ ଯନ୍ତ୍ରଣା ବ୍ୟାପିବା',
    cluesHi: 'सीने में जकड़न • बाएं हाथ या जबड़े में दर्द फैलना',
    safeTextEn: 'No • No chest pain',
    safeTextOr: 'ନାହିଁ • ଛାତିରେ କୌଣସି ଯନ୍ତ୍ରଣା ନାହିଁ',
    safeTextHi: 'नहीं • सीने में दर्द नहीं है',
    iconBg: 'bg-rose-100',
    iconColor: 'text-[#E11D48]',
    icon: <Heart size={36} strokeWidth={2.4} className="fill-[#E11D48]" />,
  },
  {
    id: 'STROKE_SIGNS',
    ruleId: 'RF_STROKE_01',
    ruleName: 'Acute Neurological Deficit',
    questionEn: 'Is there sudden face drooping, slurred speech, or arm weakness?',
    questionOr: 'ହଠାତ୍ ମୁହଁ ବଙ୍କା ହେବା, କଥା ଅସ୍ପଷ୍ଟ ହେବା ବା ହାତ ଦୁର୍ବଳ ଲାଗୁଛି କି?',
    questionHi: 'क्या अचानक चेहरा झुकना, आवाज लड़खड़ाना या हाथ में कमजोरी है?',
    cluesEn: 'Facial asymmetry • Slurred words • One-sided weakness (F.A.S.T.)',
    cluesOr: 'ମୁହଁ ବଙ୍କା • କଥା ଅସ୍ପଷ୍ଟ • ଗୋଟିଏ ପାଖ ଦୁର୍ବଳ',
    cluesHi: 'चेहरा टेढ़ा होना • बोली अस्पष्ट • एक तरफ कमजोरी',
    safeTextEn: 'No • No signs of stroke',
    safeTextOr: 'ନାହିଁ • କୌଣସି ଦୁର୍ବଳତା ନାହିଁ',
    safeTextHi: 'नहीं • ऐसी कोई समस्या नहीं है',
    iconBg: 'bg-purple-100',
    iconColor: 'text-[#8B5CF6]',
    icon: <Zap size={36} strokeWidth={2.4} />,
  },
  {
    id: 'SEVERE_BLEEDING',
    ruleId: 'RF_HEM_01',
    ruleName: 'Active Hemorrhage',
    questionEn: 'Is there continuous heavy bleeding or vomiting blood?',
    questionOr: 'ଲଗାତାର ପ୍ରବଳ ରକ୍ତସ୍ରାବ ବା ରକ୍ତ ବାନ୍ତି ହେଉଛି କି?',
    questionHi: 'क्या लगातार भारी रक्तस्राव या खून की उल्टी हो रही है?',
    cluesEn: 'Uncontrolled bleeding • Blood in vomit or coughing blood',
    cluesOr: 'ରକ୍ତସ୍ରାବ ବନ୍ଦ ନହେବା • ରକ୍ତ ବାନ୍ତି',
    cluesHi: 'अनियंत्रित खून बहना • खून की उल्टी',
    safeTextEn: 'No • No active bleeding',
    safeTextOr: 'ନାହିଁ • କୌଣସି ରକ୍ତସ୍ରାବ ନାହିଁ',
    safeTextHi: 'नहीं • कोई रक्तस्राव नहीं है',
    iconBg: 'bg-red-100',
    iconColor: 'text-[#DC2626]',
    icon: <Flame size={36} strokeWidth={2.4} />,
  },
  {
    id: 'SNAKE_BITE',
    ruleId: 'RF_TOX_01',
    ruleName: 'Suspected Envenomation',
    questionEn: 'Has there been a snake bite or suspected poisoning?',
    questionOr: 'ସାପ କାମୁଡ଼ା ବା କୌଣସି ବିଷାକ୍ତ ଦ୍ରବ୍ୟ ଖାଇଛନ୍ତି କି?',
    questionHi: 'क्या सांप का काटना या संदिग्ध विषाक्तता की घटना हुई है?',
    cluesEn: 'Fang puncture marks • Swelling • Chemical or toxic ingestion',
    cluesOr: 'ସାପ ଦାନ୍ତ ଚିହ୍ନ • ଅଙ୍ଗ ଫୁଲିବା • ବିଷ କିମ୍ବା ଔଷଧ ଦୁର୍ଘଟଣା',
    cluesHi: 'सांप के काटने का निशान • सूजन • जहरीला पदार्थ लेना',
    safeTextEn: 'No • No bite or poison',
    safeTextOr: 'ନାହିଁ • କୌଣସି ବିଷ ବା କାମୁଡ଼ା ନାହିଁ',
    safeTextHi: 'नहीं • ऐसा कुछ नहीं हुआ',
    iconBg: 'bg-amber-100',
    iconColor: 'text-[#D97706]',
    icon: <Skull size={36} strokeWidth={2.4} />,
  },
  {
    id: 'UNCONSCIOUS',
    ruleId: 'RF_NEURO_02',
    ruleName: 'Altered Mental Status',
    questionEn: 'Has the patient fainted, had a seizure, or become unresponsive?',
    questionOr: 'ରୋଗୀ ଅଚେତ ହୋଇପଡ଼ିଛନ୍ତି କିମ୍ବା ବାତ ମାରୁଛି କି?',
    questionHi: 'क्या मरीज बेहोश हो गया है या दौरा पड़ा है?',
    cluesEn: 'Loss of consciousness • Convulsions • Unable to wake up',
    cluesOr: 'ବେହୋସ ହେବା • ବାତ ମାରିବା • ଡାକିଲେ ନଶୁଣିବା',
    cluesHi: 'बेहोशी • झटके / दौरा पड़ना • प्रतिक्रिया न देना',
    safeTextEn: 'No • Alert and awake',
    safeTextOr: 'ନାହିଁ • ସମ୍ପୂର୍ଣ୍ଣ ସଚେତନ ଅଛନ୍ତି',
    safeTextHi: 'नहीं • पूरी तरह होश में हैं',
    iconBg: 'bg-indigo-100',
    iconColor: 'text-[#4F46E5]',
    icon: <ShieldAlert size={36} strokeWidth={2.4} />,
  },
  {
    id: 'MATERNAL_DANGER',
    ruleId: 'RF_OB_01',
    ruleName: 'Obstetric Emergency',
    questionEn: 'If pregnant, is there severe bleeding or intense belly pain?',
    questionOr: 'ଗର୍ଭବତୀ ଥିଲେ, ପ୍ରବଳ ରକ୍ତସ୍ରାବ ବା ଅସହ୍ୟ ପେଟ କଷ୍ଟ ହେଉଛି କି?',
    questionHi: 'यदि गर्भवती हैं, तो क्या भारी रक्तस्राव या गंभीर पेट दर्द है?',
    cluesEn: 'Severe abdominal cramping • Bleeding in pregnancy',
    cluesOr: 'ଗର୍ଭାବସ୍ଥାରେ ରକ୍ତସ୍ରାବ • ଅସହ୍ୟ ପେଟ ଯନ୍ତ୍ରଣା',
    cluesHi: 'गर्भावस्था में रक्तस्राव • पेट में असहनीय दर्द',
    safeTextEn: 'No • Not applicable or safe',
    safeTextOr: 'ନାହିଁ • ଏପରି କିଛି ନାହିଁ',
    safeTextHi: 'नहीं • ऐसी कोई स्थिति नहीं है',
    iconBg: 'bg-pink-100',
    iconColor: 'text-[#DB2777]',
    icon: <Baby size={36} strokeWidth={2.4} />,
  },
  {
    id: 'SEVERE_BURNS',
    ruleId: 'RF_TRAUMA_01',
    ruleName: 'Major Burn or Trauma',
    questionEn: 'Has there been a major burn, fall from height, or severe crash?',
    questionOr: 'ଭୀଷଣ ନିଆଁ ପୋଡ଼ା, ଉଚ୍ଚରୁ ପଡ଼ିଯିବା ବା ଗୁରୁତର ଦୁର୍ଘଟଣା ଘଟିଛି କି?',
    questionHi: 'क्या गंभीर जलना, ऊंचाई से गिरना या भारी दुर्घटना हुई है?',
    cluesEn: 'High impact accident • Deep burns • Suspected fracture',
    cluesOr: 'ଗୁରୁତର ସଡ଼କ ଦୁର୍ଘଟଣା • ଶରୀର ପୋଡ଼ିଯିବା • ହାଡ଼ ଭାଙ୍ଗିବା',
    cluesHi: 'गंभीर दुर्घटना • जलना • गहरी चोट लगना',
    safeTextEn: 'No • No major injury',
    safeTextOr: 'ନାହିଁ • କୌଣସି ଗୁରୁତର ଆଘାତ ନାହିଁ',
    safeTextHi: 'नहीं • कोई गंभीर चोट नहीं है',
    iconBg: 'bg-orange-100',
    iconColor: 'text-[#EA580C]',
    icon: <ShieldAlert size={36} strokeWidth={2.4} />,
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
      {/* Top Header & Question Stepper */}
      <div className="space-y-3">
        {/* Eyebrow & Stepper Indicator */}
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

        {/* 8-Segment Stepper with Smooth Glow */}
        <div className="grid grid-cols-8 gap-1.5">
          {SAFETY_QUESTIONS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i <= currentIdx
                  ? 'bg-[#2878C7] shadow-xs'
                  : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        {/* Question Title */}
        <h1 className="text-[21px] sm:text-[23px] font-black text-[#172B45] tracking-tight leading-snug pt-1">
          {questionText}
        </h1>

        {/* Creative Clinical Scenario Card */}
        <div className="rounded-3xl p-5 bg-gradient-to-b from-[#F0F7FF] to-[#F8FAFC] border border-[#BFDBFE]/70 flex flex-col items-center justify-center text-center gap-3 shadow-xs relative overflow-hidden">
          {/* Ambient Glow */}
          <div className="absolute w-36 h-36 rounded-full bg-blue-400/10 blur-xl pointer-events-none" />

          {/* Hero Emblem Icon */}
          <div
            className={`w-20 h-20 rounded-full ${currentQ.iconBg} ${currentQ.iconColor} flex items-center justify-center shadow-sm border-2 border-white ring-4 ring-blue-500/10 animate-pulse`}
          >
            {currentQ.icon}
          </div>

          {/* Clinical Clue Tags */}
          <div className="space-y-1 z-10">
            <span className="text-[10px] uppercase font-bold text-[#2878C7] tracking-wider block">
              Watch for Symptoms
            </span>
            <p className="text-xs font-semibold text-[#172B45] leading-relaxed max-w-[280px]">
              {cluesText}
            </p>
          </div>
        </div>

        {/* Modern Spoken Prompt Audio Banner */}
        <SpokenPromptBanner
          promptText={language === 'or' ? 'ପ୍ରଶ୍ନଟି ପୁଣି ଶୁଣନ୍ତୁ' : language === 'hi' ? 'प्रश्न फिर से सुनें' : 'Hear the question again'}
          speechText={questionText}
          language={language}
        />
      </div>

      {/* Primary Action Buttons: High-Contrast & Responsive */}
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
