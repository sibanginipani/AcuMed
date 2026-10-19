import React, { useState } from 'react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { HeartPulse, Thermometer, Activity, Wind, Baby, CircleDot, ShieldCheck, AlertCircle, ArrowRight } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface ComplaintSelectionProps {
  language: Language;
  onSelectComplaint: (category: string, durationDays: number) => void;
  onBack: () => void;
}

/**
 * Screen 6: Main Complaint Selection
 * Exact 1:1 implementation of Figma 'Main complaint selection.svg'
 */
export const ComplaintSelection: React.FC<ComplaintSelectionProps> = ({
  language,
  onSelectComplaint,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('CHEST_PAIN');

  const categories = [
    {
      id: 'CHEST_PAIN',
      titleEn: 'Chest pain',
      titleOr: 'ଛାତି ଯନ୍ତ୍ରଣା',
      titleHi: 'सीने में दर्द',
      icon: <HeartPulse size={24} />,
    },
    {
      id: 'FEVER_COUGH',
      titleEn: 'Fever & cough',
      titleOr: 'ଜ୍ୱର ଓ କାଶ',
      titleHi: 'बुखार और खांसी',
      icon: <Thermometer size={24} />,
    },
    {
      id: 'STROKE_SIGNS',
      titleEn: 'Stroke signs',
      titleOr: 'ସ୍ନାୟୁ ଦୁର୍ବଳତା',
      titleHi: 'स्ट्रोक के लक्षण',
      icon: <Activity size={24} />,
    },
    {
      id: 'BREATHLESSNESS',
      titleEn: 'Breathlessness',
      titleOr: 'ଶ୍ୱାସକଷ୍ଟ',
      titleHi: 'सांस लेने में तकलीफ',
      icon: <Wind size={24} />,
    },
    {
      id: 'PREGNANCY',
      titleEn: 'Pregnancy bleeding',
      titleOr: 'ଗର୍ଭକାଳୀନ ସମସ୍ୟା',
      titleHi: 'गर्भावस्था की समस्या',
      icon: <Baby size={24} />,
    },
    {
      id: 'OTHER',
      titleEn: 'Other',
      titleOr: 'ଅନ୍ୟାନ୍ୟ',
      titleHi: 'अन्य',
      icon: <CircleDot size={24} />,
    },
  ];

  const handleContinue = () => {
    onSelectComplaint(selectedCategory, 2);
  };

  return (
    <div className="flex flex-col justify-between flex-1 py-1">
      
      <div>
        {/* Eyebrow & Title */}
        <div className="mb-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#657671] block mb-1">
            {language === 'or' ? 'ଆପଣଙ୍କ ରୋଗ ବିବରଣୀ' : language === 'hi' ? 'आपकी समस्या' : 'YOUR STORY'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-heading font-black text-[#203B38] tracking-tight">
            {language === 'or' ? "ଆପଣଙ୍କ ମୁଖ୍ୟ ସମସ୍ୟା କ'ଣ?" : language === 'hi' ? 'आपकी मुख्य समस्या क्या है?' : 'What brings you in?'}
          </h1>
          <p className="text-xs text-[#657671] font-medium mt-1">
            {language === 'or' ? 'ରୋଗୀଙ୍କ ପ୍ରାଥମିକ ସମସ୍ୟା ବାଛନ୍ତୁ।' : language === 'hi' ? 'मरीज की प्राथमिक चिंता चुनें।' : "Choose the patient's main concern."}
          </p>
        </div>

        {/* Safety Negative Badge (Exact Figma Tag) */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] text-[11px] font-bold text-[#203B38] my-1">
          <ShieldCheck size={14} className="text-[#28665C]" />
          <span>{language === 'or' ? 'ସୁରକ୍ଷା ଯାଞ୍ଚ ସଫଳ • ଉତ୍ତର ସ୍ପର୍ଶ କରନ୍ତୁ' : 'Safety screen negative • touch answers'}</span>
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          promptText={language === 'or' ? 'ଏହା ଶୁଣନ୍ତୁ' : language === 'hi' ? 'इसे सुनें' : 'Listen to this'}
          speechText={language === 'or' ? 'ଆପଣଙ୍କ ମୁଖ୍ୟ ଶାରୀରିକ ସମସ୍ୟା କଣ ଚୟନ କରନ୍ତୁ।' : 'Choose your primary health concern.'}
          language={language}
        />

        {/* 2-Column Grid (6 Cards, Exact Figma Screen 6) */}
        <div className="grid grid-cols-2 gap-3 my-3">
          {categories.map((item) => {
            const isSelected = selectedCategory === item.id;
            const label = language === 'or' ? item.titleOr : language === 'hi' ? item.titleHi : item.titleEn;
            return (
              <div
                key={item.id}
                onClick={() => setSelectedCategory(item.id)}
                className={`p-4 rounded-2xl flex flex-col justify-between min-h-[96px] cursor-pointer transition-all duration-200 active:scale-[0.98] ${
                  isSelected
                    ? 'bg-[#E8F1EC] border-2 border-[#203B38] shadow-sm'
                    : 'bg-white border border-[#DCE5DE] hover:border-slate-300 shadow-xs'
                }`}
              >
                <div className={`${isSelected ? 'text-[#203B38]' : 'text-[#28665C]'}`}>
                  {item.icon}
                </div>
                <span className="text-sm font-heading font-black text-[#203B38] leading-tight">
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Notice Card */}
        <div className="p-3 rounded-2xl bg-white border border-[#DCE5DE] flex items-center gap-2.5 my-2 shadow-xs">
          <AlertCircle size={16} className="text-[#657671] shrink-0" />
          <span className="text-[11px] text-[#657671] font-medium leading-tight">
            {language === 'or' ? 'ନୂତନ ନିଶ୍ୱାସ କଷ୍ଟ ବା ଛାତି ଯନ୍ତ୍ରଣା ହେଲେ ତୁରନ୍ତ କର୍ମଚାରୀଙ୍କୁ ଜଣାନ୍ତୁ।' : 'New trouble breathing or chest pain? Tell staff now.'}
          </span>
        </div>

      </div>

      {/* Primary Action Button */}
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

export default ComplaintSelection;
