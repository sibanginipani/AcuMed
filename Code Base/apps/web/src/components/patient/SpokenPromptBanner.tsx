import React from 'react';
import { Volume2 } from 'lucide-react';
import { Language } from '../../types';

interface SpokenPromptBannerProps {
  promptText?: string;
  speechText?: string;
  label?: string;
  text?: string;
  language: Language;
}

/**
 * Exact Figma Spoken Prompt Banner
 * Appears below the header across all Figma patient screens:
 * "🔊 Listen to this ... Replay" with background #E7F0E9 and border #DCE5DE.
 */
export const SpokenPromptBanner: React.FC<SpokenPromptBannerProps> = ({
  promptText,
  speechText,
  label,
  text,
  language,
}) => {
  const displayText = promptText || label || 'Listen to this';
  const spokenText = speechText || text || displayText;
  const handlePlayAudio = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(spokenText);
      utterance.lang = language === 'or' ? 'or-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div
      onClick={handlePlayAudio}
      className="w-full px-4 py-3 rounded-2xl bg-[#E7F0E9] border border-[#DCE5DE] flex items-center justify-between cursor-pointer hover:bg-[#dfe9e1] transition-colors my-2.5 shadow-xs"
    >
      <div className="flex items-center gap-2.5 text-xs font-bold text-[#203B38]">
        <Volume2 size={17} className="text-[#28665C] shrink-0" />
        <span className="line-clamp-1">{displayText}</span>
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handlePlayAudio();
        }}
        className="text-xs font-black text-[#28665C] hover:text-[#203B38] px-2 py-1 rounded-md transition-colors shrink-0"
      >
        Replay
      </button>
    </div>
  );
};

export default SpokenPromptBanner;
