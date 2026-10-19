import React, { useState, useEffect } from 'react';
import { Language, ClinicalFact } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { AudioVisualizer } from '../common/AudioVisualizer';
import { ArrowLeft, Mic, Square, RotateCcw, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

interface VoiceStoryProps {
  language: Language;
  onVoiceRecorded: (facts: ClinicalFact[], transcript: string) => void;
  onBack: () => void;
}

/**
 * Voice Story & Dialectal Intake Screen (Screen 9) - Responsive Civic Layout
 */
export const VoiceStory: React.FC<VoiceStoryProps> = ({
  language,
  onVoiceRecorded,
  onBack,
}) => {
  const t = TRANSLATIONS[language];
  const [isRecording, setIsRecording] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [hasRecorded, setHasRecorded] = useState(false);

  const sampleTranscript = 
    language === 'or' 
      ? t.voice.sampleOdia 
      : language === 'hi' 
        ? t.voice.sampleHindi 
        : t.voice.sampleEnglish;

  const extractedFacts: ClinicalFact[] = [
    {
      id: 'F01',
      sourceType: 'VOICE_EXTRACTED',
      category: 'SYMPTOM',
      displayName: language === 'or' ? 'ଛାତିରେ ଭୀଷଣ ଯନ୍ତ୍ରଣା (୨ ଦିନ)' : language === 'hi' ? 'सीने में तेज दर्द (२ दिन)' : 'Severe Chest Pain (2 Days)',
      rawValue: sampleTranscript,
      numericValue: 2,
      unit: 'days',
      isNegated: false,
      isRedFlag: true,
      confidence: 0.94,
      provenanceQuote: sampleTranscript.slice(0, 30),
      audioClipDuration: '0:04',
    },
    {
      id: 'F02',
      sourceType: 'VOICE_EXTRACTED',
      category: 'SYMPTOM',
      displayName: language === 'or' ? 'ପ୍ରବଳ ଝାଳ ଓ ନିଶ୍ୱାସ କଷ୍ଟ' : language === 'hi' ? 'ठंडा पसीना और सांस फूलना' : 'Sweating & Breathlessness',
      rawValue: sampleTranscript,
      isNegated: false,
      isRedFlag: true,
      confidence: 0.91,
      provenanceQuote: sampleTranscript.slice(30, 60),
      audioClipDuration: '0:03',
    },
  ];

  // Timer loop when recording
  useEffect(() => {
    let interval: any = null;
    if (isRecording) {
      interval = setInterval(() => {
        setSecondsElapsed((prev) => {
          if (prev >= 29) {
            setIsRecording(false);
            setHasRecorded(true);
            return 30;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      setHasRecorded(true);
    } else {
      setSecondsElapsed(0);
      setIsRecording(true);
      setHasRecorded(false);
    }
  };

  const handleReset = () => {
    setIsRecording(false);
    setHasRecorded(false);
    setSecondsElapsed(0);
  };

  return (
    <div className="flex flex-col justify-between select-none max-w-5xl mx-auto p-4 sm:p-6 md:p-8 space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            aria-label="Back"
          >
            <ArrowLeft size={20} />
          </button>
          <span className="text-xs sm:text-sm font-bold text-slate-500 bg-slate-100 px-3.5 py-1.5 rounded-full border border-slate-200">
            {t.common.step} 9 {t.common.of} 12
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-heading font-black text-slate-900 tracking-tight">
          {t.voice.title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
          {t.voice.subtitle}
        </p>
      </div>

      {/* Center Waveform & Push-to-Talk Mic */}
      <div className="space-y-4 py-2">
        {/* Audio Visualizer Component */}
        <div className="bg-slate-50 p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-xs">
          <AudioVisualizer
            isRecording={isRecording}
            durationSeconds={secondsElapsed}
            maxDurationSeconds={30}
          />
        </div>

        {/* Big Mic Button */}
        <div className="flex flex-col items-center justify-center py-2">
          <button
            type="button"
            onClick={toggleRecording}
            className={`h-24 w-24 sm:h-28 sm:w-28 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 transform active:scale-95 ${
              isRecording
                ? 'bg-red-600 hover:bg-red-700 text-white shadow-red-700/30 animate-pulse ring-4 ring-red-200'
                : 'bg-teal-600 hover:bg-teal-700 text-white shadow-teal-700/30 ring-4 ring-teal-100'
            }`}
            aria-label={isRecording ? t.voice.tapToStop : t.voice.tapToSpeak}
          >
            {isRecording ? <Square size={34} fill="white" /> : <Mic size={44} strokeWidth={2.2} />}
          </button>
          <p className="text-sm sm:text-base font-bold text-slate-800 mt-3.5">
            {isRecording ? t.voice.tapToStop : t.voice.tapToSpeak}
          </p>
        </div>

        {/* AI Extraction Preview: 2 Columns on Desktop */}
        {hasRecorded && (
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-teal-200 shadow-sm space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-teal-900 font-bold text-sm sm:text-base">
                <Sparkles size={18} className="text-teal-600" />
                {t.voice.transcribedTitle}
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="text-slate-700 hover:text-slate-900 flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <RotateCcw size={14} /> {t.voice.recordAgain}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Transcript text */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">
                  Audio Speech Transcript:
                </p>
                <p className="text-sm sm:text-base text-slate-900 font-semibold leading-relaxed">
                  "{sampleTranscript}"
                </p>
              </div>

              {/* Extracted Clinical Fact Chips */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">
                  {t.voice.factsTitle}
                </p>
                <div className="flex flex-wrap gap-2">
                  {extractedFacts.map((fact) => (
                    <span
                      key={fact.id}
                      className="text-xs sm:text-sm px-3.5 py-2 rounded-xl bg-red-50 border border-red-200 text-red-950 flex items-center gap-2 font-bold shadow-xs"
                    >
                      <CheckCircle2 size={16} className="text-red-600" /> {fact.displayName}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Continue Action */}
      <div className="pt-2">
        <button
          type="button"
          disabled={!hasRecorded && !isRecording}
          onClick={() => onVoiceRecorded(extractedFacts, sampleTranscript)}
          className={`w-full py-4 sm:py-5 px-6 rounded-2xl font-heading font-bold text-base sm:text-lg transition-all flex items-center justify-center gap-2.5 ${
            hasRecorded || isRecording
              ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-lg shadow-teal-700/20 active:scale-[0.99]'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          <span>{hasRecorded ? t.voice.continueBtn : t.voice.tapToSpeak}</span>
          <ArrowRight size={22} />
        </button>
      </div>
    </div>
  );
};

export default VoiceStory;
