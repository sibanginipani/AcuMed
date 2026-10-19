import React, { useState } from 'react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { Wind, Heart, Zap, Flame, Baby, Skull, ShieldAlert, Check, ArrowRight } from 'lucide-react';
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
    icon: <Wind size={36} strokeWidth={2.2} />,
  },
  {
    id: 'CHEST_PRESSURE',
    ruleId: 'RF_ACS_01',
    ruleName: 'Acute Coronary Syndrome',
    questionEn: 'Are you feeling heavy chest pressure or crushing pain?',
    questionOr: 'ଛାତିରେ ଭୀଷଣ ଚାପ ବା ପ୍ରବଳ ଯନ୍ତ୍ରଣା ହେଉଛି କି?',
    questionHi: 'क्या सीने में भारी दबाव या तीव्र दर्द महसूस हो रहा है?',
    icon: <Heart size={36} strokeWidth={2.2} />,
  },
  {
    id: 'STROKE_SIGNS',
    ruleId: 'RF_STROKE_01',
    ruleName: 'Acute Neurological Deficit',
    questionEn: 'Is there sudden face drooping, slurred speech, or arm weakness?',
    questionOr: 'ହଠାତ୍ ମୁହଁ ବଙ୍କା ହେବା, କଥା ଅସ୍ପଷ୍ଟ ହେବା ବା ହାତ ଦୁର୍ବଳ ଲାଗୁଛି କି?',
    questionHi: 'क्या अचानक चेहरा झुकना, आवाज लड़खड़ाना या हाथ में कमजोरी है?',
    icon: <Zap size={36} strokeWidth={2.2} />,
  },
  {
    id: 'SEVERE_BLEEDING',
    ruleId: 'RF_HEM_01',
    ruleName: 'Active Hemorrhage',
    questionEn: 'Is there continuous heavy bleeding or vomiting blood?',
    questionOr: 'ଲଗାତାର ପ୍ରବଳ ରକ୍ତସ୍ରାବ ବା ରକ୍ତ ବାନ୍ତି ହେଉଛି କି?',
    questionHi: 'क्या लगातार भारी रक्तस्राव या खून की उल्टी हो रही है?',
    icon: <Flame size={36} strokeWidth={2.2} />,
  },
  {
    id: 'SNAKE_BITE',
    ruleId: 'RF_TOX_01',
    ruleName: 'Suspected Envenomation',
    questionEn: 'Has there been a snake bite or suspected poisoning?',
    questionOr: 'ସାପ କାମୁଡ଼ା ବା କୌଣସି ବିଷାକ୍ତ ଦ୍ରବ୍ୟ ଖାଇଛନ୍ତି କି?',
    questionHi: 'क्या सांप का काटना या संदिग्ध विषाक्तता की घटना हुई है?',
    icon: <Skull size={36} strokeWidth={2.2} />,
  },
  {
    id: 'UNCONSCIOUS',
    ruleId: 'RF_NEURO_02',
    ruleName: 'Altered Mental Status',
    questionEn: 'Has the patient fainted, had a seizure, or become unresponsive?',
    questionOr: 'ରୋଗୀ ଅଚେତ ହୋଇପଡ଼ିଛନ୍ତି କିମ୍ବା ବାତ ମାରୁଛି କି?',
    questionHi: 'क्या मरीज बेहोश हो गया है या दौरा पड़ा है?',
    icon: <ShieldAlert size={36} strokeWidth={2.2} />,
  },
  {
    id: 'MATERNAL_DANGER',
    ruleId: 'RF_OB_01',
    ruleName: 'Obstetric Emergency',
    questionEn: 'If pregnant, is there severe bleeding or intense belly pain?',
    questionOr: 'ଗର୍ଭବତୀ ଥିଲେ, ପ୍ରବଳ ରକ୍ତସ୍ରାବ ବା ଅସହ୍ୟ ପେଟ କଷ୍ଟ ହେଉଛି କି?',
    questionHi: 'यदि गर्भवती हैं, तो क्या भारी रक्तस्राव या गंभीर पेट दर्द है?',
    icon: <Baby size={36} strokeWidth={2.2} />,
  },
  {
    id: 'SEVERE_BURNS',
    ruleId: 'RF_TRAUMA_01',
    ruleName: 'Major Burn or Trauma',
    questionEn: 'Has there been a major burn, fall from height, or severe crash?',
    questionOr: 'ଭୀଷଣ ନିଆଁ ପୋଡ଼ା, ଉଚ୍ଚରୁ ପଡ଼ିଯିବା ବା ଗୁରୁତର ଦୁର୍ଘଟଣା ଘଟିଛି କି?',
    questionHi: 'क्या गंभीर जलना, ऊंचाई से गिरना या भारी दुर्घटना हुई है?',
    icon: <ShieldAlert size={36} strokeWidth={2.2} />,
  },
];

