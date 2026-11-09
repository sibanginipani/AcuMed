import React, { useState, useEffect } from 'react';
import { Language, ClinicalFact } from '../../types';
import { Clock, Calendar, CalendarRange, Mic, MicOff, Square, ShieldCheck, ArrowRight, Volume2 } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface VoiceStoryProps {
  language: Language;
  initialDuration?: 'TODAY' | 'DAYS' | 'WEEKS';
  initialTranscript?: string;
  onVoiceRecorded: (facts: ClinicalFact[], transcript: string, duration: 'TODAY' | 'DAYS' | 'WEEKS') => void;
  onBack: () => void;
}

/**
 * Screen 9: Symptom Duration and Voice Story (Kendrapara District Hospital Design)
 */
export const VoiceStory: React.FC<VoiceStoryProps> = ({
  language,
  initialDuration = 'DAYS',
  initialTranscript,
  onVoiceRecorded,
}) => {
  const [durationMode, setDurationMode] = useState<'TODAY' | 'DAYS' | 'WEEKS'>(initialDuration);
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(12);

  const defaultTranscriptOr = 'ମୋତେ ୨ ଦିନ ହେବ କଷ୍ଟ ହେଉଛି। ଛାତି ଓ ଗଳାରେ ଚାପ ପରି ଲାଗୁଛି।';
  const defaultTranscriptHi = 'मुझे 2 दिनों से तकलीफ़ है। सीने में भारीपन व बेचैनी महसूस हो रही है।';
  const defaultTranscriptEn = 'I have had discomfort for the past 2 days with pressure and sweating.';

  const [transcript, setTranscript] = useState(
    initialTranscript ||
      (language === 'or' ? defaultTranscriptOr : language === 'hi' ? defaultTranscriptHi : defaultTranscriptEn)
  );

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
          displayName: 'Symptom Duration & Patient Story',
          rawValue: transcript,
          isNegated: false,
          isRedFlag: false,
          confidence: 0.95,
          provenanceQuote: transcript,
          audioClipDuration: `00:${seconds < 10 ? '0' + seconds : seconds}`,
        },
      ],
      transcript,
      durationMode
    );
  };

  return (
    <div className="flex flex-col justify-between flex-1 py-1 space-y-4">
      <div className="space-y-3">
        {/* Eyebrow & Title */}
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2878C7] block mb-1">
            {language === 'or' ? 'ଆପଣଙ୍କ ରୋଗ ବିବରଣୀ • ସମୟସୀମା' : language === 'hi' ? 'आपकी समस्या • समय अवधि' : 'YOUR STORY • DURATION & SPEECH'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#172B45] tracking-tight">
            {language === 'or' ? 'ଏହା କେବେଠାରୁ ଆରମ୍ଭ ହୋଇଛି?' : language === 'hi' ? 'यह कब से शुरू हुआ है?' : 'When did it start?'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] font-medium mt-1">
            {language === 'or' ? 'ଲକ୍ଷଣର ଆରମ୍ଭ ସମୟ ଏବଂ ନିଜ ସ୍ୱରରେ ସଂକ୍ଷେପରେ କୁହନ୍ତୁ।' : language === 'hi' ? 'लक्षण की शुरुआत चुनें और संक्षेप में बोलकर बताएं।' : 'Select symptom onset and speak or verify your description.'}
          </p>
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          promptText={language === 'or' ? 'ଏହା ଶୁଣନ୍ତୁ' : language === 'hi' ? 'इसे सुनें' : 'Listen to this'}
          speechText={language === 'or' ? 'ଏହି ଯନ୍ତ୍ରଣା ଆଜିଠାରୁ, କିଛି ଦିନରୁ କିମ୍ବା କିଛି ସପ୍ତାହରୁ ହେଉଛି ଚୟନ କରନ୍ତୁ।' : 'Choose when your symptoms started.'}
          language={language}
        />

        {/* 3 Duration Cards */}
        <div className="grid grid-cols-3 gap-2.5 my-2">
          {/* Today */}
          <button
            type="button"
            onClick={() => setDurationMode('TODAY')}
            className={`p-3 rounded-2xl flex flex-col items-center justify-center gap-1.5 border transition-all cursor-pointer ${
              durationMode === 'TODAY'
                ? 'bg-[#EAF3FF] border-2 border-[#2878C7] text-[#172B45] font-black shadow-xs ring-2 ring-[#2878C7]/15'
                : 'bg-white border-[#E4EAF2] text-[#64748B] hover:bg-slate-50'
            }`}
          >
            <Clock size={20} className={durationMode === 'TODAY' ? 'text-[#2878C7]' : 'text-[#64748B]'} />
            <span className="text-xs font-bold">{language === 'or' ? 'ଆଜିଠାରୁ' : language === 'hi' ? 'आज से' : 'Today'}</span>
          </button>

          {/* Days */}
          <button
            type="button"
            onClick={() => setDurationMode('DAYS')}
            className={`p-3 rounded-2xl flex flex-col items-center justify-center gap-1.5 border transition-all cursor-pointer ${
              durationMode === 'DAYS'
                ? 'bg-[#EAF3FF] border-2 border-[#2878C7] text-[#172B45] font-black shadow-xs ring-2 ring-[#2878C7]/15'
                : 'bg-white border-[#E4EAF2] text-[#64748B] hover:bg-slate-50'
            }`}
          >
            <Calendar size={20} className={durationMode === 'DAYS' ? 'text-[#2878C7]' : 'text-[#64748B]'} />
            <span className="text-xs font-bold">{language === 'or' ? '୨-୩ ଦିନ ହେବ' : language === 'hi' ? 'कुछ दिनों से' : 'A Few Days'}</span>
          </button>

          {/* Weeks */}
          <button
            type="button"
            onClick={() => setDurationMode('WEEKS')}
            className={`p-3 rounded-2xl flex flex-col items-center justify-center gap-1.5 border transition-all cursor-pointer ${
              durationMode === 'WEEKS'
                ? 'bg-[#EAF3FF] border-2 border-[#2878C7] text-[#172B45] font-black shadow-xs ring-2 ring-[#2878C7]/15'
                : 'bg-white border-[#E4EAF2] text-[#64748B] hover:bg-slate-50'
            }`}
          >
            <CalendarRange size={20} className={durationMode === 'WEEKS' ? 'text-[#2878C7]' : 'text-[#64748B]'} />
            <span className="text-xs font-bold">{language === 'or' ? '୧ ସପ୍ତାହରୁ ଅଧିକ' : language === 'hi' ? 'हफ़्तों से' : '1+ Weeks'}</span>
          </button>
        </div>

        {/* Live Audio / Transcript Input Card */}
        <div className="p-4 rounded-2xl bg-white border border-[#E4EAF2] shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#172B45] uppercase tracking-wider">
              {language === 'or' ? 'ସ୍ୱର ବା ଟାଇପ୍ ବିବରଣୀ' : language === 'hi' ? 'आवाज या विवरण' : 'Voice Story / Symptom Notes'}
            </span>
            <button
              type="button"
              onClick={() => setIsRecording(!isRecording)}
              className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                isRecording
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-[#EAF3FF] text-[#2878C7] hover:bg-blue-100'
              }`}
            >
              {isRecording ? <Square size={12} fill="white" /> : <Mic size={14} />}
              <span>{isRecording ? `00:${seconds < 10 ? '0' + seconds : seconds}` : 'Record Voice'}</span>
            </button>
          </div>

          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={3}
            className="w-full p-3 rounded-xl bg-[#F5F7FB] border border-[#E4EAF2] text-xs font-medium text-[#172B45] focus:outline-none focus:border-[#2878C7] leading-relaxed resize-none"
            placeholder="Describe your symptoms in your own words..."
          />
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleContinue}
          className="w-full py-4 px-6 rounded-2xl bg-[#2878C7] hover:bg-[#1F67B5] active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2.5 transition-all cursor-pointer"
        >
          <span>{language === 'or' ? 'ଆଗକୁ ବଢ଼ନ୍ତୁ (କାଗଜପତ୍ର ଯୋଡ଼ନ୍ତୁ)' : language === 'hi' ? 'आगे बढ़ें (कागजात)' : 'Continue to Documents'}</span>
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default VoiceStory;
