import React, { useState } from 'react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { ArrowRight } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface PainScaleProps {
  language: Language;
  initialScore?: number;
  onSelectScore: (score: number) => void;
  onBack: () => void;
}

interface PainLevel {
  score: number;
  labelEn: string;
  labelOr: string;
  labelHi: string;
  mouthPath: string; // SVG path for the minimalist facial expression
}

const PAIN_LEVELS: PainLevel[] = [
  {
    score: 0,
    labelEn: 'No pain',
    labelOr: 'ଜମା କଷ୍ଟ ନାହିଁ',
    labelHi: 'कोई दर्द नहीं',
    mouthPath: 'M 16 28 Q 24 36 32 28', // Big Smile
  },
  {
    score: 2,
    labelEn: 'Mild',
    labelOr: 'ଅଳ୍ପ କଷ୍ଟ',
    labelHi: 'हल्का दर्द',
    mouthPath: 'M 18 30 Q 24 34 30 30', // Gentle Smile
  },
  {
    score: 4,
    labelEn: 'Moderate',
    labelOr: 'ମଧ୍ୟମ କଷ୍ଟ',
    labelHi: 'मध्यम दर्द',
    mouthPath: 'M 18 31 L 30 31', // Neutral Straight Line
  },
  {
    score: 6,
    labelEn: 'Bad',
    labelOr: 'ଅଧିକ କଷ୍ଟ',
    labelHi: 'तेज दर्द',
    mouthPath: 'M 18 32 Q 24 27 30 32', // Slight Frown
  },
  {
    score: 8,
    labelEn: 'Very bad',
    labelOr: 'ଭୀଷଣ କଷ୍ଟ',
    labelHi: 'बहुत तेज दर्द',
    mouthPath: 'M 16 34 Q 24 26 32 34', // Deep Frown
  },
  {
    score: 10,
    labelEn: 'Worst pain',
    labelOr: 'ଅସହ୍ୟ ଯନ୍ତ୍ରଣା',
    labelHi: 'असहनीय दर्द',
    mouthPath: 'M 16 36 Q 24 24 32 36', // Crying / Max Frown
  },
];

/**
 * Screen 8: Six Face Pain Scale
 * Exact 1:1 implementation of Figma 'Six face pain scale.svg'
 * 3-column x 2-row minimalist face cards with numeric score & pain tier labels.
 */
export const PainScale: React.FC<PainScaleProps> = ({
  language,
  initialScore = 6,
  onSelectScore,
}) => {
  const [selectedScore, setSelectedScore] = useState<number>(initialScore);

  const handleContinue = () => {
    onSelectScore(selectedScore);
  };

  return (
    <div className="flex flex-col justify-between flex-1 py-1">
      
      <div>
        {/* Eyebrow & Title */}
        <div className="mb-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#657671] block mb-1">
            {language === 'or' ? 'ଆପଣଙ୍କ ରୋଗ ବିବରଣୀ • ଯନ୍ତ୍ରଣା' : language === 'hi' ? 'आपकी समस्या • दर्द' : 'YOUR STORY • PAIN'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-heading font-black text-[#203B38] tracking-tight">
            {language === 'or' ? 'ଯନ୍ତ୍ରଣା କେତେ ତୀବ୍ର?' : language === 'hi' ? 'दर्द कितना तीव्र है?' : 'How much does it hurt?'}
          </h1>
          <p className="text-xs text-[#657671] font-medium mt-1">
            {language === 'or' ? 'ଆପଣଙ୍କ କଷ୍ଟ ସହ ମିଳୁଥିବା ଚେହେରାକୁ ବାଛନ୍ତୁ।' : language === 'hi' ? 'अपने दर्द के सबसे करीब चेहरे को चुनें।' : 'Choose the face that feels closest.'}
          </p>
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          promptText={language === 'or' ? 'ଏହା ଶୁଣନ୍ତୁ' : language === 'hi' ? 'इसे सुनें' : 'Listen to this'}
          speechText={language === 'or' ? 'ଶୂନ ରୁ ଦଶ ମଧ୍ୟରେ ଯନ୍ତ୍ରଣାର ମାତ୍ରା ସ୍ପର୍ଶ କରନ୍ତୁ।' : 'Choose the pain score closest to what you feel.'}
          language={language}
        />

        {/* 3x2 Grid of Minimalist Line-Art Faces (Exact Figma Screen 8) */}
        <div className="grid grid-cols-3 gap-3 my-4">
          {PAIN_LEVELS.map((item) => {
            const isSelected = selectedScore === item.score;
            const label = language === 'or' ? item.labelOr : language === 'hi' ? item.labelHi : item.labelEn;

            return (
              <div
                key={item.score}
                onClick={() => setSelectedScore(item.score)}
                className={`p-3.5 rounded-2xl flex flex-col items-center justify-between text-center min-h-[140px] cursor-pointer transition-all duration-200 active:scale-[0.98] ${
                  isSelected
                    ? 'bg-[#E8F1EC] border-2 border-[#203B38] shadow-sm ring-1 ring-[#203B38]/20'
                    : 'bg-white border border-[#DCE5DE] hover:border-slate-300 shadow-xs'
                }`}
              >
                {/* Minimalist SVG Facial Expression */}
                <div className="h-12 w-12 flex items-center justify-center mt-1">
                  <svg viewBox="0 0 48 48" className={`h-full w-full stroke-[2.5] fill-none ${isSelected ? 'stroke-[#203B38]' : 'stroke-[#28665C]'}`}>
                    {/* Face outline */}
                    <circle cx="24" cy="24" r="20" />
                    {/* Eyes */}
                    <circle cx="17" cy="18" r="2" fill={isSelected ? '#203B38' : '#28665C'} stroke="none" />
                    <circle cx="31" cy="18" r="2" fill={isSelected ? '#203B38' : '#28665C'} stroke="none" />
                    {/* Dynamic Mouth Curve */}
                    <path d={item.mouthPath} strokeLinecap="round" />
                  </svg>
                </div>

                {/* Score Number */}
                <div className="text-xl font-heading font-black text-[#203B38] my-1">
                  {item.score}
                </div>

                {/* Pain Label */}
                <span className="text-xs font-bold text-[#657671] leading-tight">
                  {label}
                </span>
              </div>
            );
          })}
        </div>

      </div>

      {/* Primary Action Button (Exact Figma Screen 8 CTA) */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleContinue}
          className="w-full py-4 px-6 rounded-2xl bg-[#28665C] hover:bg-[#203B38] active:scale-[0.99] text-white font-heading font-bold text-base shadow-lg shadow-[#28665C]/20 flex items-center justify-center gap-2.5 transition-all"
        >
          <ArrowRight size={20} />
          <span>{language === 'or' ? 'ଆଗକୁ ବଢ଼ନ୍ତୁ' : language === 'hi' ? 'आगे बढ़ें' : 'Continue'}</span>
        </button>
      </div>

    </div>
  );
};

export default PainScale;
