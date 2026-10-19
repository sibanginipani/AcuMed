import React from 'react';
import { Language } from '../../types';
import { Volume2, Sparkles, Check } from 'lucide-react';

interface WelcomeLanguageProps {
  currentLanguage: Language;
  onSelectLanguage: (lang: Language) => void;
  onNext: () => void;
}

/**
 * Welcome & Language Selection Screen (Screen 1)
 * 
 * Design & Accessibility Goals:
 * 1. Dimensions tuned for 430×986 mobile kiosk display.
 * 2. Visual prominence on native script typography (Odia, Devanagari, English).
 * 3. Audio preview affordance (speaker icon) so non-literate patients can tap to hear
 *    the prompt in their regional tongue.
 */
export const WelcomeLanguage: React.FC<WelcomeLanguageProps> = ({
  currentLanguage,
  onSelectLanguage,
  onNext,
}) => {
  const languages: Array<{
    code: Language;
    title: string;
    script: string;
    sub: string;
    samplePrompt: string;
    audioVoice: string;
  }> = [
    {
      code: 'or',
      title: 'ଓଡ଼ିଆ',
      script: 'Odia',
      sub: 'ସ୍ୱାଗତମ୍! ଆପଣଙ୍କ ସ୍ୱାସ୍ଥ୍ୟ ସହାୟକ',
      samplePrompt: 'ନମସ୍କାର! ଆପଣଙ୍କ ସମସ୍ୟା ଜଣାଇବାକୁ ଏଠାରେ ସ୍ପର୍ଶ କରନ୍ତୁ।',
      audioVoice: 'Odia Voice AI (ସମ୍ବଲପୁରୀ/କୋଶଳୀ ସମର୍ଥିତ)',
    },
    {
      code: 'hi',
      title: 'हिंदी',
      script: 'Hindi',
      sub: 'नमस्ते! आपकी स्वास्थ्य सेवा में',
      samplePrompt: 'नमस्ते! अपने स्वास्थ्य संबंधी विवरण साझा करने के लिए कार्ड दबाएं।',
      audioVoice: 'Hindi Voice Assistant',
    },
    {
      code: 'en',
      title: 'English',
      script: 'English',
      sub: 'Welcome to District Hospital Kiosk',
      samplePrompt: 'Welcome! Touch this card to begin clinical pre-consultation.',
      audioVoice: 'Standard Indian English',
    },
  ];

  return (
    <div className="flex flex-col h-full max-w-md mx-auto p-6 justify-between select-none">
      {/* Top Hospital Branding Header */}
      <div className="text-center pt-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-semibold mb-3">
          <Sparkles size={14} />
          <span>ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ କେନ୍ଦ୍ରାପଡ଼ା</span>
        </div>
        <h1 className="text-2xl font-heading font-bold text-white tracking-tight">
          Welcome to AcuMed
        </h1>
        <p className="text-sm text-neutral-400 mt-1">
          କେଉଁ ଭାଷାରେ କଥା ହେବାକୁ ଚାହାନ୍ତି? / Choose your language
        </p>
      </div>

      {/* Language Card Options */}
      <div className="space-y-3.5 my-6">
        {languages.map((item) => {
          const isSelected = currentLanguage === item.code;
          return (
            <div
              key={item.code}
              onClick={() => onSelectLanguage(item.code)}
              className={`relative p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 transform active:scale-[0.98] ${
                isSelected
                  ? 'bg-teal-950/40 border-teal-500 shadow-[0_0_24px_rgba(20,184,166,0.25)]'
                  : 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-3xl font-heading font-bold text-white tracking-wide">
                      {item.title}
                    </span>
                    <span className="text-xs text-neutral-400 font-mono">
                      ({item.script})
                    </span>
                  </div>
                  <p className="text-xs text-teal-300/90 mt-1 font-medium">
                    {item.sub}
                  </p>
                  <p className="text-[11px] text-neutral-400 mt-2 italic bg-black/30 p-1.5 rounded border border-white/5">
                    "{item.samplePrompt}"
                  </p>
                </div>

                <div className="flex flex-col items-center gap-2 shrink-0 ml-3">
                  <button
                    type="button"
                    title="Audio pronunciation"
                    onClick={(e) => {
                      e.stopPropagation();
                      // Audio feedback trigger
                      if ('speechSynthesis' in window) {
                        const utterance = new SpeechSynthesisUtterance(item.samplePrompt);
                        utterance.lang = item.code === 'or' ? 'or-IN' : item.code === 'hi' ? 'hi-IN' : 'en-IN';
                        window.speechSynthesis.speak(utterance);
                      }
                    }}
                    className="p-3 rounded-xl bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 border border-teal-500/20 transition-colors"
                  >
                    <Volume2 size={20} />
                  </button>

                  {isSelected && (
                    <div className="h-6 w-6 rounded-full bg-teal-500 text-neutral-950 flex items-center justify-center font-bold">
                      <Check size={14} strokeWidth={3} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Audio Helper Note & Next Action */}
      <div className="space-y-4 pb-4">
        <div className="flex items-center justify-center gap-2 text-xs text-neutral-400">
          <Volume2 size={14} className="text-teal-400" />
          <span>କାର୍ଡ ଉପରେ ଚିପି ଶୁଣନ୍ତୁ • Touch card to preview voice</span>
        </div>

        <button
          type="button"
          onClick={onNext}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-neutral-950 font-heading font-bold text-base shadow-[0_8px_25px_rgba(20,184,166,0.35)] transition-all duration-200 active:scale-[0.98]"
        >
          ଆଗକୁ ଯାଆନ୍ତୁ / Continue &rarr;
        </button>
      </div>
    </div>
  );
};

export default WelcomeLanguage;
