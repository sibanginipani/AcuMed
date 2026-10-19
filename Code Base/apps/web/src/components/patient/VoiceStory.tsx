import React, { useState, useEffect } from 'react';
import { Language, ClinicalFact } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { Clock, Calendar, CalendarRange, Mic, MicOff, Square, ShieldCheck, ArrowRight } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface VoiceStoryProps {
  language: Language;
  onVoiceRecorded: (facts: ClinicalFact[], transcript: string) => void;
  onBack: () => void;
}

/**
 * Screen 9: Symptom Duration and Voice Story
 * Exact 1:1 implementation of Figma 'Symptom duration and voice story.svg'
 * 3-pill duration choices, animated waveform soundbars, 30s audio timer, and live transcript.
 */
export const VoiceStory: React.FC<VoiceStoryProps> = ({
  language,
  onVoiceRecorded,
}) => {
  const [durationMode, setDurationMode] = useState<'TODAY' | 'DAYS' | 'WEEKS'>('DAYS');
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(18);

  // Simulated transcription matching Figma sample
  const transcriptOr = 'ମୋ ଛାତିରେ ଦୁଇ ଦିନ ହେଲା ପ୍ରବଳ ଯନ୍ତ୍ରଣା ହେଉଛି ଏବଂ ବାମ ହାତକୁ ଛୁଙ୍କି ମାରିଲା ପରି ବିନ୍ଧୁଛି। ପ୍ରବଳ ଝାଳ ମଧ୍ୟ ବାହାରୁଛି।';
  const transcriptHi = 'मेरे सीने में दो दिनों से तेज दर्द है और पसीना आ रहा है। दर्द बाएं हाथ तक जा रहा है।';
  const transcriptEn = 'I have had crushing chest pain for two days. It is spreading down my left arm and I am sweating heavily.';

  const activeTranscript = language === 'or' ? transcriptOr : language === 'hi' ? transcriptHi : transcriptEn;

  useEffect(() => {
    let timer: any;
    if (isRecording) {
      timer = setInterval(() => {
        setSeconds((prev) => (prev < 30 ? prev + 1 : 30));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRecording]);

  const handleContinue = () => {
    onVoiceRecorded(
      [
        {
          id: 'F01',
          sourceType: 'VOICE_EXTRACTED',
          category: 'CHIEF_COMPLAINT',
          displayName: 'Crushing Chest Pain',
          rawValue: activeTranscript,
          isNegated: false,
          isRedFlag: true,
          confidence: 0.94,
          provenanceQuote: 'Crushing chest pain spreading to left arm with diaphoresis',
          audioClipDuration: `00:${seconds < 10 ? '0' + seconds : seconds}`,
        },
      ],
      activeTranscript
    );
  };

  return (
    <div className="flex flex-col justify-between flex-1 py-1">
      
      <div>
        {/* Eyebrow & Title */}
        <div className="mb-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#657671] block mb-1">
            {language === 'or' ? 'ଆପଣଙ୍କ ରୋଗ ବିବରଣୀ • ସର୍ବାଧିକ ୧୦ ପ୍ରଶ୍ନ' : language === 'hi' ? 'आपकी समस्या • कुल 10 प्रश्न' : 'YOUR STORY • UP TO 10 QUESTIONS TOTAL'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-heading font-black text-[#203B38] tracking-tight">
            {language === 'or' ? 'ଏହା କେବେଠାରୁ ଆରମ୍ଭ ହୋଇଛି?' : language === 'hi' ? 'यह कब से शुरू हुआ?' : 'When did it start?'}
          </h1>
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          promptText={language === 'or' ? 'ଏହା ଶୁଣନ୍ତୁ' : language === 'hi' ? 'इसे सुनें' : 'Listen to this'}
          speechText={language === 'or' ? 'ଏହି ଯନ୍ତ୍ରଣା ଆଜିଠାରୁ, କିଛି ଦିନରୁ କିମ୍ବା କିଛି ସପ୍ତାହରୁ ହେଉଛି ଚୟନ କରନ୍ତୁ।' : 'Choose when your symptoms started.'}
          language={language}
        />

        {/* 3 Duration Cards (Exact Figma Screen 9: Today, Days, Weeks) */}
        <div className="grid grid-cols-3 gap-2.5 my-3">
          {/* Today */}
          <button
            type="button"
            onClick={() => setDurationMode('TODAY')}
            className={`p-3 rounded-2xl flex flex-col items-center justify-center gap-1.5 border transition-all ${
              durationMode === 'TODAY'
                ? 'bg-[#E8F1EC] border-2 border-[#203B38] text-[#203B38] font-black shadow-xs'
                : 'bg-white border-[#DCE5DE] text-[#657671] hover:bg-slate-50'
            }`}
          >
            <Clock size={20} className={durationMode === 'TODAY' ? 'text-[#203B38]' : 'text-[#657671]'} />
            <span className="text-xs font-bold">{language === 'or' ? 'ଆଜି' : language === 'hi' ? 'आज' : 'Today'}</span>
          </button>

          {/* Days */}
          <button
            type="button"
            onClick={() => setDurationMode('DAYS')}
            className={`p-3 rounded-2xl flex flex-col items-center justify-center gap-1.5 border transition-all ${
              durationMode === 'DAYS'
                ? 'bg-[#E8F1EC] border-2 border-[#203B38] text-[#203B38] font-black shadow-xs'
                : 'bg-white border-[#DCE5DE] text-[#657671] hover:bg-slate-50'
            }`}
          >
            <Calendar size={20} className={durationMode === 'DAYS' ? 'text-[#203B38]' : 'text-[#657671]'} />
            <span className="text-xs font-bold">{language === 'or' ? 'କିଛି ଦିନ' : language === 'hi' ? 'कुछ दिन' : 'Days'}</span>
          </button>

          {/* Weeks */}
          <button
            type="button"
            onClick={() => setDurationMode('WEEKS')}
            className={`p-3 rounded-2xl flex flex-col items-center justify-center gap-1.5 border transition-all ${
              durationMode === 'WEEKS'
                ? 'bg-[#E8F1EC] border-2 border-[#203B38] text-[#203B38] font-black shadow-xs'
                : 'bg-white border-[#DCE5DE] text-[#657671] hover:bg-slate-50'
            }`}
          >
            <CalendarRange size={20} className={durationMode === 'WEEKS' ? 'text-[#203B38]' : 'text-[#657671]'} />
            <span className="text-xs font-bold">{language === 'or' ? 'କିଛି ସପ୍ତାହ' : language === 'hi' ? 'कुछ सप्ताह' : 'Weeks'}</span>
          </button>
        </div>

        {/* Voice Story Section (Exact Figma Audio Waveform Card) */}
        <div className="p-4 rounded-2xl bg-white border border-[#DCE5DE] shadow-xs my-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#203B38]">
              {language === 'or' ? 'ନିଜ ଭାଷାରେ ବର୍ଣ୍ଣନା କରନ୍ତୁ' : language === 'hi' ? 'अपने शब्दों में बताएं' : 'Tell us in your own words'}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E7F0E9] text-[10px] font-bold text-[#203B38] border border-[#DCE5DE]">
              <ShieldCheck size={12} className="text-[#28665C]" />
              <span>{language === 'or' ? 'ଅଡିଓ ବିଲୋପ ହେବ' : 'Original audio off'}</span>
            </span>
          </div>

          {/* Soundwave Bars Visualizer (Exact Figma 8-bar waveform) */}
          <div className="flex items-center justify-center gap-1.5 h-12 py-1">
            {[18, 28, 42, 22, 38, 46, 24, 16].map((h, i) => (
              <div
                key={i}
                className="w-1.5 bg-[#28665C] rounded-full transition-all duration-300"
                style={{
                  height: isRecording ? `${Math.max(10, (h * Math.sin(Date.now() / 200 + i) + 30))}px` : `${h}px`,
                }}
              />
            ))}
          </div>

          {/* Audio Timer */}
          <div className="text-center font-mono font-black text-lg text-[#203B38]">
            00:{seconds < 10 ? '0' + seconds : seconds} / 00:30
          </div>

          {/* Record Button */}
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => setIsRecording(!isRecording)}
              className={`p-3.5 rounded-2xl flex items-center gap-2 font-bold text-xs transition-all ${
                isRecording
                  ? 'bg-red-600 text-white shadow-md animate-pulse'
                  : 'bg-[#E7F0E9] hover:bg-[#d8e6db] text-[#203B38] border border-[#DCE5DE]'
              }`}
            >
              {isRecording ? <Square size={16} /> : <Mic size={16} className="text-[#28665C]" />}
              <span>{isRecording ? 'Stop recording' : 'Tap to speak'}</span>
            </button>
          </div>

          {/* Live Transcript Preview */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#203B38] leading-relaxed italic">
            "{activeTranscript}"
          </div>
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

export default VoiceStory;