/**
 * Screen 5: Universal Safety Screening
 * Exact 1:1 implementation of Figma 'Universal safety screening.svg'
 * 8-step segmented progress bar, breathing cue emblem, red STAT CTA & white Safe CTA.
 */
export const UniversalSafety: React.FC<UniversalSafetyProps> = ({
  language,
  onRedFlagTriggered,
  onClear,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const currentQ = SAFETY_QUESTIONS[currentIdx];
  const total = SAFETY_QUESTIONS.length;

  const questionText = language === 'or' ? currentQ.questionOr : language === 'hi' ? currentQ.questionHi : currentQ.questionEn;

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
    <div className="flex flex-col justify-between flex-1 py-1">
      
      <div>
        {/* Eyebrow & Step Count */}
        <div className="mb-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#657671] block mb-1">
            {language === 'or' ? `ସୁରକ୍ଷା ଯାଞ୍ଚ • ${currentIdx + 1} / ${total}` : language === 'hi' ? `सुरक्षा जांच • ${currentIdx + 1} / ${total}` : `SAFETY CHECK • ${currentIdx + 1} OF ${total}`}
          </span>
          <h1 className="text-2xl sm:text-3xl font-heading font-black text-[#203B38] tracking-tight leading-snug">
            {questionText}
          </h1>
        </div>

        {/* 8-Segment Progress Bar (Exact Figma pill dashes) */}
        <div className="grid grid-cols-8 gap-1.5 my-3">
          {SAFETY_QUESTIONS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i <= currentIdx ? 'bg-[#28665C]' : 'bg-[#DCE5DE]'
              }`}
            />
          ))}
        </div>

        {/* Hero Visual Icon Emblem (Soft mint circle) */}
        <div className="flex justify-center my-6">
          <div className="h-28 w-28 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] flex items-center justify-center text-[#28665C] shadow-sm animate-pulse">
            {currentQ.icon}
          </div>
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          promptText={language === 'or' ? 'ପ୍ରଶ୍ନଟି ପୁଣି ଶୁଣନ୍ତୁ' : language === 'hi' ? 'प्रश्न फिर से सुनें' : 'Hear the question again'}
          speechText={questionText}
          language={language}
        />
      </div>

      {/* Primary Action Buttons (Exact Figma Screen 5: Red Yes CTA & White No CTA) */}
      <div className="space-y-2.5 pt-3">
        {/* Red Immediate Emergency Button */}
        <button
          type="button"
          onClick={handleYesDanger}
          className="w-full py-4 px-6 rounded-2xl bg-[#DC2626] hover:bg-[#b91c1c] active:scale-[0.99] text-white font-heading font-bold text-base shadow-lg shadow-red-600/25 flex items-center justify-center gap-2.5 transition-all"
        >
          <span>✋</span>
          <span>{language === 'or' ? 'ହଁ • ମୋତେ ତୁରନ୍ତ ସାହାଯ୍ୟ ଦରକାର' : language === 'hi' ? 'हाँ • मुझे तुरंत मदद चाहिए' : 'Yes • I need help now'}</span>
        </button>

        {/* White Safe Button */}
        <button
          type="button"
          onClick={handleNoSafe}
          className="w-full py-3.5 px-6 rounded-2xl bg-white hover:bg-slate-50 active:scale-[0.99] border-2 border-[#DCE5DE] hover:border-[#203B38] text-[#203B38] font-heading font-bold text-base shadow-xs flex items-center justify-center gap-2 transition-all"
        >
          <Check size={18} strokeWidth={3} className="text-[#28665C]" />
          <span>{language === 'or' ? 'ନାହିଁ • ମୁଁ ଠିକ୍ ଅଛି' : language === 'hi' ? 'नहीं • मैं ठीक हूँ' : 'No'}</span>
        </button>
      </div>

    </div>
  );
};

export default UniversalSafety;
