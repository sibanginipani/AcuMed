import React from 'react';
import { Language } from '../../types';
import { Volume2, Check, ArrowRight, Languages, HeartHandshake } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface WelcomeLanguageProps {
  currentLanguage: Language;
  onSelectLanguage: (lang: Language) => void;
  onNext: () => void;
}

/**
 * Screen 1: Welcome & Language Selection (Kendrapara District Hospital Design)
 */
export const WelcomeLanguage: React.FC<WelcomeLanguageProps> = ({
  currentLanguage,
  onSelectLanguage,
  onNext,
}) => {
  const languages = [
    {
      code: 'or' as Language,
      nativeName: 'ଓଡ଼ିଆ',
      sublabel: 'Odia',
      speech: 'ନମସ୍କାର! ଓଡ଼ିଆ ଭାଷାରେ ଆଗକୁ ବଢ଼ିବା ପାଇଁ ଏଠାରେ ସ୍ପର୍ଶ କରନ୍ତୁ।',
    },
    {
      code: 'hi' as Language,
      nativeName: 'हिन्दी',
      sublabel: 'Hindi',
      speech: 'नमस्ते! हिन्दी भाषा में आगे बढ़ने के लिए यहाँ स्पर्श करें।',
    },
    {
      code: 'en' as Language,
      nativeName: 'English',
      sublabel: 'English',
      speech: 'Welcome! Touch here to continue in English.',
    },
  ];

  const handleSpeakerClick = (e: React.MouseEvent, speech: string, langCode: Language) => {
    e.stopPropagation();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(speech);
      utterance.lang = langCode === 'or' ? 'en-IN' : langCode === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="flex flex-col justify-between flex-1 py-1 space-y-4">
      {/* Top Header & Care Emblem */}
      <div className="space-y-3">
        <div>
          <span className="text-[11px] font-bold text-[#2878C7] uppercase tracking-wider block mb-1">
            {currentLanguage === 'or' ? 'ସ୍ୱାଗତମ୍ • କେନ୍ଦ୍ରାପଡ଼ା ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ' : currentLanguage === 'hi' ? 'स्वागत है • जिला अस्पताल केंद्रपाड़ा' : 'WELCOME • DISTRICT HOSPITAL KENDRAPARA'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#172B45] tracking-tight leading-tight">
            {currentLanguage === 'or' ? 'ଆପଣଙ୍କ ସ୍ୱାସ୍ଥ୍ୟ ଆମର ପ୍ରାଥମିକତା।' : currentLanguage === 'hi' ? 'स्वास्थ्य सेवा आपसे शुरू होती है।' : 'Care starts with you.'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] font-medium mt-1">
            {currentLanguage === 'or' ? 'ଆପଣଙ୍କ ଭାଷା ବାଛନ୍ତୁ। ଆମେ ଆପଣଙ୍କୁ ସାହାଯ୍ୟ କରିବୁ।' : currentLanguage === 'hi' ? 'अपनी भाषा चुनें। हम आपका मार्गदर्शन करेंगे।' : 'Choose your language to begin hospital check-in.'}
          </p>
        </div>

        {/* Hero Care Symbol */}
        <div className="flex justify-center my-2">
          <div className="h-16 w-16 rounded-3xl bg-[#EAF3FF] border border-[#BFDBFE] flex items-center justify-center text-[#2878C7] shadow-xs">
            <HeartHandshake size={32} strokeWidth={2.2} />
          </div>
        </div>

        {/* Vertical Stack of 3 Language Cards */}
        <div className="space-y-2.5 my-2">
          {languages.map((item) => {
            const isSelected = currentLanguage === item.code;
            return (
              <div
                key={item.code}
                onClick={() => onSelectLanguage(item.code)}
                className={`w-full p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-200 active:scale-[0.99] select-none ${
                  isSelected
                    ? 'bg-[#EAF3FF] border-2 border-[#2878C7] shadow-xs ring-2 ring-[#2878C7]/15'
                    : 'bg-white border border-[#E4EAF2] hover:border-slate-300 shadow-2xs'
                }`}
              >
                {/* Left: Translation icon & Language Name */}
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isSelected ? 'bg-[#2878C7] text-white' : 'bg-slate-100 text-[#64748B]'}`}>
                    <Languages size={18} />
                  </div>
                  <div>
                    <span className="text-lg font-black text-[#172B45] block leading-tight">
                      {item.nativeName}
                    </span>
                    <span className="text-[11px] font-semibold text-[#64748B]">
                      {item.sublabel}
                    </span>
                  </div>
                </div>

                {/* Right: Speaker audio prompt and Checkmark */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleSpeakerClick(e, item.speech, item.code)}
                    className="p-2 rounded-xl text-[#64748B] hover:text-[#2878C7] hover:bg-white transition-colors"
                    title="Listen pronunciation"
                  >
                    <Volume2 size={20} />
                  </button>
                  {isSelected && (
                    <div className="h-6 w-6 rounded-full bg-[#2878C7] text-white flex items-center justify-center shadow-xs">
                      <Check size={14} strokeWidth={3.5} />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          promptText={currentLanguage === 'or' ? 'ଏହି ନିୟମ ଶୁଣନ୍ତୁ' : currentLanguage === 'hi' ? 'ऑडियो सुनें' : 'Listen / replay'}
          speechText={currentLanguage === 'or' ? 'ନମସ୍କାର! ଓଡ଼ିଆ ଭାଷାରେ ଆଗକୁ ବଢ଼ିବା ପାଇଁ ଆରମ୍ଭ କରନ୍ତୁ।' : 'Choose your preferred language to proceed.'}
          language={currentLanguage}
        />

        {/* Helper Note */}
        <p className="text-xs text-[#64748B] text-center font-medium my-1">
          {currentLanguage === 'or' ? 'ସ୍ପର୍ଶ କରନ୍ତୁ କିମ୍ବା ସହାୟକଙ୍କୁ ପଚାରନ୍ତୁ।' : currentLanguage === 'hi' ? 'स्क्रीन पर स्पर्श करें या सहायक से पूछें।' : 'Touch any option to select. Assistance available at counter 1.'}
        </p>
      </div>

      {/* Primary Action Button (Kendrapara Blue #2878C7) */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onNext}
          className="w-full py-4 px-6 rounded-2xl bg-[#2878C7] hover:bg-[#1F67B5] active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2.5 transition-all cursor-pointer"
        >
          <span>{currentLanguage === 'or' ? 'ଆଗକୁ ବଢ଼ନ୍ତୁ' : currentLanguage === 'hi' ? 'आगे बढ़ें' : 'Continue'}</span>
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default WelcomeLanguage;
