import React, { useState, useEffect } from 'react';
import { Language, ClinicalFact } from '../../types';
import { AudioVisualizer } from '../common/AudioVisualizer';
import { ArrowLeft, Mic, Square, Play, RotateCcw, Sparkles, CheckCircle2 } from 'lucide-react';

interface VoiceStoryProps {
  language: Language;
  onVoiceRecorded: (facts: ClinicalFact[], transcript: string) => void;
  onBack: () => void;
}

/**
 * Voice Story & Dialectal Intake Screen (Screen 9)
 * 
 * Clinical & Technological Core:
 * Under WHO guidelines, forcing rural patients into rigid multiple-choice forms misses
 * critical contextual nuances (e.g., pain occurring when climbing stairs, sensation of
 * heaviness like an elephant sitting on chest).
 * 
 * This screen provides:
 * 1. Push-to-talk voice recording with acoustic visualizer biofeedback.
 * 2. 30-second bounded intake to prevent rambling while capturing complete narrative.
 * 3. Real-time dialectal Odia/Hindi transcription and clinical fact extraction preview.
 */
export const VoiceStory: React.FC<VoiceStoryProps> = ({
  language,
  onVoiceRecorded,
  onBack,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [hasRecorded, setHasRecorded] = useState(false);

  // Simulated transcription & extraction based on Token #42 (Ramesh Patel)
  const simulatedTranscriptOdia =
    'ମୋ ଛାତିରେ ଦୁଇ ଦିନ ହେଲା ପ୍ରବଳ ଯନ୍ତ୍ରଣା ହେଉଛି, ବାମ ହାତକୁ ଯାଉଛି। ସାଙ୍ଗରେ ଝାଳ ବୋହୁଛି ଏବଂ ନିଶ୍ୱାସ ନେବାରେ କଷ୍ଟ ହେଉଛି।';
  const simulatedTranscriptEnglish =
    'I have severe crushing chest pain since two days, radiating down my left arm. I am sweating profusely and having shortness of breath.';

  const extractedFacts: ClinicalFact[] = [
    {
      id: 'F01',
      sourceType: 'VOICE_EXTRACTED',
      category: 'SYMPTOM',
      displayName: 'Crushing Retrosternal Pain (2 Days)',
      rawValue: 'ଛାତି ଯନ୍ତ୍ରଣା (ଦୁଇ ଦିନ)',
      numericValue: 2,
      unit: 'days',
      isNegated: false,
      isRedFlag: true,
      confidence: 0.94,
      provenanceQuote: 'ମୋ ଛାତିରେ ଦୁଇ ଦିନ ହେଲା ପ୍ରବଳ ଯନ୍ତ୍ରଣା ହେଉଛି',
      audioClipDuration: '0:04',
    },
    {
      id: 'F02',
      sourceType: 'VOICE_EXTRACTED',
      category: 'SYMPTOM',
      displayName: 'Cold Diaphoresis & Dyspnea',
      rawValue: 'ଝାଳ ବୋହୁଛି ଓ ନିଶ୍ୱାସ କଷ୍ଟ',
      isNegated: false,
      isRedFlag: true,
      confidence: 0.91,
      provenanceQuote: 'ସାଙ୍ଗରେ ଝାଳ ବୋହୁଛି ଏବଂ ନିଶ୍ୱାସ ନେବାରେ କଷ୍ଟ ହେଉଛି',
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
    <div className="flex flex-col h-full max-w-md mx-auto p-6 justify-between select-none overflow-y-auto">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <span className="text-xs font-mono text-neutral-500">Step 9 of 10</span>
        </div>

        <h2 className="text-xl font-heading font-bold text-white tracking-tight">
          ନିଜ ଭାଷାରେ କୁହନ୍ତୁ (Voice Story)
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          Tell your symptoms naturally in Odia, Sambalpuri, or Hindi (Max 30s)
        </p>
      </div>

      {/* Center Waveform & Push-to-Talk Mic */}
      <div className="my-auto py-4 space-y-4">
        {/* Audio Visualizer Component */}
        <AudioVisualizer
          isRecording={isRecording}
          durationSeconds={secondsElapsed}
          maxDurationSeconds={30}
        />

        {/* Big Mic Button */}
        <div className="flex flex-col items-center justify-center pt-2">
          <button
            type="button"
            onClick={toggleRecording}
            className={`h-24 w-24 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 transform active:scale-95 ${
              isRecording
                ? 'bg-red-500 hover:bg-red-600 text-white shadow-[0_0_40px_rgba(239,68,68,0.5)] animate-pulse'
                : 'bg-gradient-to-tr from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-neutral-950 shadow-[0_0_35px_rgba(20,184,166,0.35)]'
            }`}
          >
            {isRecording ? <Square size={32} /> : <Mic size={38} strokeWidth={2.5} />}
          </button>
          <p className="text-xs font-semibold text-neutral-300 mt-3">
            {isRecording ? 'ଚିପି ରେକର୍ଡ ବନ୍ଦ କରନ୍ତୁ (Tap to Stop)' : 'ମାଇକ୍ ଚିପି କହିବା ଆରମ୍ଭ କରନ୍ତୁ (Tap to Speak)'}
          </p>
        </div>

        {/* Live / Simulated AI Extraction Preview */}
        {hasRecorded && (
          <div className="p-4 rounded-2xl bg-neutral-900/90 border border-teal-500/30 space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-teal-300 font-semibold">
                <Sparkles size={14} /> AI Speech Transcribed
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="text-neutral-400 hover:text-white flex items-center gap-1 text-[11px]"
              >
                <RotateCcw size={12} /> Record Again
              </button>
            </div>

            {/* Transcript text */}
            <div className="text-xs bg-black/40 p-2.5 rounded-xl border border-white/5 space-y-1">
              <p className="text-white font-medium leading-relaxed font-heading">
                "{simulatedTranscriptOdia}"
              </p>
              <p className="text-[11px] text-neutral-400 italic">
                Translation: "{simulatedTranscriptEnglish}"
              </p>
            </div>

            {/* Extracted Clinical Fact Chips */}
            <div>
              <p className="text-[10px] text-neutral-400 uppercase tracking-wider font-semibold mb-1.5">
                Extracted Clinical Facts:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {extractedFacts.map((fact) => (
                  <span
                    key={fact.id}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-500/30 text-red-300 flex items-center gap-1 font-medium"
                  >
                    <CheckCircle2 size={12} /> {fact.displayName}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Continue Action */}
      <div className="pt-2 pb-2">
        <button
          type="button"
          disabled={!hasRecorded && !isRecording}
          onClick={() => onVoiceRecorded(extractedFacts, simulatedTranscriptOdia)}
          className={`w-full py-4 rounded-2xl font-heading font-bold text-base transition-all duration-200 ${
            hasRecorded || isRecording
              ? 'bg-gradient-to-r from-teal-500 to-emerald-400 text-neutral-950 shadow-[0_8px_25px_rgba(20,184,166,0.35)] active:scale-[0.98]'
              : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
          }`}
        >
          {hasRecorded ? 'ପୁରୁଣା ପ୍ରେସକ୍ରିପ୍ସନ୍ ଅପଲୋଡ୍ / Next &rarr;' : 'କଥା କହିବା ପରେ ଆଗକୁ ଯାଆନ୍ତୁ'}
        </button>
      </div>
    </div>
  );
};

export default VoiceStory;
