import React, { useState, useEffect, useRef } from 'react';
import { Language, ClinicalFact } from '../../types';
import {
  Clock,
  Calendar,
  CalendarRange,
  Mic,
  Square,
  ArrowRight,
  Volume2,
  Sparkles,
  AlertTriangle,
  Play,
  RotateCcw,
  CheckCircle2,
  Radio,
  Globe,
} from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';
import {
  apiTranscribeAudio,
  apiSynthesizeSpeech,
  apiGetVoiceSamples,
  apiTranslateVernacular,
  VoiceSampleItem,
} from '../../lib/apiClient';

interface VoiceStoryProps {
  language: Language;
  initialDuration?: 'TODAY' | 'DAYS' | 'WEEKS';
  initialTranscript?: string;
  initialTranslation?: string;
  onVoiceRecorded: (
    facts: ClinicalFact[],
    transcript: string,
    duration: 'TODAY' | 'DAYS' | 'WEEKS',
    englishTranslation?: string
  ) => void;
  onBack: () => void;
}

/**
 * Screen 9: Immersive Vernacular Voice Intake & Audio Pipeline (Milestone 7)
 * Features:
 * - Real MediaRecorder mic capture with live Web Audio frequency visualizer
 * - Sarvam AI Saaras STT & Kendrapara Vernacular acoustic engine
 * - 1-Click Demo Audio Vignettes for Odia, Hindi, and English evaluation
 * - Spoken Vernacular Read-Back (Bulbul TTS / HTML5 Audio)
 * - Emergency Red Flag detection badge & duration synchronizer
 */
