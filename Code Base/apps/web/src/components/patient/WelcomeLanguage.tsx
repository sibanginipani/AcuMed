import React from 'react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { Volume2, Sparkles, Check, ArrowRight } from 'lucide-react';

interface WelcomeLanguageProps {
  currentLanguage: Language;
  onSelectLanguage: (lang: Language) => void;
  onNext: () => void;
}

/**
 * Screen 1: Welcome & Pure Language Selection
 * 
 * Design Standard:
 * - Clean, spacious civic healthcare style (Varun Mayya Gov Redesign aesthetic)
 * - Pure language representation per card: Odia in Odia, Hindi in Hindi, English in English.
 * - Big, tactile, finger-friendly touch cards.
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
      scriptTitle: 'ଓଡ଼ିଆ',
      tagline: 'ଓଡ଼ିଆରେ କଥା ହୁଅନ୍ତୁ ଓ ପରାମର୍ଶ ନିଅନ୍ତୁ',
      badge: 'ଆଞ୍ଚଳିକ ଭାଷା',
      audioPrompt: 'ନମସ୍କାର! ଓଡ଼ିଆ ଭାଷା ଚୟନ କରିବା ପାଇଁ ଏଠାରେ ସ୍ପର୍ଶ କରନ୍ତୁ।',
    },
    {
      code: 'hi' as Language,
      scriptTitle: 'हिन्दी',
      tagline: 'सरल हिन्दी में अपनी स्वास्थ्य जांच कराएं',
      badge: 'राष्ट्रभाषा',
      audioPrompt: 'नमस्ते! हिन्दी भाषा में आगे बढ़ने के लिए यहाँ स्पर्श करें।',
    },
    {
      code: 'en' as Language,
      scriptTitle: 'English',
      tagline: 'Proceed in clear, simple English',
      badge: 'Standard',
      audioPrompt: 'Welcome! Touch this card to proceed in English.',
    },
  ];

  const handlePlayAudio = (e: React.MouseEvent, text: string, langCode: Language) => {
    e.stopPropagation();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langCode === 'or' ? 'or-IN' : langCode === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="flex flex-col justify-between select-none max-w-4xl mx-auto p-4 sm:p-6 md:p-8 space-y-6">
      
      {/* Top Welcome Crest */}
      <div className="text-center pt-2">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs sm:text-sm font-bold mb-3 shadow-xs">
          <Sparkles size={16} className="text-teal-600" />
          <span>{t.badge}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-heading font-black text-slate-900 tracking-tight">
          {t.heading}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 font-medium mt-2 max-w-lg mx-auto">
          {t.subheading}
        </p>
      </div>

      {/* Language Selection Cards (Responsive 3-Column on Tablet/Desktop, 1-col on Mobile) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-2">
        {languages.map((item) => {
          const isSelected = currentLanguage === item.code;
          return (
            <div
              key={item.code}
              onClick={() => onSelectLanguage(item.code)}
              className={`relative p-5 sm:p-6 rounded-3xl border-2 cursor-pointer transition-all duration-200 transform active:scale-[0.99] flex flex-col justify-between min-h-[160px] ${
                isSelected
                  ? 'bg-teal-50/80 border-teal-600 shadow-md shadow-teal-700/10 ring-2 ring-teal-600/20'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between w-full mb-3">
                <div
                  className={`h-12 w-12 rounded-2xl flex items-center justify-center font-heading font-black text-lg transition-colors ${
                    isSelected
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {item.code.toUpperCase()}
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    title={t.previewSpeech}
                    onClick={(e) => handlePlayAudio(e, item.audioPrompt, item.code)}
                    className="p-2.5 rounded-xl bg-slate-100 hover:bg-teal-100 text-slate-600 hover:text-teal-800 transition-colors"
                  >
                    <Volume2 size={18} />
                  </button>
                  {isSelected && (
                    <div className="h-7 w-7 rounded-full bg-teal-600 text-white flex items-center justify-center shadow-xs">
                      <Check size={16} strokeWidth={3} />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl sm:text-3xl font-heading font-black text-slate-900">
                    {item.scriptTitle}
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                    {item.badge}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 font-medium">
                  {item.tagline}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Big Tactile Action Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onNext}
          className="w-full py-4 sm:py-5 px-6 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-heading font-bold text-base sm:text-lg shadow-lg shadow-teal-700/20 flex items-center justify-center gap-2.5 transition-all"
        >
          <span>{t.continueBtn}</span>
          <ArrowRight size={22} />
        </button>
      </div>

    </div>
  );
};

export default WelcomeLanguage;
