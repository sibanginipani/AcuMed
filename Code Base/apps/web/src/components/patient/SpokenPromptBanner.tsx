import React, { useState, useRef } from 'react';
import { Volume2, Play, RotateCcw } from 'lucide-react';
import { Language } from '../../types';
import { apiSynthesizeSpeech } from '../../lib/apiClient';

interface SpokenPromptBannerProps {
  promptText?: string;
  speechText?: string;
  label?: string;
  text?: string;
  language: Language;
}

export const SpokenPromptBanner: React.FC<SpokenPromptBannerProps> = ({
  promptText,
  speechText,
  label,
  text,
  language,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fallbackLabel = language === 'or' 
    ? 'ଏହା ଶୁଣନ୍ତୁ' 
    : language === 'hi' 
    ? 'निर्देश सुनें' 
    : 'Listen to instructions';
  const displayText = promptText || label || fallbackLabel;
  const spokenText = speechText || text || displayText;

  const handlePlayAudio = async () => {
    if (isPlaying) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);

    try {
      // 1. Try backend neural voice synthesizer (Sarvam AI / Offline Synthesizer)
      const res = await apiSynthesizeSpeech(spokenText, language);
      if (res.data && res.data.audio_base64) {
        const audio = new Audio(`data:${res.data.mime_type};base64,${res.data.audio_base64}`);
        audioRef.current = audio;
        audio.onended = () => setIsPlaying(false);
        audio.onerror = () => fallbackBrowserSpeech();
        await audio.play();
        return;
      }
    } catch {
      // ignore & fallback
    }

    fallbackBrowserSpeech();
  };

  const fallbackBrowserSpeech = () => {
    if (!('speechSynthesis' in window)) {
      setIsPlaying(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = language === 'hi' ? 'hi-IN' : language === 'or' ? 'en-IN' : 'en-IN';
    utterance.rate = 0.9;
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div
      onClick={handlePlayAudio}
      className={`w-full px-3.5 py-2.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all my-2 shadow-2xs select-none ${
        isPlaying
          ? 'bg-blue-50 border-[#2878C7] shadow-sm'
          : 'bg-[#F0F7FF] border-[#BFDBFE]/80 hover:bg-blue-100/60'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
            isPlaying ? 'bg-[#2878C7] text-white animate-pulse' : 'bg-white text-[#2878C7] shadow-2xs'
          }`}
        >
          <Volume2 size={16} />
        </div>

        <div className="min-w-0">
          <span className="text-xs font-bold text-[#172B45] block leading-tight truncate">
            {displayText}
          </span>
          <span className="text-[10px] text-[#64748B] font-medium leading-none">
            {language === 'or' ? 'ଓଡ଼ିଆରେ ଶୁଣନ୍ତୁ' : language === 'hi' ? 'हिन्दी में सुनें' : 'Tap to hear audio'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0 pl-2">
        {isPlaying ? (
          <div className="flex items-center gap-0.5 px-2 py-1 rounded-lg bg-blue-100 text-[#2878C7] text-[10px] font-bold">
            <span className="w-1 h-3 bg-[#2878C7] animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-1 h-3 bg-[#2878C7] animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-1 h-3 bg-[#2878C7] animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2878C7] bg-white px-2.5 py-1 rounded-lg border border-[#BFDBFE] shadow-2xs">
            <Play size={10} className="fill-[#2878C7]" />
            Play
          </span>
        )}
      </div>
    </div>
  );
};

export default SpokenPromptBanner;
