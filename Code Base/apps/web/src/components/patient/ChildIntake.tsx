import React, { useState } from 'react';
import { Language } from '../../types';
import { Baby, ShieldCheck, Milk, Droplets, Moon, Thermometer, TriangleAlert, ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface ChildIntakeProps {
  language: Language;
  onComplete: (data: { childAgeMonths: number; weightKg: number; hasDangerSigns: boolean }) => void;
  onBack: () => void;
}

export const ChildIntake: React.FC<ChildIntakeProps> = ({
  language,
  onComplete,
}) => {
  const [selectedChoices, setSelectedChoices] = useState<string[]>(['feeding']);

  const t = {
    en: {
      eyebrow: 'CAREGIVER INTAKE • 2 OF 10',
      title: 'How is your child today?',
      subtitle: 'Choose what you have noticed.',
      childBadge: 'Child mode • 8 months',
      proxyBadge: 'Parent',
      consentNotice: 'Guardian consent recorded for this demo visit. You are answering for your child.',
      spokenPrompt: 'Listen to the question',
      c1: 'Feeding less than usual',
      c2: 'Fewer wet nappies',
      c3: 'Very sleepy / hard to wake',
      c4: 'Fever or hot to touch',
      feverNotice: 'Child under 2 months with fever is an immediate emergency.',
      continueBtn: 'Continue',
    },
    hi: {
      eyebrow: 'अभिभावक प्रविष्टि • 2 / 10',
      title: 'आज आपका बच्चा कैसा है?',
      subtitle: 'आपने जो देखा है उसे चुनें।',
      childBadge: 'शिशु मोड • 8 महीने',
      proxyBadge: 'माता-पिता',
      consentNotice: 'इस विज़िट के लिए अभिभावक की सहमति दर्ज की गई है। आप अपने बच्चे के लिए उत्तर दे रहे हैं।',
      spokenPrompt: 'प्रश्न सुनें',
      c1: 'सामान्य से कम दूध पी रहा है',
      c2: 'कम गीले डायपर / पेशाब कम होना',
      c3: 'बहुत सुस्त / जगाना मुश्किल',
      c4: 'बुखार या छूने पर गर्म',
      feverNotice: 'बुखार से पीड़ित 2 महीने से कम उम्र का बच्चा एक तत्काल आपातकालीन स्थिति है।',
      continueBtn: 'आगे बढ़ें',
    },
    or: {
      eyebrow: 'ଅଭିଭାବକ ତଥ୍ୟ • ୨ / ୧୦',
      title: 'ଆଜି ଆପଣଙ୍କ ପିଲା କିପରି ଅଛି?',
      subtitle: 'ଆପଣ ଯାହା ଲକ୍ଷ୍ୟ କରିଛନ୍ତି ତାହା ବାଛନ୍ତୁ।',
      childBadge: 'ଶିଶୁ ମୋଡ୍ • ୮ ମାସ',
      proxyBadge: 'ବାପା-ମାଆ',
      consentNotice: 'ଏହି ପରାମର୍ଶ ପାଇଁ ଅଭିଭାବକଙ୍କ ସମ୍ମତି ଲିପିବଦ୍ଧ ହୋଇଛି। ଆପଣ ଶିଶୁ ପାଇଁ ଉତ୍ତର ଦେଉଛନ୍ତି।',
      spokenPrompt: 'ପ୍ରଶ୍ନ ଶୁଣନ୍ତୁ',
      c1: 'ପୂର୍ବ ଅପେକ୍ଷା କ୍ଷୀର କମ୍ ପିଉଛି',
      c2: 'ପରିସ୍ରା କମ୍ କରୁଛି',
      c3: 'ଅତ୍ୟଧିକ ନିଦୁଆ / ଉଠିବା କଷ୍ଟ',
      c4: 'ଜ୍ୱର ବା ଦେହ ତାତିବା',
      feverNotice: '୨ ମାସରୁ କମ୍ ଶିଶୁର ଜ୍ୱର ହେଲେ ତୁରନ୍ତ ଜରୁରୀକାଳୀନ ଚିକିତ୍ସା ଆବଶ୍ୟକ।',
      continueBtn: 'ଆଗକୁ ବଢ଼ନ୍ତୁ',
    },
  }[language];

  const toggleChoice = (id: string) => {
    setSelectedChoices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const choices = [
    { id: 'feeding', label: t.c1, icon: Milk },
    { id: 'nappies', label: t.c2, icon: Droplets },
    { id: 'sleepy', label: t.c3, icon: Moon },
    { id: 'fever', label: t.c4, icon: Thermometer },
  ];

  const handleContinue = () => {
    onComplete({
      childAgeMonths: 8,
      weightKg: 8.4,
      hasDangerSigns: selectedChoices.includes('sleepy') || selectedChoices.includes('fever'),
    });
  };

  return (
    <div className="flex flex-col space-y-4">
      {/* Header */}
      <div>
        <p className="text-[11px] font-bold tracking-wider text-[#657671] uppercase mb-1">
          {t.eyebrow}
        </p>
        <h2 className="text-[26px] font-bold text-[#203B38] leading-tight mb-1">
          {t.title}
        </h2>
        <p className="text-[13px] text-[#657671]">
          {t.subtitle}
        </p>
      </div>

      {/* Badges */}
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] text-[11px] font-bold text-[#28665C]">
          <Baby size={13} />
          {t.childBadge}
        </span>
        <span className="px-3 py-1 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] text-[11px] font-bold text-[#28665C]">
          {t.proxyBadge}
        </span>
      </div>

      {/* Consent Notice Card */}
      <div className="p-3.5 rounded-2xl bg-[#E7F0E9] border border-[#DCE5DE] flex items-start gap-2.5">
        <ShieldCheck size={18} className="text-[#28665C] shrink-0 mt-0.5" />
        <p className="text-[12px] text-[#203B38] leading-snug font-medium">
          {t.consentNotice}
        </p>
      </div>

      {/* Spoken Prompt Banner */}
      <SpokenPromptBanner
        text={`${t.title}. ${t.subtitle}`}
        language={language}
        label={t.spokenPrompt}
      />

      {/* Choices Stack */}
      <div className="space-y-2.5">
        {choices.map((choice) => {
          const Icon = choice.icon;
          const isSelected = selectedChoices.includes(choice.id);

          return (
            <div
              key={choice.id}
              onClick={() => toggleChoice(choice.id)}
              className={`p-3.5 rounded-2xl cursor-pointer flex items-center justify-between transition-all border ${
                isSelected
                  ? 'bg-white border-[#28665C] ring-1 ring-[#28665C] shadow-sm'
                  : 'bg-white border-[#DCE5DE] hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                    isSelected ? 'bg-[#E7F0E9] text-[#28665C]' : 'bg-[#F6F7F3] text-[#657671]'
                  }`}
                >
                  <Icon size={18} />
                </div>
                <span className="text-[14px] font-bold text-[#203B38]">
                  {choice.label}
                </span>
              </div>

              {isSelected ? (
                <CheckCircle2 size={20} className="text-[#28665C]" />
              ) : (
                <Circle size={20} className="text-slate-300" />
              )}
            </div>
          );
        })}
      </div>

      {/* Fever Alert Notice */}
      <div className="p-3.5 rounded-2xl bg-[#FFF8F3] border border-[#FDBA74] flex items-start gap-2.5">
        <TriangleAlert size={18} className="text-[#C05621] shrink-0 mt-0.5" />
        <p className="text-[12px] text-[#80500C] leading-snug font-medium">
          {t.feverNotice}
        </p>
      </div>

      {/* Primary CTA */}
      <div className="pt-1">
        <button
          type="button"
          onClick={handleContinue}
          className="w-full h-13 rounded-2xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-[15px] shadow-sm flex items-center justify-center gap-2 transition-all"
        >
          <span>{t.continueBtn}</span>
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};

export default ChildIntake;