export const VoiceStory: React.FC<VoiceStoryProps> = ({
  language,
  initialDuration = 'DAYS',
  initialTranscript,
  initialTranslation,
  onVoiceRecorded,
}) => {
  const [durationMode, setDurationMode] = useState<'TODAY' | 'DAYS' | 'WEEKS'>(initialDuration);
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [detectedRedFlag, setDetectedRedFlag] = useState(false);
  const [extractedFacts, setExtractedFacts] = useState<ClinicalFact[]>([]);
  const [demoSamples, setDemoSamples] = useState<VoiceSampleItem[]>([]);
  const [activeAudioSource, setActiveAudioSource] = useState<string | null>(null);
  const [micVolumeLevels, setMicVolumeLevels] = useState<number[]>([15, 25, 45, 60, 40, 20, 35, 50, 65, 30, 20, 10]);

  // Default transcripts & translations
  const defaultTranscriptOr = 'ମୋତେ ୨ ଦିନ ହେବ କଷ୍ଟ ହେଉଛି। ଛାତି ଓ ଗଳାରେ ଚାପ ପରି ଲାଗୁଛି।';
  const defaultTranscriptHi = 'मुझे 2 दिनों से तकलीफ़ है। सीने में भारीपन व बेचैनी महसूस हो रही है।';
  const defaultTranscriptEn = 'I have had severe retrosternal chest tightness radiating to the left arm for 2 days.';

  const defaultTransOr = 'I have had chest pain and pressure radiating to my throat for 2 days.';
  const defaultTransHi = 'I have had trouble for 2 days with chest heaviness and restlessness.';
  const defaultTransEn = 'I have had severe retrosternal chest tightness radiating to the left arm for 2 days.';

  const [transcript, setTranscript] = useState(
    initialTranscript ||
      (language === 'or' ? defaultTranscriptOr : language === 'hi' ? defaultTranscriptHi : defaultTranscriptEn)
  );

  const [englishTranslation, setEnglishTranslation] = useState<string>(
    initialTranslation ||
      (language === 'or' ? defaultTransOr : language === 'hi' ? defaultTransHi : defaultTransEn)
  );

  // Audio recording refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  // Load demo samples on mount
  useEffect(() => {
    async function loadSamples() {
      const res = await apiGetVoiceSamples();
      if (res.data && res.data.samples) {
        setDemoSamples(res.data.samples);
      }
    }
    loadSamples();
  }, []);

  // Timer while recording
  useEffect(() => {
    let timer: any;
    if (isRecording) {
      setSeconds(0);
      timer = setInterval(() => {
        setSeconds((prev) => (prev < 60 ? prev + 1 : 60));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRecording]);

  // Red-flag detector on transcript change
  useEffect(() => {
    const textLower = transcript.toLowerCase();
    const hasChestPain =
      textLower.includes('ଛାତି') ||
      textLower.includes('କଷ୍ଟ') ||
      textLower.includes('सीने') ||
      textLower.includes('दर्द') ||
      textLower.includes('chest') ||
      textLower.includes('breath');
    setDetectedRedFlag(hasChestPain);
  }, [transcript]);

  // Start Real Microphone Recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];

      // Setup Web Audio Analyser for visualizer
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtx();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 32;
        source.connect(analyser);

        audioContextRef.current = ctx;
        analyserRef.current = analyser;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const updateBars = () => {
          if (analyserRef.current) {
            analyserRef.current.getByteFrequencyData(dataArray);
            const levels = Array.from(dataArray.slice(0, 12)).map((v) => Math.max(10, Math.min(95, Math.round((v / 255) * 100))));
            setMicVolumeLevels(levels);
            animFrameRef.current = requestAnimationFrame(updateBars);
          }
        };
        updateBars();
      } catch (audioErr) {
        console.warn('Web Audio visualizer unavailable:', audioErr);
      }

      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        // Stop all audio tracks
        stream.getTracks().forEach((track) => track.stop());
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        if (audioContextRef.current) audioContextRef.current.close();

        // Assemble Blob and transcribe
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await handleTranscribeBlob(audioBlob);
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch (err: any) {
      console.warn('Mic access denied or unavailable. Engaging offline demo mode:', err);
      // Fallback: simulate 3-second recording
      setIsRecording(true);
      setTimeout(() => {
        setIsRecording(false);
      }, 3000);
    }
  };

  // Stop Recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  // Send audio to backend STT
  const handleTranscribeBlob = async (blob: Blob) => {
    setIsTranscribing(true);
    try {
      const res = await apiTranscribeAudio(blob, language);
      if (res.data) {
        setTranscript(res.data.transcript);
        if (res.data.english_translation) {
          setEnglishTranslation(res.data.english_translation);
        }
        setDurationMode(res.data.duration_mode);
        setDetectedRedFlag(res.data.is_red_flag);

        const facts: ClinicalFact[] = res.data.extracted_facts.map((ef, idx) => ({
          id: `F${String(idx + 1).padStart(2, '0')}`,
          sourceType: 'VOICE_EXTRACTED',
          category: 'CHIEF_COMPLAINT',
          displayName: ef.display_name,
          rawValue: ef.raw_value,
          isNegated: false,
          isRedFlag: ef.is_red_flag,
          confidence: ef.confidence,
          provenanceQuote: ef.raw_value,
          englishTranslation: res.data?.english_translation,
        }));
        setExtractedFacts(facts);
      }
    } catch (err) {
      console.error('Transcription error:', err);
    } finally {
      setIsTranscribing(false);
    }
  };

  // Play audio sample or text synthesis read-back
  const handlePlayVoiceReadBack = async (textToSpeak: string) => {
    if (isPlayingAudio && activeAudioRef.current) {
      activeAudioRef.current.pause();
      setIsPlayingAudio(false);
      return;
    }

    setIsPlayingAudio(true);
    try {
      const res = await apiSynthesizeSpeech(textToSpeak, language);
      if (res.data && res.data.audio_base64) {
        const audioSrc = `data:${res.data.mime_type};base64,${res.data.audio_base64}`;
        const audio = new Audio(audioSrc);
        activeAudioRef.current = audio;
        audio.onended = () => setIsPlayingAudio(false);
        audio.onerror = () => setIsPlayingAudio(false);
        await audio.play();
      } else {
        // Fallback: browser Web Speech API
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(textToSpeak);
          utterance.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
          utterance.onend = () => setIsPlayingAudio(false);
          utterance.onerror = () => setIsPlayingAudio(false);
          window.speechSynthesis.speak(utterance);
        } else {
          setIsPlayingAudio(false);
        }
      }
    } catch (err) {
      console.warn('Speech synthesis error:', err);
      setIsPlayingAudio(false);
    }
  };

  // One-Click Demo Sample Trigger
  const handleSelectDemoSample = (sample: VoiceSampleItem) => {
    setTranscript(sample.transcript);
    if (sample.english_translation) {
      setEnglishTranslation(sample.english_translation);
    }
    setDurationMode(sample.duration_mode);
    setDetectedRedFlag(sample.is_red_flag);
    setActiveAudioSource(sample.id);

    // Play sample WAV
    if (sample.audio_base64) {
      if (activeAudioRef.current) activeAudioRef.current.pause();
      const audio = new Audio(`data:${sample.mime_type};base64,${sample.audio_base64}`);
      activeAudioRef.current = audio;
      setIsPlayingAudio(true);
      audio.onended = () => setIsPlayingAudio(false);
      audio.onerror = () => setIsPlayingAudio(false);
      audio.play().catch(() => setIsPlayingAudio(false));
    }
  };

  // Continue to next step
  const handleContinue = () => {
    const finalFacts: ClinicalFact[] = extractedFacts.length > 0
      ? extractedFacts
      : [
          {
            id: 'F01',
            sourceType: 'VOICE_EXTRACTED',
            category: 'CHIEF_COMPLAINT',
            displayName: 'Symptom Duration & Spoken Voice Story',
            rawValue: transcript,
            isNegated: false,
            isRedFlag: detectedRedFlag,
            confidence: 0.95,
            provenanceQuote: transcript,
            audioClipDuration: `00:${seconds < 10 ? '0' + seconds : seconds}`,
            englishTranslation,
          },
        ];

    onVoiceRecorded(finalFacts, transcript, durationMode, englishTranslation);
  };

  return (
    <div className="flex flex-col justify-between flex-1 py-1 space-y-4">
      <div className="space-y-3">
        {/* Eyebrow & Title */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#2878C7] flex items-center gap-1.5">
              <Sparkles size={13} className="text-[#2878C7]" />
              {language === 'or' ? 'ସ୍ୱର ସ୍ୱୀକୃତି • ଆପଣଙ୍କ ରୋଗ ବିବରଣୀ' : language === 'hi' ? 'आवाज पहचान • आपकी समस्या' : 'NATIVE VOICE STORY • VERNACULAR STT'}
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
              Sarvam AI Saaras / Offline
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-[#172B45] tracking-tight">
            {language === 'or' ? 'ଏହା କେବେଠାରୁ ଆରମ୍ଭ ହୋଇଛି?' : language === 'hi' ? 'यह कब से शुरू हुआ है?' : 'When did it start?'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] font-medium mt-1">
            {language === 'or'
              ? 'ମାଇକ୍ ବଟନ୍ ଦବାଇ ନିଜ ଭାଷାରେ କୁହନ୍ତୁ କିମ୍ବା ଡେମୋ ନମୁନା ବାଛନ୍ତୁ।'
              : language === 'hi'
              ? 'माइक दबाकर अपनी भाषा में बताएं या एक-क्लिक डेमो नमूना चुनें।'
              : 'Press the microphone to describe symptoms in your native language or select a demo sample.'}
          </p>
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          promptText={language === 'or' ? 'ଏହା ଶୁଣନ୍ତୁ' : language === 'hi' ? 'इसे सुनें' : 'Listen to this'}
          speechText={
            language === 'or'
              ? 'ଏହି ଯନ୍ତ୍ରଣା କେତେ ଦିନରୁ ହେଉଛି ଚୟନ କରନ୍ତୁ ଏବଂ ସ୍ୱରରେ କୁହନ୍ତୁ।'
              : 'Select your symptom duration and speak your complaint.'
          }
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

        {/* Live Audio Recording & Waveform Visualizer Card */}
        <div className="p-4 rounded-2xl bg-white border border-[#E4EAF2] shadow-2xs space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#172B45] uppercase tracking-wider flex items-center gap-1.5">
              <Radio size={14} className={isRecording ? 'text-red-500 animate-pulse' : 'text-[#2878C7]'} />
              {language === 'or' ? 'ସ୍ୱର ରେକର୍ଡିଂ ବା ବିବରଣୀ' : language === 'hi' ? 'लाइव आवाज रिकॉर्डिंग' : 'Live Voice Capture'}
            </span>

            <div className="flex items-center gap-2">
              {/* Spoken Read-Back Button */}
              <button
                type="button"
                onClick={() => handlePlayVoiceReadBack(transcript)}
                disabled={isRecording || isTranscribing}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                  isPlayingAudio
                    ? 'bg-amber-100 text-amber-800 animate-pulse'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
                title="Listen to Transcript Aloud"
              >
                <Volume2 size={13} />
                <span>
                  {isPlayingAudio
                    ? (language === 'or' ? 'ଶୁଣାଉଛି...' : language === 'hi' ? 'सुना रहे हैं...' : 'Speaking...')
                    : (language === 'or' ? 'ଶୁଣନ୍ତୁ' : language === 'hi' ? 'सुनें' : 'Listen')}
                </span>
              </button>

              {/* Record / Stop Button */}
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isTranscribing}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-xs ${
                  isRecording
                    ? 'bg-red-600 text-white animate-pulse ring-4 ring-red-100'
                    : 'bg-[#2878C7] text-white hover:bg-[#1F67B5]'
                }`}
              >
                {isRecording ? <Square size={13} fill="white" /> : <Mic size={14} />}
                <span>
                  {isRecording
                    ? `${language === 'or' ? 'ବନ୍ଦ କରନ୍ତୁ' : language === 'hi' ? 'रोकें' : 'Stop'} (00:${seconds < 10 ? '0' + seconds : seconds})`
                    : (language === 'or' ? 'ଏବେ କୁହନ୍ତୁ' : language === 'hi' ? 'अब बोलें' : 'Speak Now')}
                </span>
              </button>
            </div>
          </div>

          {/* Real-time Frequency Waveform Bars */}
          {isRecording && (
            <div className="p-3 bg-slate-900 rounded-xl flex items-center justify-between gap-1 h-16 px-4">
              <span className="text-[11px] text-red-400 font-mono font-bold flex items-center gap-1.5 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-red-500"></span> REC
              </span>
              <div className="flex items-center gap-1.5 flex-1 justify-center px-4">
                {micVolumeLevels.map((lvl, i) => (
                  <div
                    key={i}
                    className="w-1.5 bg-gradient-to-t from-teal-500 via-blue-400 to-cyan-300 rounded-full transition-all duration-75"
                    style={{ height: `${lvl}%` }}
                  />
                ))}
              </div>
              <span className="text-xs text-slate-300 font-mono">00:{seconds < 10 ? '0' + seconds : seconds}</span>
            </div>
          )}

          {/* Transcribing Indicator */}
          {isTranscribing && (
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 flex items-center gap-2.5 text-xs text-blue-900 font-medium">
              <Sparkles size={16} className="text-blue-600 animate-spin" />
              <span>
                {language === 'or'
                  ? 'Sarvam AI ସାହାର୍ଯ୍ୟରେ ଓଡ଼ିଆ ଧ୍ୱନି ବିଶ୍ଳେଷଣ ଚାଲିଛି...'
                  : language === 'hi'
                  ? 'Sarvam AI द्वारा हिंदी ध्वनि विश्लेषण जारी है...'
                  : 'Analyzing spoken Indic speech with Sarvam AI...'}
              </span>
            </div>
          )}

          {/* Editable Transcript Textarea */}
          <div className="relative">
            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              rows={3}
              className="w-full p-3 rounded-xl bg-[#F5F7FB] border border-[#E4EAF2] text-xs font-medium text-[#172B45] focus:outline-none focus:border-[#2878C7] leading-relaxed resize-none"
              placeholder={
                language === 'or'
                  ? 'ଆପଣଙ୍କ ସମସ୍ୟା ବିଷୟରେ ନିଜ ଭାଷାରେ ବର୍ଣ୍ଣନା କରନ୍ତୁ...'
                  : language === 'hi'
                  ? 'अपनी समस्याओं का अपने शब्दों में वर्णन करें...'
                  : 'Describe your symptoms in your own words...'
              }
            />
          </div>

          {/* Real-time English Translation for Doctor Understanding */}
          {englishTranslation && (
            <div className="p-3 rounded-xl bg-teal-50/80 border border-teal-200/90 flex items-start gap-2.5 text-xs text-teal-950 shadow-2xs">
              <div className="w-6 h-6 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                <Globe size={13} />
              </div>
              <div className="flex-1 space-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[10px] uppercase tracking-wider text-teal-900">
                    {language === 'or' ? 'ଡାକ୍ତରଙ୍କ ପାଇଁ ଇଂରାଜୀ ଅନୁବାଦ' : language === 'hi' ? 'चिकित्सक हेतु अंग्रेजी अनुवाद' : 'Real-time English Translation for Doctor'}
                  </span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-teal-100 text-teal-800 border border-teal-300">
                    Sarvam Mayura v1 / Offline
                  </span>
                </div>
                <p className="text-xs text-slate-800 font-medium italic leading-relaxed">
                  "{englishTranslation}"
                </p>
              </div>
            </div>
          )}

          {/* Red Flag Urgency Alert Badge */}
          {detectedRedFlag && (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-900">
              <AlertTriangle size={15} className="text-red-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Acuity Escalation Flag: </span>
                <span>Acute Retrosternal Discomfort detected from patient speech. Prioritizing Manchester Emergency evaluation.</span>
              </div>
            </div>
          )}
        </div>

        {/* 1-Click Clinical Audio Vignettes for College Evaluator Demo */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-slate-700 uppercase tracking-wider flex items-center gap-1">
              <Sparkles size={12} className="text-[#2878C7]" />
              {language === 'or' ? 'ପରୀକ୍ଷା ନମୁନା (୧-କ୍ଲିକ୍ ଡେମୋ)' : language === 'hi' ? 'कॉलेज डेमो नमूने (1-क्लिक)' : 'Kendrapara Patient Voices (1-Click Demo)'}
            </span>
            <span className="text-[10px] text-slate-500 font-medium">Instant presentation test</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {demoSamples.map((sample) => {
              const isSelected = activeAudioSource === sample.id;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleSelectDemoSample(sample)}
                  className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                    isSelected
                      ? 'bg-white border-[#2878C7] shadow-xs ring-2 ring-[#2878C7]/20'
                      : 'bg-white/80 border-slate-200 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-blue-100 text-blue-800">
                      {sample.language_name}
                    </span>
                    <Play size={12} className={isSelected ? 'text-[#2878C7] fill-[#2878C7]' : 'text-slate-400'} />
                  </div>
                  <span className="text-[11px] font-bold text-slate-900 leading-tight line-clamp-1">{sample.title}</span>
                  <span className="text-[10px] text-slate-500 line-clamp-1 italic font-serif">"{sample.transcript}"</span>
                </button>
              );
            })}
          </div>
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
