import React, { useState } from 'react';
import { Language } from '../../types';
import { ArrowRight, Check } from 'lucide-react';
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
  tierColor: string;
  badgeBg: string;
  mouthPath: string;
}

const PAIN_LEVELS: PainLevel[] = [
  {
    score: 0,
    labelEn: 'No Pain',
    labelOr: 'ଜମା କଷ୍ଟ ନାହିଁ',
    labelHi: 'कोई दर्द नहीं',
    tierColor: '#16A34A',
    badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    mouthPath: 'M 16 28 Q 24 36 32 28', // Big Smile
  },
  {
    score: 2,
    labelEn: 'Mild Pain',
    labelOr: 'ଅଳ୍ପ କଷ୍ଟ',
    labelHi: 'हल्का दर्द',
    tierColor: '#059669',
    badgeBg: 'bg-teal-50 text-teal-800 border-teal-200',
    mouthPath: 'M 18 30 Q 24 34 30 30', // Gentle Smile
  },
  {
    score: 4,
    labelEn: 'Moderate',
    labelOr: 'ମଧ୍ୟମ କଷ୍ଟ',
    labelHi: 'मध्यम दर्द',
    tierColor: '#D97706',
    badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
    mouthPath: 'M 18 31 L 30 31', // Neutral Straight Line
  },
  {
    score: 6,
    labelEn: 'Severe',
    labelOr: 'ଅଧିକ କଷ୍ଟ',
    labelHi: 'तेज दर्द',
    tierColor: '#EA580C',
    badgeBg: 'bg-orange-50 text-orange-800 border-orange-200',
    mouthPath: 'M 18 32 Q 24 27 30 32', // Slight Frown
  },
  {
    score: 8,
    labelEn: 'Very Severe',
    labelOr: 'ଭୀଷଣ କଷ୍ଟ',
    labelHi: 'बहुत तेज दर्द',
    tierColor: '#E11D48',
    badgeBg: 'bg-rose-50 text-rose-800 border-rose-200',
    mouthPath: 'M 16 34 Q 24 26 32 34', // Deep Frown
  },
  {
    score: 10,
    labelEn: 'Worst Pain',
    labelOr: 'ଅସହ୍ୟ ଯନ୍ତ୍ରଣା',
    labelHi: 'असहनीय दर्द',
    tierColor: '#DC2626',
    badgeBg: 'bg-red-50 text-red-800 border-red-200',
    mouthPath: 'M 16 36 Q 24 24 32 36', // Max Frown
  },
];

/**
 * Screen 8: Six Face Pain Scale (Kendrapara District Hospital Design)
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
    <div className="flex flex-col justify-between flex-1 py-1 space-y-4">
      <div className="space-y-3">
        {/* Eyebrow & Title */}
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2878C7] block mb-1">
            {language === 'or' ? 'ଆପଣଙ୍କ ରୋଗ ବିବରଣୀ • ଯନ୍ତ୍ରଣା ମାପ' : language === 'hi' ? 'आपकी समस्या • दर्द पैमाना' : 'YOUR STORY • CLINICAL PAIN SCALE'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#172B45] tracking-tight">
            {language === 'or' ? 'ଯନ୍ତ୍ରଣା କେତେ ତୀବ୍ର?' : language === 'hi' ? 'दर्द कितना तीव्र है?' : 'How much does it hurt?'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] font-medium mt-1">
            {language === 'or' ? 'ଆପଣଙ୍କ କଷ୍ଟ ସହ ମିଳୁଥିବା ଚେହେରାକୁ ବାଛନ୍ତୁ।' : language === 'hi' ? 'अपने दर्द के सबसे करीब चेहरे को चुनें।' : 'Select the face that best represents your current pain level.'}
          </p>
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          promptText={language === 'or' ? 'ଏହା ଶୁଣନ୍ତୁ' : language === 'hi' ? 'इसे सुनें' : 'Listen to this'}
          speechText={language === 'or' ? 'ଆପଣଙ୍କ ଯନ୍ତ୍ରଣା ମାତ୍ରା ଚୟନ କରନ୍ତୁ।' : 'Choose your pain rating from 0 to 10.'}
          language={language}
        />

        {/* 6-Face Matrix (2 rows x 3 columns) */}
        <div className="grid grid-cols-3 gap-2.5 my-2">
          {PAIN_LEVELS.map((level) => {
            const isSelected = selectedScore === level.score;
            const label =
              language === 'or' ? level.labelOr : language === 'hi' ? level.labelHi : level.labelEn;
            return (
              <div
                key={level.score}
                onClick={() => setSelectedScore(level.score)}
                className={`p-3 rounded-2xl flex flex-col items-center justify-between text-center cursor-pointer transition-all duration-200 active:scale-[0.98] select-none ${
                  isSelected
                    ? 'bg-[#EAF3FF] border-2 border-[#2878C7] shadow-xs ring-2 ring-[#2878C7]/20'
                    : 'bg-white border border-[#E4EAF2] hover:border-slate-300 shadow-2xs'
                }`}
              >
                {/* Score Badge */}
                <div className="flex items-center justify-between w-full">
                  <span className={`text-[11px] font-black px-1.5 py-0.5 rounded-md border ${level.badgeBg}`}>
                    {level.score}
                  </span>
                  {isSelected && (
                    <div className="w-4 h-4 rounded-full bg-[#2878C7] text-white flex items-center justify-center">
                      <Check size={10} strokeWidth={3} />
                    </div>
                  )}
                </div>

                {/* Minimalist Medical Face SVG */}
                <div className="my-2">
                  <svg className="w-12 h-12" viewBox="0 0 48 48" fill="none">
                    <circle
                      cx="24"
                      cy="24"
                      r="20"
                      fill={isSelected ? '#FFFFFF' : '#F8FAFC'}
                      stroke={isSelected ? '#2878C7' : '#CBD5E1'}
                      strokeWidth="2.5"
                    />
                    {/* Eyes */}
                    <circle cx="17" cy="19" r="2.5" fill="#172B45" />
                    <circle cx="31" cy="19" r="2.5" fill="#172B45" />
                    {/* Mouth expression */}
                    <path
                      d={level.mouthPath}
                      stroke={level.tierColor}
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* Pain Label */}
                <span className="text-[11px] font-bold text-[#172B45] leading-tight mt-1">
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleContinue}
          className="w-full py-4 px-6 rounded-2xl bg-[#2878C7] hover:bg-[#1F67B5] active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2.5 transition-all cursor-pointer"
        >
          <span>{language === 'or' ? 'ଆଗକୁ ବଢ଼ନ୍ତୁ (ସ୍ୱର କାହାଣୀ)' : language === 'hi' ? 'आगे बढ़ें (विवरण)' : 'Continue to Symptom Timeline'}</span>
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default PainScale;
