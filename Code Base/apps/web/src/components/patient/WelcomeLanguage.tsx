import React from 'react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { Volume2, Check, ArrowRight, Languages, HeartHandshake } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface WelcomeLanguageProps {
  currentLanguage: Language;
  onSelectLanguage: (lang: Language) => void;
  onNext: () => void;
}

/**
 * Screen 1: Welcome & Language Selection
 * Exact 1:1 implementation of Figma 'Welcome and language.svg'
 */
export const WelcomeLanguage: React.FC<WelcomeLanguageProps> = ({
  currentLanguage,
  onSelectLanguage,
  onNext,
}) => {
  const t = TRANSLATIONS[currentLanguage].welcome;

  const languages = [
    {
      code: 'or' as Language,
      nativeName: 'ଓଡ଼ିଆ',
      speech: 'ନମସ୍କାର! ଓଡ଼ିଆ ଭାଷାରେ ଆଗକୁ ବଢ଼ିବା ପାଇଁ ଏଠାରେ ସ୍ପର୍ଶ କରନ୍ତୁ।',
    },
    {
      code: 'hi' as Language,
      nativeName: 'हिन्दी',
      speech: 'नमस्ते! हिन्दी भाषा में आगे बढ़ने के लिए यहाँ स्पर्श करें।',
    },
    {
      code: 'en' as Language,
      nativeName: 'English',
      speech: 'Welcome! Touch here to continue in English.',
    },
  ];

  const handleSpeakerClick = (e: React.MouseEvent, speech: string, langCode: Language) => {
    e.stopPropagation();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(speech);
      utterance.lang = langCode === 'or' ? 'or-IN' : langCode === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="flex flex-col justify-between flex-1 py-1">
      
      {/* Top Header & Care Emblem */}
      <div>
        <div className="mb-4">
          <h1 className="text-2xl sm:text-3xl font-heading font-black text-[#203B38] tracking-tight leading-tight">
            {currentLanguage === 'or' ? 'ଆପଣଙ୍କ ସ୍ୱାସ୍ଥ୍ୟ ଆମର ପ୍ରାଥମିକତା।' : currentLanguage === 'hi' ? 'स्वास्थ्य सेवा आपसे शुरू होती है।' : 'Care starts with you.'}
          </h1>
          <p className="text-sm text-[#657671] font-medium mt-1">
            {currentLanguage === 'or' ? 'ଆପଣଙ୍କ ଭାଷା ବାଛନ୍ତୁ। ଆମେ ଆପଣଙ୍କୁ ସାହାଯ୍ୟ କରିବୁ।' : currentLanguage === 'hi' ? 'अपनी भाषा चुनें। हम आपका मार्गदर्शन करेंगे।' : 'Choose your language. We’ll guide you.'}
          </p>
        </div>

        {/* Hero Care Symbol (Soft rounded mint square with care icon) */}
        <div className="flex justify-center my-3">
          <div className="h-16 w-16 rounded-3xl bg-[#E7F0E9] border border-[#DCE5DE] flex items-center justify-center text-[#28665C] shadow-xs">
            <HeartHandshake size={32} strokeWidth={2.2} />
          </div>
        </div>

        {/* Vertical Stack of 3 Language Cards (Exact Figma Screen 1) */}
        <div className="space-y-3 my-3">
          {languages.map((item) => {
            const isSelected = currentLanguage === item.code;
            return (
              <div
                key={item.code}
                onClick={() => onSelectLanguage(item.code)}
                className={`w-full p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-200 active:scale-[0.99] ${
                  isSelected
                    ? 'bg-[#E8F1EC] border-2 border-[#203B38] shadow-sm'
                    : 'bg-white border border-[#DCE5DE] hover:border-slate-300 shadow-xs'
                }`}
              >
                {/* Left: Translation icon & Language Name */}
                <div className="flex items-center gap-3">
                  <span className="text-base font-bold text-[#657671]">
                    <Languages size={20} className={isSelected ? 'text-[#203B38]' : 'text-[#657671]'} />
                  </span>
                  <span className="text-lg font-heading font-black text-[#203B38]">
                    {item.nativeName}
                  </span>
                </div>

                {/* Right: Speaker audio prompt or Checkmark */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleSpeakerClick(e, item.speech, item.code)}
                    className="p-2 rounded-xl text-[#657671] hover:text-[#28665C] hover:bg-[#E7F0E9] transition-colors"
                    title="Listen pronunciation"
                  >
                    <Volume2 size={20} />
                  </button>
                  {isSelected && (
                    <div className="h-6 w-6 rounded-full bg-[#203B38] text-white flex items-center justify-center shadow-xs">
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
        <p className="text-xs text-[#657671] text-center font-medium my-2">
          {currentLanguage === 'or' ? 'ସ୍ପର୍ଶ କରନ୍ତୁ କିମ୍ବା ସହାୟକଙ୍କୁ ପଚାରନ୍ତୁ। ମାଇକ୍ରୋଫୋନ ବନ୍ଦ ଅଛି।' : currentLanguage === 'hi' ? 'स्पर्श करें या सहायक से पूछें। माइक्रोफ़ोन बंद है।' : 'Touch or ask a helper. No microphone is on.'}
        </p>
      </div>

      {/* Primary Action Button (Exact Figma CTA: #28665C with arrow) */}
      <div className="pt-3">
        <button
          type="button"
          onClick={onNext}
          className="w-full py-4 px-6 rounded-2xl bg-[#28665C] hover:bg-[#203B38] active:scale-[0.99] text-white font-heading font-bold text-base shadow-lg shadow-[#28665C]/20 flex items-center justify-center gap-2.5 transition-all"
        >
          <ArrowRight size={20} />
          <span>{currentLanguage === 'or' ? 'ଆରମ୍ଭ କରନ୍ତୁ' : currentLanguage === 'hi' ? 'शुरू करें' : 'Start'}</span>
        </button>
      </div>

    </div>
  );
};

export default WelcomeLanguage;
