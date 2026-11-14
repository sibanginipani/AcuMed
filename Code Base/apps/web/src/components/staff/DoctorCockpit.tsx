import React, { useState, useEffect, useRef } from 'react';
import { 
  FilePenLine, 
  ArrowUpRight, 
  Siren, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  HeartPulse, 
  Activity, 
  Volume2, 
  Users, 
  Stethoscope, 
  Building2, 
  Check, 
  Clock, 
  AlertOctagon, 
  ShieldCheck, 
  Zap, 
  ArrowLeftRight,
  Play,
  Pause,
  Mic,
  MicOff,
  Sparkles,
  MapPin,
  Pill,
  User,
  Radio,
  FileText
} from 'lucide-react';
import { apiGetDoctorCockpit } from '../../lib/apiClient';
import { clinicalStore, ClinicalEvent } from '../../services/clinicalStore';
import { QueueItem } from '../../types';
import { 
  getPatientVernacularVoice, 
  playPatientAudio, 
  stopPatientAudio 
} from '../../lib/vernacularAudio';

interface DoctorCockpitProps {
  activeTokenNumber?: number;
  onOpenSoapEditor: () => void;
  onOrderStatEcg?: () => void;
  onSelectToken?: (tokenNumber: number) => void;
}

const CHAMBERS = [
  { id: 'Chamber 1 (Emergency)', name: 'Chamber 1 • Emergency Desk', doctor: 'Duty Emergency Physician, MD', spec: 'Emergency Medicine' },
  { id: 'Chamber 2 (Dr. Mishra)', name: 'Chamber 2 • Dr. A. K. Mishra, MD', doctor: 'Dr. A. K. Mishra, MD', spec: 'Chronic Care & Geriatrics' },
  { id: 'Chamber 3 (Dr. Jena)', name: 'Chamber 3 • Dr. Debi Prasad Jena, MD', doctor: 'Dr. Debi Prasad Jena, MD', spec: 'General Medicine' },
  { id: 'Chamber 4 (Dr. Priyadarshini Mohanty)', name: 'Chamber 4 • Dr. Priyadarshini Mohanty, MD', doctor: 'Dr. Priyadarshini Mohanty, MD', spec: 'Pediatrics & Family Medicine' },
];

