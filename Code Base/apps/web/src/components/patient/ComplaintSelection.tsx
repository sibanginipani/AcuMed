import React, { useState } from 'react';
import { Language } from '../../types';
import { HeartPulse, Thermometer, Activity, Wind, Baby, CircleDot, ShieldCheck, AlertCircle, ArrowRight, Check } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface ComplaintSelectionProps {
  language: Language;
  initialCategory?: string;
  onSelectComplaint: (category: string, localizedTitle: string, durationDays: number) => void;
  onBack: () => void;
}

/**
 * Screen 6: Main Complaint Selection (Kendrapara District Hospital Design)
 */
export const ComplaintSelection: React.FC<ComplaintSelectionProps> = ({
  language,
  initialCategory = 'CHEST_PAIN',
  onSelectComplaint,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);

  const categories = [
    {
      id: 'CHEST_PAIN',
      titleEn: 'Chest discomfort',
      titleOr: 'ଛାତି ଯନ୍ତ୍ରଣା',
      titleHi: 'सीने में दर्द / भारीपन',
      subEn: 'Pressure, tightness, radiating pain',
      subOr: 'ଚାପ, ଅଣନିଶ୍ୱାସୀ',
      subHi: 'दबाव, जकड़न',
      icon: <HeartPulse size={22} />,
    },
    {
      id: 'FEVER_COUGH',
      titleEn: 'Fever & Cough',
      titleOr: 'ଜ୍ୱର ଓ କାଶ',
      titleHi: 'बुखार और खांसी',
      subEn: 'High temp, cold, body ache',
      subOr: 'ଥଣ୍ଡା, ଦେହଘୋଳା',
      subHi: 'सर्दी, बदन दर्द',
      icon: <Thermometer size={22} />,
    },
    {
      id: 'STROKE_SIGNS',
      titleEn: 'Weakness / Numbness',
      titleOr: 'ସ୍ନାୟୁ ଦୁର୍ବଳତା / ବାତ',
      titleHi: 'कमजोरी या सुन्नपन',
      subEn: 'Limb weakness, facial twitch',
      subOr: 'ହାତଗୋଡ଼ ଦୁର୍ବଳ',
      subHi: 'अंगों में कमजोरी',
      icon: <Activity size={22} />,
    },
    {
      id: 'BREATHLESSNESS',
      titleEn: 'Shortness of Breath',
      titleOr: 'ଶ୍ୱାସକଷ୍ଟ / ଘଡ଼ଘଡ଼ି',
      titleHi: 'सांस फूलना / दमा',
      subEn: 'Difficulty inhaling, wheezing',
      subOr: 'ନିଶ୍ୱାସ ନେବାରେ କଷ୍ଟ',
      subHi: 'सांस लेने में कठिनाई',
      icon: <Wind size={22} />,
    },
    {
      id: 'PREGNANCY',
      titleEn: 'Maternal / Pregnancy',
      titleOr: 'ଗର୍ଭକାଳୀନ ସମସ୍ୟା',
      titleHi: 'गर्भावस्था संबंधी लक्षण',
      subEn: 'Abdominal cramps, checkup',
      subOr: 'ପେଟ କଷ୍ଟ, ଯାଞ୍ଚ',
      subHi: 'पेट दर्द, नियमित जांच',
      icon: <Baby size={22} />,
    },
    {
      id: 'OTHER',
      titleEn: 'Other Acute Symptoms',
      titleOr: 'ଅନ୍ୟାନ୍ୟ ଶାରୀରିକ ସମସ୍ୟା',
      titleHi: 'अन्य शारीरिक समस्या',
      subEn: 'Stomach ache, joint pain, allergy',
      subOr: 'ପେଟ ବ୍ୟଥା, ଗଣ୍ଠି ଯନ୍ତ୍ରଣା',
      subHi: 'पेट दर्द, जोड़ों का दर्द',
      icon: <CircleDot size={22} />,
    },
  ];

  const handleContinue = () => {
    const selected = categories.find((c) => c.id === selectedCategory) || categories[0];
    const localized =
      language === 'or' ? selected.titleOr : language === 'hi' ? selected.titleHi : selected.titleEn;
    onSelectComplaint(selected.id, localized, 2);
  };

  return (
    <div className="flex flex-col justify-between flex-1 py-1 space-y-4">
      <div className="space-y-3">
        {/* Eyebrow & Title */}
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2878C7] block mb-1">
            {language === 'or' ? 'ଆପଣଙ୍କ ରୋଗ ବିବରଣୀ • ମୁଖ୍ୟ ସମସ୍ୟା' : language === 'hi' ? 'आपकी समस्या • मुख्य लक्षण' : 'YOUR STORY • CHIEF COMPLAINT'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#172B45] tracking-tight">
            {language === 'or' ? "ଆପଣଙ୍କ ମୁଖ୍ୟ ସମସ୍ୟା କ'ଣ?" : language === 'hi' ? 'आपकी मुख्य समस्या क्या है?' : 'What brings you in today?'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] font-medium mt-1">
            {language === 'or' ? 'ରୋଗୀଙ୍କ ପ୍ରାଥମିକ ସମସ୍ୟା ବାଛନ୍ତୁ।' : language === 'hi' ? 'अपनी प्राथमिक स्वास्थ्य चिंता चुनें।' : "Choose the primary reason for today's doctor consultation."}
          </p>
        </div>

        {/* Safety Negative Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[11px] font-bold text-[#15803D]">
          <ShieldCheck size={14} className="text-[#10B981]" />
          <span>{language === 'or' ? 'ସୁରକ୍ଷା ଯାଞ୍ଚ ସଫଳ • ସାଧାରଣ ଓପିଡି ଧାରା' : language === 'hi' ? 'सुरक्षा जांच सफल • सामान्य ओपीडी' : 'Safety screen cleared • Standard OPD triage'}</span>
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          promptText={language === 'or' ? 'ଏହା ଶୁଣନ୍ତୁ' : language === 'hi' ? 'इसे सुनें' : 'Listen to this'}
          speechText={language === 'or' ? 'ଆପଣଙ୍କ ମୁଖ୍ୟ ଶାରୀରିକ ସମସ୍ୟା କଣ ଚୟନ କରନ୍ତୁ।' : 'Choose your primary health concern from the list.'}
          language={language}
        />

        {/* 2-Column Grid (6 Cards, Kendrapara Blue Styling) */}
        <div className="grid grid-cols-2 gap-2.5 my-2">
          {categories.map((item) => {
            const isSelected = selectedCategory === item.id;
            const label = language === 'or' ? item.titleOr : language === 'hi' ? item.titleHi : item.titleEn;
            const sub = language === 'or' ? item.subOr : language === 'hi' ? item.subHi : item.subEn;
            return (
              <div
                key={item.id}
                onClick={() => setSelectedCategory(item.id)}
                className={`p-3.5 rounded-2xl flex flex-col justify-between min-h-[105px] cursor-pointer transition-all duration-200 active:scale-[0.98] select-none relative ${
                  isSelected
                    ? 'bg-[#EAF3FF] border-2 border-[#2878C7] shadow-xs ring-2 ring-[#2878C7]/15'
                    : 'bg-white border border-[#E4EAF2] hover:border-slate-300 shadow-2xs'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${isSelected ? 'bg-[#2878C7] text-white shadow-2xs' : 'bg-slate-100 text-[#2878C7]'}`}>
                    {item.icon}
                  </div>
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-[#2878C7] text-white flex items-center justify-center">
                      <Check size={12} strokeWidth={3} />
                    </div>
                  )}
                </div>

                <div className="mt-2">
                  <span className="text-xs sm:text-sm font-black text-[#172B45] leading-tight block">
                    {label}
                  </span>
                  <span className="text-[10px] text-[#64748B] font-medium leading-tight block mt-0.5 truncate">
                    {sub}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Notice Card */}
        <div className="p-3 rounded-2xl bg-white border border-[#E4EAF2] flex items-center gap-2.5 shadow-2xs">
          <AlertCircle size={16} className="text-[#64748B] shrink-0" />
          <span className="text-[11px] text-[#64748B] font-medium leading-tight">
            {language === 'or' ? 'କାଉଣ୍ଟରରେ ଡାକ୍ତର ଏହି ଲକ୍ଷଣ ଅନୁଯାୟୀ ଔଷଧ ନିର୍ଦ୍ଧାରଣ କରିବେ।' : 'Your consultation note will include this primary complaint.'}
          </span>
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleContinue}
          className="w-full py-4 px-6 rounded-2xl bg-[#2878C7] hover:bg-[#1F67B5] active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2.5 transition-all cursor-pointer"
        >
          <span>{language === 'or' ? 'ଆଗକୁ ବଢ଼ନ୍ତୁ (ଯନ୍ତ୍ରଣା ମାପ)' : language === 'hi' ? 'आगे बढ़ें (दर्द स्तर)' : 'Continue to Pain Scale'}</span>
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default ComplaintSelection;