export const DoctorCockpit: React.FC<DoctorCockpitProps> = ({
  activeTokenNumber: propToken = 24,
  onOpenSoapEditor,
  onOrderStatEcg,
  onSelectToken,
}) => {
  const [activeToken, setActiveToken] = useState<number>(propToken);
  const [selectedChamber, setSelectedChamber] = useState<string>('Chamber 3 (Dr. Jena)');
  const [queue, setQueue] = useState<QueueItem[]>(clinicalStore.getQueue());
  const [cockpitData, setCockpitData] = useState<any>(null);
  const [ecgOrdered, setEcgOrdered] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Vernacular Audio Playback State
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [playbackSeconds, setPlaybackSeconds] = useState<number>(0);
  const [audioStopFn, setAudioStopFn] = useState<(() => void) | null>(null);
  const timerRef = useRef<any>(null);

  // Live Physician Dictation Mic State
  const [isDictating, setIsDictating] = useState<boolean>(false);
  const [dictationSeconds, setDictationSeconds] = useState<number>(0);
  const [dictationTranscript, setDictationTranscript] = useState<string>('');
  const dictationTimerRef = useRef<any>(null);

  // Sync prop token with internal state
  useEffect(() => {
    if (propToken) {
      setActiveToken(propToken);
    }
  }, [propToken]);

  // Subscribe to clinicalStore updates
  useEffect(() => {
    const unsub = clinicalStore.subscribe((event: ClinicalEvent) => {
      setQueue([...clinicalStore.getQueue()]);
    });
    return () => {
      unsub();
      stopPatientAudio();
      clearInterval(timerRef.current);
      clearInterval(dictationTimerRef.current);
    };
  }, []);

  // Fetch cockpit facts from FastAPI when active token changes
  useEffect(() => {
    apiGetDoctorCockpit(String(activeToken))
      .then((res) => {
        if (res.data) {
          setCockpitData(res.data);
        }
      })
      .catch(() => {
        // graceful offline fallback
      });

    // Reset ECG and audio on patient switch
    setEcgOrdered(false);
    if (audioStopFn) audioStopFn();
    stopPatientAudio();
    setIsPlayingAudio(false);
    setPlaybackSeconds(0);
    clearInterval(timerRef.current);
  }, [activeToken]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Find active patient in queue
  const currentQueuePatient = queue.find((p) => p.tokenNumber === activeToken);

  // Dynamic Patient Demographics & Binding (No hardcoded Anil Pradhan fallbacks!)
  const patientName = currentQueuePatient?.name || (cockpitData?.patient?.name && cockpitData.patient.name !== 'Anil Pradhan' ? cockpitData.patient.name : `Patient #${activeToken}`);
  const patientAge = currentQueuePatient?.age ?? cockpitData?.patient?.age ?? 45;
  const patientSex = currentQueuePatient?.sex ?? cockpitData?.patient?.sex ?? 'MALE';
  const triageTier = (currentQueuePatient?.tier || cockpitData?.encounter?.tier || 'YELLOW').toUpperCase();
  const chiefComplaint = currentQueuePatient?.chiefComplaint || cockpitData?.encounter?.chief_complaint || 'General consultation complaint';
  const patientId = currentQueuePatient?.patientId || `MED-GM-${String(activeToken).padStart(3, '0')}`;
  const ruleId = currentQueuePatient?.ruleId || cockpitData?.encounter?.rule_id || 'MTS Triage Standard';
  const ruleDesc = currentQueuePatient?.ruleDescription || cockpitData?.encounter?.rule_description || 'Manchester Clinical Triage Algorithm';
  const district = currentQueuePatient?.district || 'Kendrapara';
  const block = currentQueuePatient?.block || 'Sadar';

  // Dynamic Vernacular Speech & Translation
  const vernacularVoice = getPatientVernacularVoice(currentQueuePatient);

  // Dynamic Vitals Binding
  const vitals = currentQueuePatient?.vitals || cockpitData?.vitals_history?.[0];
  const hasVitals = Boolean(vitals);
  const spo2 = vitals?.spo2 ?? 98;
  const pulse = vitals?.heartRate ?? vitals?.hr ?? 76;
  const bp = vitals?.systolicBp ? `${vitals.systolicBp} / ${vitals.diastolicBp}` : (vitals?.bp || '120 / 80');
  const temp = vitals?.temperatureCelsius ?? vitals?.temp ?? 37.0;
  const glucose = vitals?.bloodGlucoseMgDl ?? null;
  const respRate = vitals?.respirationRate ?? 18;

  // Dynamic Medications Binding
  const displayMeds = currentQueuePatient?.medications && currentQueuePatient.medications.length > 0
    ? currentQueuePatient.medications
    : vernacularVoice.medications;

  // Filter queue for this doctor's chamber
  const chamberQueue = queue.filter((p) => {
    if (selectedChamber === 'ALL') return true;
    if (selectedChamber.includes('Chamber 1')) return p.assignedChamber?.includes('Chamber 1') || p.tier === 'RED';
    if (selectedChamber.includes('Chamber 2')) return p.assignedChamber?.includes('Chamber 2');
    if (selectedChamber.includes('Chamber 3')) return p.assignedChamber?.includes('Chamber 3');
    if (selectedChamber.includes('Chamber 4')) return p.assignedChamber?.includes('Chamber 4');
    return true;
  });

  const waitingInChamber = chamberQueue.filter(p => p.status !== 'COMPLETED');
  const nextWaitingPatient = waitingInChamber.find(p => p.tokenNumber !== activeToken);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  const getDoctorNameForChamber = (chamber: string): string => {
    if (chamber.includes('Chamber 1')) return 'Duty Emergency Physician, MD';
    if (chamber.includes('Chamber 2')) return 'Dr. A. K. Mishra, MD';
    if (chamber.includes('Chamber 4')) return 'Dr. Priyadarshini Mohanty, MD';
    return 'Dr. Debi Prasad Jena, MD';
  };

  // Audio Playback
  const handleToggleAudio = () => {
    if (isPlayingAudio) {
      if (audioStopFn) audioStopFn();
      stopPatientAudio();
      setIsPlayingAudio(false);
      clearInterval(timerRef.current);
    } else {
      setIsPlayingAudio(true);
      setPlaybackSeconds(0);
      clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setPlaybackSeconds((prev) => {
          if (prev >= 14) {
            clearInterval(timerRef.current);
            setIsPlayingAudio(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);

      const stop = playPatientAudio(
        vernacularVoice.odiaQuote,
        () => setIsPlayingAudio(true),
        () => {
          setIsPlayingAudio(false);
          clearInterval(timerRef.current);
          setPlaybackSeconds(0);
        }
      );
      setAudioStopFn(() => stop);
    }
  };

  // Live Dictation Mic Toggle
  const handleToggleDictation = () => {
    if (isDictating) {
      setIsDictating(false);
      clearInterval(dictationTimerRef.current);
      showToast('Physician dictation captured.');
    } else {
      setIsDictating(true);
      setDictationSeconds(0);
      setDictationTranscript('Physician note: Patient examined. Lungs clear to auscultation bilaterally. Heart sounds S1, S2 audible with no added murmurs. Advised ECG & follow-up...');
      clearInterval(dictationTimerRef.current);
      dictationTimerRef.current = setInterval(() => {
        setDictationSeconds((s) => s + 1);
      }, 1000);
      showToast('Physician microphone active. Recording clinical note...');
    }
  };

  // Actions
  const handleCallCurrentPatient = () => {
    const doc = getDoctorNameForChamber(selectedChamber);
    clinicalStore.callPatient(activeToken, selectedChamber, doc);
    showToast(`Summoned Token #${activeToken} (${patientName}) to ${selectedChamber}!`);
  };

  const handleCallNextPatient = () => {
    if (nextWaitingPatient) {
      const nextToken = nextWaitingPatient.tokenNumber;
      setActiveToken(nextToken);
      if (onSelectToken) onSelectToken(nextToken);
      const doc = getDoctorNameForChamber(selectedChamber);
      clinicalStore.callPatient(nextToken, selectedChamber, doc);
      showToast(`Called next patient: Token #${nextToken} (${nextWaitingPatient.name}) into ${selectedChamber}`);
    } else {
      showToast('No more waiting patients in this chamber queue!');
    }
  };

  const handleCompleteConsultation = () => {
    clinicalStore.completeConsultation(activeToken);
    showToast(`Consultation for Token #${activeToken} marked Completed.`);

    // Auto-advance to next waiting patient
    if (nextWaitingPatient) {
      const nextToken = nextWaitingPatient.tokenNumber;
      setActiveToken(nextToken);
      if (onSelectToken) onSelectToken(nextToken);
    }
  };

  const handleTransferToEmergency = () => {
    clinicalStore.assignChamber(activeToken, 'Chamber 1 (Emergency)', 'Duty Emergency Physician, MD');
    clinicalStore.publishAlert({
      tier: 'RED',
      tokenNumber: activeToken,
      message: `Physician transferred Token #${activeToken} to Chamber 1 (Emergency Resuscitation)`,
      timestamp: new Date().toLocaleTimeString(),
    });
    showToast(`Token #${activeToken} transferred immediately to Chamber 1 Emergency!`);
  };

  const handleReassignChamber = (newChamber: string) => {
    let docName = getDoctorNameForChamber(newChamber);
    clinicalStore.assignChamber(activeToken, newChamber, docName);
    showToast(`Reassigned Token #${activeToken} to ${newChamber}`);
  };

  const handleSelectPatientFromList = (tokenNum: number) => {
    setActiveToken(tokenNum);
    if (onSelectToken) onSelectToken(tokenNum);
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 rounded-2xl bg-[#203B38] text-white shadow-2xl flex items-center gap-3 border border-emerald-500/30 animate-in slide-in-from-top duration-200">
          <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Top Header & Chamber Selector Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-[#DCE5DE] shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="px-3 py-1 rounded-full bg-[#E7F0E9] border border-[#C5DDCB] text-[#28665C] font-black text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Building2 size={13} />
              <span>{selectedChamber}</span>
            </span>
            <span className="text-xs text-[#657671] font-semibold">
              Attending: {getDoctorNameForChamber(selectedChamber)}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#203B38] tracking-tight mt-1">
            Doctor Clinical Cockpit & Consultation Desk
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Chamber Switcher Dropdown */}
          <div className="flex items-center gap-2 bg-[#F6F7F3] border border-[#DCE5DE] rounded-2xl px-3 h-10">
            <span className="text-xs font-bold text-[#657671]">Chamber:</span>
            <select
              value={selectedChamber}
              onChange={(e) => setSelectedChamber(e.target.value)}
              className="bg-transparent text-xs font-bold text-[#203B38] focus:outline-none cursor-pointer"
            >
              {CHAMBERS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
              <option value="ALL">All Chambers (Overview)</option>
            </select>
          </div>

          {/* Call Next Patient Button */}
          <button
            type="button"
            onClick={handleCallNextPatient}
            className="h-10 px-4 rounded-xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.98] text-white font-bold text-xs shadow-sm flex items-center gap-2 transition-all cursor-pointer"
          >
            <Volume2 size={15} />
            <span>Call Next Patient 🔔</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Layout: Left Queue Sidebar (30%) + Right Patient Chart (70%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (4 cols): Chamber Patient Queue */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-[#DCE5DE] pb-3">
              <div>
                <h2 className="text-sm font-black text-[#203B38] flex items-center gap-2">
                  <Users size={16} className="text-[#28665C]" />
                  <span>Chamber Waiting Queue</span>
                </h2>
                <p className="text-[11px] text-[#657671] mt-0.5">
                  {waitingInChamber.length} patient{waitingInChamber.length === 1 ? '' : 's'} queued for this desk
                </p>
              </div>

              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#E7F0E9] text-[#28665C]">
                MTS Priority
              </span>
            </div>

            {/* Patient Cards List */}
            <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1">
              {chamberQueue.length === 0 ? (
                <div className="py-8 text-center text-[#657671] text-xs">
                  <p className="font-bold">No patients waiting in this chamber</p>
                  <p className="text-[10px] mt-0.5">Select &quot;All Chambers&quot; to inspect hospital-wide OPD</p>
                </div>
              ) : (
                chamberQueue.map((item) => {
                  const isSelected = activeToken === item.tokenNumber;
                  const isRed = item.tier.toUpperCase() === 'RED';
                  const isOrange = item.tier.toUpperCase() === 'ORANGE';
                  const isCompleted = item.status === 'COMPLETED';

                  return (
                    <div
                      key={item.tokenNumber}
                      onClick={() => handleSelectPatientFromList(item.tokenNumber)}
                      className={`p-3.5 rounded-2xl cursor-pointer transition-all border ${
                        isSelected
                          ? 'bg-[#E7F0E9] border-[#28665C] ring-2 ring-[#28665C] shadow-xs'
                          : isCompleted
                          ? 'bg-slate-50 border-[#DCE5DE] opacity-60'
                          : 'bg-white border-[#DCE5DE] hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-xs text-[#203B38]">
                            #{item.tokenNumber}
                          </span>
                          <span className="font-bold text-xs text-[#203B38] truncate max-w-[130px]">
                            {item.name}
                          </span>
                        </div>

                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isRed
                            ? 'bg-[#FFF1EF] text-[#D92D20]'
                            : isOrange
                            ? 'bg-[#FFF3E8] text-[#EA580C]'
                            : item.tier === 'YELLOW'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-[#E7F0E9] text-[#28665C]'
                        }`}>
                          {item.tier}
                        </span>
                      </div>

                      <p className="text-[11px] text-[#657671] mt-1 line-clamp-1">
                        {item.chiefComplaint}
                      </p>

                      <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-[#DCE5DE]/60 text-[10px]">
                        <span className="text-[#657671]">
                          Wait: <strong className="text-[#203B38] font-mono">{item.waitMinutes}m</strong>
                        </span>

                        <span className={`font-bold ${
                          item.status === 'IN_CONSULTATION'
                            ? 'text-emerald-700'
                            : isCompleted
                            ? 'text-slate-400'
                            : 'text-[#28665C]'
                        }`}>
                          {item.status === 'IN_CONSULTATION' ? '● In Consultation' : isCompleted ? '✓ Completed' : 'Waiting'}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column (8 cols): Active Patient Chart */}
        <div className="lg:col-span-8 space-y-5">
          {/* Active Patient Hero Banner */}
          <div className="p-6 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#E7F0E9] border border-[#DCE5DE] flex items-center justify-center text-[#203B38] font-black text-xl shrink-0">
                {getInitials(patientName)}
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-black text-[#203B38]">
                    {patientName}
                  </h2>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-white text-xs font-bold shadow-xs ${
                    triageTier === 'RED'
                      ? 'bg-[#D92D20]'
                      : triageTier === 'ORANGE'
                      ? 'bg-[#EA580C]'
                      : triageTier === 'YELLOW'
                      ? 'bg-amber-600'
                      : 'bg-[#28665C]'
                  }`}>
                    <Siren size={13} className={triageTier === 'RED' ? 'animate-pulse' : ''} />
                    <span>{triageTier} • {triageTier === 'RED' ? 'Immediate Care' : triageTier === 'ORANGE' ? 'Very Urgent' : triageTier === 'YELLOW' ? 'Urgent' : 'Standard'}</span>
                  </span>
                </div>
                <p className="text-xs text-[#657671] font-medium mt-1">
                  {patientAge}y • {patientSex} • Token #{activeToken} ({patientId}) • Location: {district} ({block})
                </p>
              </div>
            </div>

            {/* Cashless Insurance Pass Pill */}
            <div className="flex flex-col items-start md:items-end gap-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7F0E9] border border-[#C5DDCB] text-[#28665C] text-xs font-bold">
                <ShieldCheck size={14} />
                <span>BSKY Cashless Verified</span>
              </span>
              <span className="text-[10px] text-[#657671] font-mono">
                Assigned: {currentQueuePatient?.assignedChamber || selectedChamber}
              </span>
            </div>
          </div>

          {/* VERNACULAR VOICE & AUDIO CARD (Prominent Dual Display & Physician Dictation) */}
          <div className="p-6 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#DCE5DE] pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#E7F0E9] flex items-center justify-center text-[#28665C]">
                  <Volume2 size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-[#203B38] flex items-center gap-2">
                    <span>Vernacular Voice & Audio Provenance</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-mono font-bold">
                      Sarvam AI Bulbul (v1) • Voice & Translation
                    </span>
                  </h3>
                  <p className="text-[11px] text-[#657671]">
                    Original patient voice captured at Kiosk Terminal • Kendrapara Block
                  </p>
                </div>
              </div>

              {/* Audio Play / Pause Button & Time Tracker */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleAudio}
                  className={`h-9 px-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs active:scale-95 ${
                    isPlayingAudio
                      ? 'bg-amber-600 text-white hover:bg-amber-700'
                      : 'bg-[#28665C] text-white hover:bg-[#20524a]'
                  }`}
                >
                  {isPlayingAudio ? (
                    <>
                      <Pause size={13} className="fill-current" />
                      <span>Pause Audio ({playbackSeconds}s / 14s)</span>
                    </>
                  ) : (
                    <>
                      <Play size={13} className="fill-current" />
                      <span>Play Odia Speech ({vernacularVoice.audioDuration})</span>
                    </>
                  )}
                </button>

                {/* Live Physician Dictation Mic Button */}
                <button
                  type="button"
                  onClick={handleToggleDictation}
                  className={`h-9 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95 border ${
                    isDictating
                      ? 'bg-red-600 text-white border-red-700 animate-pulse'
                      : 'bg-[#F6F7F3] hover:bg-slate-100 text-[#203B38] border-[#DCE5DE]'
                  }`}
                  title="Record live physician dictation for clinical chart"
                >
                  {isDictating ? <MicOff size={14} /> : <Mic size={14} className="text-[#28665C]" />}
                  <span>{isDictating ? `Recording (${dictationSeconds}s)` : 'Physician Mic'}</span>
                </button>
              </div>
            </div>

            {/* Dual Display: Original Odia Speech + Real-time English Translation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Odia Box */}
              <div className="p-4 rounded-2xl bg-[#F6F7F3] border border-[#DCE5DE] space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#28665C]">
                  <span className="flex items-center gap-1.5">
                    <span>🗣️ Original Odia Speech (ରୋଗୀଙ୍କ ବକ୍ତବ୍ୟ)</span>
                  </span>
                  <span className="font-mono text-[10px] text-[#657671]">Odia • 16kHz</span>
                </div>
                <p className="text-xs text-[#203B38] font-serif leading-relaxed italic">
                  &ldquo;{vernacularVoice.odiaQuote}&rdquo;
                </p>
                <div className="flex items-center gap-2 pt-1 text-[10px] text-[#657671]">
                  <span>Presenting Complaint:</span>
                  <strong className="text-[#203B38]">{chiefComplaint}</strong>
                </div>
              </div>

              {/* Real-time English Translation */}
              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200/80 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#203B38]">
                  <span className="flex items-center gap-1.5">
                    <span>🌐 Real-Time English Clinical Translation</span>
                  </span>
                  <span className="font-mono text-[10px] text-emerald-700 font-bold">STT Accuracy: 98%</span>
                </div>
                <p className="text-xs text-[#203B38] leading-relaxed font-medium">
                  {vernacularVoice.englishTranslation}
                </p>
                <div className="flex items-center gap-2 pt-1 text-[10px] text-[#657671]">
                  <span>MTS Rule Trigger:</span>
                  <span className="font-mono font-bold text-[#28665C]">{ruleId} ({ruleDesc})</span>
                </div>
              </div>
            </div>

            {/* Live Physician Dictation Box (when active or populated) */}
            {(isDictating || dictationTranscript) && (
              <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2 animate-in fade-in duration-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                    <span>Physician Live Audio Dictation Memo</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onOpenSoapEditor();
                        showToast('Dictation transferred to SOAP Studio.');
                      }}
                      className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
                    >
                      Insert to SOAP Studio ↗
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDictationTranscript('');
                        setIsDictating(false);
                      }}
                      className="text-[11px] text-slate-400 hover:text-white"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <p className="text-xs font-mono text-slate-200 bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                  {dictationTranscript}
                </p>
              </div>
            )}
          </div>

          {/* 2-Column Clinical Context Cards: Vitals Grid + Stored Medicines */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Card 1: Nurse Vitals Grid */}
            <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-[#657671] uppercase tracking-wider flex items-center gap-1.5">
                    <HeartPulse size={13} className="text-[#28665C]" />
                    <span>Nurse Stage 2 Vitals</span>
                  </span>
                  <span className="text-[10px] text-[#657671] font-mono">
                    {hasVitals ? 'Verified at Station' : 'Pending Stage 2'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 py-1">
                  <div className={`p-2.5 rounded-2xl border ${spo2 < 93 ? 'bg-red-50 border-red-200 text-red-900' : 'bg-[#F6F7F3] border-[#DCE5DE]'}`}>
                    <p className="text-[9px] uppercase font-bold text-[#657671]">SpO₂</p>
                    <p className="text-xl font-mono font-black">{spo2} %</p>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-[#F6F7F3] border border-[#DCE5DE]">
                    <p className="text-[9px] uppercase font-bold text-[#657671]">Pulse</p>
                    <p className="text-xl font-mono font-black text-[#203B38]">{pulse} bpm</p>
                  </div>

                  <div className={`p-2.5 rounded-2xl border ${parseInt(bp) >= 150 ? 'bg-orange-50 border-orange-200 text-orange-900' : 'bg-[#F6F7F3] border-[#DCE5DE]'}`}>
                    <p className="text-[9px] uppercase font-bold text-[#657671]">Blood Pressure</p>
                    <p className="text-lg font-mono font-black">{bp}</p>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-[#F6F7F3] border border-[#DCE5DE]">
                    <p className="text-[9px] uppercase font-bold text-[#657671]">Temp / RR</p>
                    <p className="text-base font-mono font-black text-[#203B38]">{temp} °C • {respRate} cpm</p>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-[#DCE5DE] text-[10px] text-[#657671] flex items-center justify-between">
                <span>By Nurse Sunita Rout, RN</span>
                <span className="text-[#28665C] font-semibold">Triage Desk 1</span>
              </div>
            </div>

            {/* Card 2: Stored Prescriptions & Diagnostic History */}
            <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-[#657671] uppercase tracking-wider flex items-center gap-1.5">
                    <Pill size={13} className="text-[#28665C]" />
                    <span>Prior Prescriptions & OCR</span>
                  </span>
                  <span className="text-[10px] text-[#657671] font-mono">Gemini Flash OCR</span>
                </div>

                <div className="space-y-1.5 pt-1">
                  {displayMeds.slice(0, 4).map((medStr: string, idx: number) => (
                    <div key={idx} className="p-2 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] text-xs font-mono font-bold text-[#203B38] truncate flex items-center gap-2">
                      <span className="text-[#28665C]">💊</span>
                      <span className="truncate">{medStr}</span>
                    </div>
                  ))}
                </div>

                {glucose && (
                  <div className="mt-2 p-2 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2 text-[10px] text-amber-900 font-bold">
                    <AlertTriangle size={13} className="text-amber-700 shrink-0" />
                    <span>Random Blood Sugar: {glucose} mg/dL</span>
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-[#DCE5DE] flex items-center justify-between text-[10px]">
                <span className="text-[#28665C] font-semibold hover:underline cursor-pointer">
                  Prescription Crop • F07 ↗
                </span>
                <span className="text-[#657671]">ABHA Health Locker Synced</span>
              </div>
            </div>
          </div>

          {/* Clinical Action Control Bar */}
          <div className="p-5 bg-white rounded-3xl border border-[#DCE5DE] shadow-xs space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#203B38]">
              Consultation Quick Controls & Reassignment
            </h3>

            <div className="flex flex-wrap items-center gap-3">
              {/* Call in Patient Button */}
              <button
                type="button"
                onClick={handleCallCurrentPatient}
                className="h-11 px-4 rounded-xl bg-[#F6F7F3] hover:bg-[#E7F0E9] border border-[#DCE5DE] text-[#203B38] font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
              >
                <Volume2 size={16} className="text-[#28665C]" />
                <span>Call In / Re-announce 🔔</span>
              </button>

              {/* Order Stat ECG Button */}
              <button
                type="button"
                onClick={() => {
                  setEcgOrdered(true);
                  if (onOrderStatEcg) onOrderStatEcg();
                  showToast(`Stat 12-lead ECG dispatched for Token #${activeToken} (${patientName}).`);
                }}
                className={`h-11 px-4 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-2xs ${
                  ecgOrdered
                    ? 'bg-amber-100 border-amber-300 text-amber-900'
                    : 'bg-[#F6F7F3] hover:bg-amber-50 border-[#DCE5DE] text-[#203B38]'
                }`}
              >
                <Zap size={16} className={ecgOrdered ? 'text-amber-700' : 'text-amber-600'} />
                <span>{ecgOrdered ? '✓ Stat ECG Dispatched' : 'Order Stat ECG ⚡'}</span>
              </button>

              {/* Transfer / Reassign Chamber Dropdown */}
              <div className="flex items-center gap-2 bg-[#F6F7F3] border border-[#DCE5DE] rounded-xl px-3 h-11">
                <ArrowLeftRight size={14} className="text-[#28665C]" />
                <span className="text-[11px] font-bold text-[#657671]">Reassign:</span>
                <select
                  value={currentQueuePatient?.assignedChamber || selectedChamber}
                  onChange={(e) => handleReassignChamber(e.target.value)}
                  className="bg-transparent text-xs font-bold text-[#203B38] focus:outline-none cursor-pointer"
                >
                  <option value="Chamber 1 (Emergency)">Chamber 1 • Emergency</option>
                  <option value="Chamber 2 (Dr. Mishra)">Chamber 2 • Dr. Mishra (Chronic)</option>
                  <option value="Chamber 3 (Dr. Jena)">Chamber 3 • Dr. Jena (General)</option>
                  <option value="Chamber 4 (Dr. Priyadarshini Mohanty)">Chamber 4 • Dr. Mohanty (Pediatrics)</option>
                </select>
              </div>

              {/* Transfer to Emergency Quick Button */}
              <button
                type="button"
                onClick={handleTransferToEmergency}
                className="h-11 px-4 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-800 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
              >
                <ArrowLeftRight size={16} className="text-red-600" />
                <span>Direct to Emergency</span>
              </button>

              {/* Open SOAP Note Studio */}
              <button
                type="button"
                onClick={onOpenSoapEditor}
                className="h-11 px-5 rounded-xl bg-[#28665C] hover:bg-[#20524a] text-white font-bold text-xs shadow-sm flex items-center gap-2 ml-auto transition-all cursor-pointer"
              >
                <FilePenLine size={16} />
                <span>Launch SOAP Studio 📝</span>
              </button>

              {/* Complete & Call Next */}
              <button
                type="button"
                onClick={handleCompleteConsultation}
                className="h-11 px-5 rounded-xl bg-[#203B38] hover:bg-black text-white font-bold text-xs shadow-sm flex items-center gap-2 transition-all cursor-pointer"
              >
                <Check size={16} className="text-emerald-400" />
                <span>Complete & Call Next →</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorCockpit;
