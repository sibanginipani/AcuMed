import React, { useState, useEffect, useMemo } from 'react';
import { QueueItem } from '../../types';
import { fetchQueueFromSupabase, supabase, isSupabaseConfigured } from '../../lib/supabase';
import { clinicalStore, ClinicalEvent } from '../../services/clinicalStore';
import { 
  getPatientVernacularVoice, 
  playPatientAudio, 
  stopPatientAudio 
} from '../../lib/vernacularAudio';
import { synthesizeAndPlaySarvamVoice, broadcastQueueTokenAnnouncement } from '../../lib/sarvamVoice';
import { 
  HeartPulse, 
  Siren, 
  Clock, 
  ArrowRight, 
  ArrowUpRight, 
  Volume2, 
  AlertOctagon, 
  CheckCircle2, 
  Users, 
  AlertTriangle,
  Stethoscope,
  Filter,
  RefreshCw,
  PlusCircle,
  Building2,
  Play,
  Pause,
  Search,
  LayoutGrid,
  List,
  Baby,
  X,
  MapPin,
  Activity,
  Check,
  ChevronDown
} from 'lucide-react';

interface NurseQueueBoardProps {
  onOpenVitalsModal: (patient: QueueItem) => void;
  onSelectPatientForDoctor: (tokenNumber: number) => void;
}

type FilterCategory = 
  | 'ALL' 
  | 'CRITICAL' 
  | 'CHAMBER_1' 
  | 'CHAMBER_2' 
  | 'CHAMBER_3' 
  | 'CHAMBER_4' 
  | 'NEEDS_VITALS';

export const NurseQueueBoard: React.FC<NurseQueueBoardProps> = ({
  onOpenVitalsModal,
  onSelectPatientForDoctor,
}) => {
  const [queue, setQueue] = useState<QueueItem[]>(clinicalStore.getQueue());
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [liveAlert, setLiveAlert] = useState<{ tokenNumber: number; patientName: string; rule: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Audio Popover / Player State
  const [activeAudioPatient, setActiveAudioPatient] = useState<QueueItem | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [audioPlaybackStopFn, setAudioPlaybackStopFn] = useState<(() => void) | null>(null);

  // Subscribe to clinicalStore broadcast bus
  useEffect(() => {
    const unsub = clinicalStore.subscribe((event: ClinicalEvent) => {
      if (
        event.type === 'QUEUE_UPDATED' || 
        event.type === 'PATIENT_INTAKE_SUBMITTED' || 
        event.type === 'VITALS_LOGGED' ||
        event.type === 'PATIENT_CALLED'
      ) {
        setQueue(clinicalStore.getQueue());
      }

      if (event.type === 'RED_FLAG_ALERT') {
        setLiveAlert({
          tokenNumber: event.payload.tokenNumber,
          patientName: event.payload.patientName || 'Emergency Patient',
          rule: event.payload.rule || 'Severe Red-Flag Condition',
        });
        // Announce Red Flag Alert using Sarvam AI Neural Voice
        synthesizeAndPlaySarvamVoice(`Emergency Red Flag alert for Token number ${event.payload.tokenNumber}`, {
          language: 'en',
          speaker: 'meera',
        }).catch(() => {
          // Voice fallback handled inside service
        });
      }
    });

    // Cloud Supabase Realtime synchronization (if configured)
    if (isSupabaseConfigured) {
      fetchQueueFromSupabase().then((items) => {
        if (items && items.length > 0) {
          setQueue(items);
        }
      });

      const channel = supabase
        .channel('public:encounters')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'encounters' }, () => {
          fetchQueueFromSupabase().then((items) => {
            if (items && items.length > 0) setQueue(items);
          });
        })
        .subscribe();

      return () => {
        unsub();
        supabase.removeChannel(channel);
        stopPatientAudio();
      };
    }

    return () => {
      unsub();
      stopPatientAudio();
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Instant Search & Filtering
  const filteredQueue = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return queue.filter((item) => {
      // Chamber & Status Category Filter
      if (activeFilter === 'CRITICAL') {
        const isCrit = item.tier === 'RED' || item.tier === 'ORANGE';
        if (!isCrit) return false;
      } else if (activeFilter === 'CHAMBER_1') {
        const isCh1 = item.assignedChamber?.includes('Chamber 1') || item.tier === 'RED';
        if (!isCh1) return false;
      } else if (activeFilter === 'CHAMBER_2') {
        if (!item.assignedChamber?.includes('Chamber 2')) return false;
      } else if (activeFilter === 'CHAMBER_3') {
        if (!item.assignedChamber?.includes('Chamber 3')) return false;
      } else if (activeFilter === 'CHAMBER_4') {
        if (!item.assignedChamber?.includes('Chamber 4')) return false;
      } else if (activeFilter === 'NEEDS_VITALS') {
        if (item.vitalsLogged) return false;
      }

      // Text Query Search (Token, Name, District, Block, Complaint, ID)
      if (q) {
        const tokenMatch = item.tokenNumber.toString().includes(q);
        const nameMatch = item.name.toLowerCase().includes(q);
        const districtMatch = (item.district || '').toLowerCase().includes(q);
        const blockMatch = (item.block || '').toLowerCase().includes(q);
        const complaintMatch = (item.chiefComplaint || '').toLowerCase().includes(q);
        const idMatch = (item.patientId || '').toLowerCase().includes(q);
        const chamberMatch = (item.assignedChamber || '').toLowerCase().includes(q);
        return tokenMatch || nameMatch || districtMatch || blockMatch || complaintMatch || idMatch || chamberMatch;
      }

      return true;
    });
  }, [queue, activeFilter, searchQuery]);

  // Calculate Metrics
  const totalWaiting = queue.filter(q => q.status !== 'COMPLETED').length;
  const criticalCount = queue.filter(q => (q.tier === 'RED' || q.tier === 'ORANGE') && q.status !== 'COMPLETED').length;
  const pendingVitalsCount = queue.filter(q => !q.vitalsLogged && q.status !== 'COMPLETED').length;
  const chamber1Count = queue.filter(q => (q.assignedChamber?.includes('Chamber 1') || q.tier === 'RED') && q.status !== 'COMPLETED').length;
  const chamber2Count = queue.filter(q => q.assignedChamber?.includes('Chamber 2') && q.status !== 'COMPLETED').length;
  const chamber3Count = queue.filter(q => q.assignedChamber?.includes('Chamber 3') && q.status !== 'COMPLETED').length;
  const chamber4Count = queue.filter(q => q.assignedChamber?.includes('Chamber 4') && q.status !== 'COMPLETED').length;

  // Color-blind safe badges (Color + Distinct Shape Icon + High-Contrast Text)
  const tierBadge = (tier: string) => {
    const t = tier.toUpperCase();
    switch (t) {
      case 'RED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D92D20] text-white text-xs font-bold shadow-xs">
            <AlertOctagon size={12} className="animate-pulse" />
            <span>Red • Immediate</span>
          </span>
        );
      case 'ORANGE':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white text-xs font-bold shadow-xs">
            <Siren size={12} />
            <span>Orange • Very Urgent</span>
          </span>
        );
      case 'YELLOW':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF3E8] border border-[#FDBA74] text-[#80500C] text-xs font-bold">
            <Clock size={12} />
            <span>Yellow • Urgent</span>
          </span>
        );
      case 'GREEN':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] text-[#28665C] text-xs font-bold">
            <CheckCircle2 size={12} />
            <span>Green • Standard</span>
          </span>
        );
    }
  };

  const handleCallPatient = (e: React.MouseEvent, tokenNumber: number, chamber?: string) => {
    e.stopPropagation();
    const targetChamber = chamber || 'Chamber 3 (Dr. Jena)';
    clinicalStore.callPatient(tokenNumber, targetChamber);
    showToast(`Summoned Token #${tokenNumber} via Public Chime to ${targetChamber}`);
  };

  const handleChamberChange = (e: React.ChangeEvent<HTMLSelectElement>, tokenNumber: number) => {
    e.stopPropagation();
    const newChamber = e.target.value;
    let docName = 'Dr. Debi Prasad Jena, MD';
    if (newChamber.includes('Chamber 1')) docName = 'Duty Emergency Physician, MD';
    else if (newChamber.includes('Chamber 2')) docName = 'Dr. A. K. Mishra, MD';
    else if (newChamber.includes('Chamber 4')) docName = 'Dr. Priyadarshini Mohanty, MD';

    clinicalStore.assignChamber(tokenNumber, newChamber, docName);
    showToast(`Reassigned Token #${tokenNumber} to ${newChamber}`);
  };

  // Audio Playback Handler
  const handleOpenAudioPopover = (e: React.MouseEvent, patient: QueueItem) => {
    e.stopPropagation();
    if (activeAudioPatient?.tokenNumber === patient.tokenNumber && isPlayingAudio) {
      if (audioPlaybackStopFn) audioPlaybackStopFn();
      setIsPlayingAudio(false);
      return;
    }

    setActiveAudioPatient(patient);
    const voiceData = getPatientVernacularVoice(patient);
    
    // Stop any existing playback
    if (audioPlaybackStopFn) audioPlaybackStopFn();

    const stopFn = playPatientAudio(
      voiceData.odiaQuote,
      () => setIsPlayingAudio(true),
      () => setIsPlayingAudio(false)
    );
    setAudioPlaybackStopFn(() => stopFn);
  };

  const handleStopAudio = () => {
    if (audioPlaybackStopFn) audioPlaybackStopFn();
    stopPatientAudio();
    setIsPlayingAudio(false);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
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

      {/* Top Header & Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-[#DCE5DE] shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-1 rounded-full bg-[#E7F0E9] border border-[#C5DDCB] text-[#28665C] font-black text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Activity size={13} />
              <span>Real-Time Triage Engine</span>
            </span>
            <span className="text-xs text-[#657671] font-semibold flex items-center gap-1">
              <MapPin size={12} className="text-[#28665C]" />
              <span>Kendrapara District Hospital • Central OPD Desk</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#203B38] tracking-tight">
            Nurse Triage Station & OPD Dispatch
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F6F7F3] border border-[#DCE5DE] text-xs font-bold text-[#28665C]">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Clinical Bus Synchronized</span>
          </div>

          <button
            type="button"
            onClick={() => {
              setQueue([...clinicalStore.getQueue()]);
              showToast('Refreshed triage queue.');
            }}
            className="h-10 px-4 rounded-xl bg-white hover:bg-[#F6F7F3] border border-[#DCE5DE] text-[#203B38] font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-xs active:scale-[0.98]"
            title="Refresh Queue"
          >
            <RefreshCw size={14} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Live Incoming Emergency Alert Banner */}
      {liveAlert && (
        <div className="p-5 rounded-3xl bg-red-600 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 animate-bounce">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <AlertOctagon size={28} className="animate-spin text-white" />
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-red-200 font-bold">
                CRITICAL INCOMING EMERGENCY • TOKEN #{liveAlert.tokenNumber}
              </p>
              <h2 className="text-lg font-black text-white">
                {liveAlert.patientName} — {liveAlert.rule}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                clinicalStore.assignChamber(liveAlert.tokenNumber, 'Chamber 1 (Emergency)', 'Duty Emergency Physician, MD');
                clinicalStore.callPatient(liveAlert.tokenNumber, 'Chamber 1 (Emergency)');
                showToast(`Directing Token #${liveAlert.tokenNumber} to Chamber 1 (Emergency)!`);
                setLiveAlert(null);
              }}
              className="px-4 py-2.5 rounded-xl bg-white text-red-700 font-bold text-xs hover:bg-red-50 transition-colors shadow-sm cursor-pointer"
            >
              Direct to Chamber 1 (Emergency) ↗
            </button>
            <button
              type="button"
              onClick={() => setLiveAlert(null)}
              className="px-3.5 py-2.5 rounded-xl bg-red-700 text-white text-xs font-bold hover:bg-red-800 transition-colors cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* KPI Cards: Executive Dispatch Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total In Queue */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-[#657671] uppercase tracking-wider">
              Total In Queue
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#E7F0E9] flex items-center justify-center text-[#28665C]">
              <Users size={16} />
            </div>
          </div>
          <div>
            <p className="text-3xl font-black font-mono text-[#203B38]">{totalWaiting}</p>
            <p className="text-xs text-[#657671] mt-1 font-medium">Active patients in OPD</p>
          </div>
        </div>

        {/* Immediate Red Flags */}
        <div className={`p-5 rounded-3xl border shadow-xs transition-colors flex flex-col justify-between ${
          criticalCount > 0 ? 'bg-red-50/80 border-red-200' : 'bg-white border-[#DCE5DE]'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-red-700 uppercase tracking-wider">
              Acute Emergencies
            </span>
            <div className="w-8 h-8 rounded-xl bg-red-100 flex items-center justify-center text-red-600">
              <AlertTriangle size={16} className="animate-pulse" />
            </div>
          </div>
          <div>
            <p className="text-3xl font-black font-mono text-red-600">{criticalCount}</p>
            <p className="text-xs text-red-700 font-semibold mt-1">
              {criticalCount > 0 ? 'Direct to Chamber 1 immediately' : 'No acute alarms pending'}
            </p>
          </div>
        </div>

        {/* Awaiting Vitals */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-[#657671] uppercase tracking-wider">
              Pending Vitals
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
              <HeartPulse size={16} />
            </div>
          </div>
          <div>
            <p className="text-3xl font-black font-mono text-amber-700">{pendingVitalsCount}</p>
            <p className="text-xs text-[#657671] mt-1 font-medium">Stage 2 screening required</p>
          </div>
        </div>

        {/* Active Chamber Breakdown */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-[#657671] uppercase tracking-wider">
              Chamber Load
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#E7F0E9] flex items-center justify-center text-[#28665C]">
              <Building2 size={16} />
            </div>
          </div>
          <div>
            <div className="grid grid-cols-2 gap-1.5 text-xs font-mono font-bold text-[#203B38]">
              <span>Ch.1: <span className="text-red-600">{chamber1Count}</span></span>
              <span>Ch.2: <span className="text-amber-700">{chamber2Count}</span></span>
              <span>Ch.3: <span className="text-emerald-700">{chamber3Count}</span></span>
              <span>Ch.4: <span className="text-teal-700">{chamber4Count}</span></span>
            </div>
            <p className="text-[11px] text-[#657671] mt-1.5 font-medium">4 active clinical chambers</p>
          </div>
        </div>
      </div>

      {/* Control Toolbar: Instant Search, Filter Chips & View Mode Toggle */}
      <div className="bg-white p-4 rounded-3xl border border-[#DCE5DE] shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Instant Search Bar */}
          <div className="relative flex-1 max-w-lg">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#657671]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by token, name, district, block, or chief complaint..."
              className="w-full h-11 pl-10 pr-9 rounded-2xl bg-[#F6F7F3] border border-[#DCE5DE] text-xs font-bold text-[#203B38] placeholder:text-[#90A49E] focus:outline-none focus:border-[#28665C] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#657671] hover:text-[#203B38]"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Right Controls: View Toggle & Record Count */}
          <div className="flex items-center gap-3 self-end md:self-auto">
            <span className="text-xs font-bold text-[#657671] font-mono">
              Showing {filteredQueue.length} of {queue.length}
            </span>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-[#F6F7F3] border border-[#DCE5DE] rounded-2xl p-1">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`h-9 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-[#28665C] text-white shadow-xs'
                    : 'text-[#657671] hover:text-[#203B38]'
                }`}
                title="Table View"
              >
                <List size={14} />
                <span>Table</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`h-9 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#28665C] text-white shadow-xs'
                    : 'text-[#657671] hover:text-[#203B38]'
                }`}
                title="Visual Card Grid View"
              >
                <LayoutGrid size={14} />
                <span>Card Grid</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#DCE5DE]/60">
          <button
            type="button"
            onClick={() => setActiveFilter('ALL')}
            className={`h-8 px-3.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeFilter === 'ALL'
                ? 'bg-[#28665C] text-white shadow-xs'
                : 'bg-[#F6F7F3] border border-[#DCE5DE] text-[#657671] hover:text-[#203B38]'
            }`}
          >
            All Patients ({queue.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter('CRITICAL')}
            className={`h-8 px-3.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeFilter === 'CRITICAL'
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-red-50 border border-red-200 text-red-700 hover:bg-red-100'
            }`}
          >
            <Siren size={12} />
            <span>Acute Emergencies ({criticalCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter('CHAMBER_1')}
            className={`h-8 px-3.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeFilter === 'CHAMBER_1'
                ? 'bg-[#28665C] text-white shadow-xs'
                : 'bg-[#F6F7F3] border border-[#DCE5DE] text-[#657671] hover:text-[#203B38]'
            }`}
          >
            <span>Ch.1 • Emergency ({chamber1Count})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter('CHAMBER_2')}
            className={`h-8 px-3.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeFilter === 'CHAMBER_2'
                ? 'bg-[#28665C] text-white shadow-xs'
                : 'bg-[#F6F7F3] border border-[#DCE5DE] text-[#657671] hover:text-[#203B38]'
            }`}
          >
            <span>Ch.2 • Dr. Mishra ({chamber2Count})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter('CHAMBER_3')}
            className={`h-8 px-3.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeFilter === 'CHAMBER_3'
                ? 'bg-[#28665C] text-white shadow-xs'
                : 'bg-[#F6F7F3] border border-[#DCE5DE] text-[#657671] hover:text-[#203B38]'
            }`}
          >
            <span>Ch.3 • Dr. Jena ({chamber3Count})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter('CHAMBER_4')}
            className={`h-8 px-3.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeFilter === 'CHAMBER_4'
                ? 'bg-[#28665C] text-white shadow-xs'
                : 'bg-[#F6F7F3] border border-[#DCE5DE] text-[#657671] hover:text-[#203B38]'
            }`}
          >
            <span>Ch.4 • Dr. Mohanty ({chamber4Count})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter('NEEDS_VITALS')}
            className={`h-8 px-3.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeFilter === 'NEEDS_VITALS'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-amber-50 border border-amber-200 text-amber-800 hover:bg-amber-100'
            }`}
          >
            <HeartPulse size={12} />
            <span>Needs Vitals ({pendingVitalsCount})</span>
          </button>
        </div>
      </div>

      {/* Floating Vernacular Audio Player Popover Modal */}
      {activeAudioPatient && (
        <div className="p-5 rounded-3xl bg-[#203B38] text-white shadow-2xl border border-emerald-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-in fade-in duration-200">
          <div className="flex items-start gap-4">
            <button
              type="button"
              onClick={() => {
                if (isPlayingAudio) {
                  handleStopAudio();
                } else {
                  const voiceData = getPatientVernacularVoice(activeAudioPatient);
                  const stopFn = playPatientAudio(
                    voiceData.odiaQuote,
                    () => setIsPlayingAudio(true),
                    () => setIsPlayingAudio(false)
                  );
                  setAudioPlaybackStopFn(() => stopFn);
                }
              }}
              className="w-12 h-12 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-[#203B38] flex items-center justify-center shrink-0 shadow-md transition-transform active:scale-95 cursor-pointer"
              title={isPlayingAudio ? 'Pause Audio' : 'Play Odia Recording'}
            >
              {isPlayingAudio ? <Pause size={20} className="fill-current" /> : <Play size={20} className="fill-current ml-0.5" />}
            </button>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black px-2 py-0.5 rounded-md bg-white/10 text-emerald-300">
                  TOKEN #{activeAudioPatient.tokenNumber}
                </span>
                <span className="text-sm font-bold text-white">
                  {activeAudioPatient.name} ({activeAudioPatient.age}y / {activeAudioPatient.sex})
                </span>
                <span className="text-[11px] text-emerald-300 font-mono">
                  • {getPatientVernacularVoice(activeAudioPatient).audioDuration} duration
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-500/30">
                  Sarvam AI Bulbul Voice
                </span>
                {isPlayingAudio && (
                  <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-bold animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    Playing Kiosk Recording...
                  </span>
                )}
              </div>

              {/* Dual Language Box: Odia & English */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                <div className="p-2.5 rounded-xl bg-white/10 border border-white/10 text-xs text-emerald-100 font-serif italic">
                  <span className="text-[10px] uppercase font-bold text-emerald-300 block not-italic font-sans mb-0.5">
                    🗣️ Odia Vernacular (ଆଂଚଳିକ ଭଏସ)
                  </span>
                  &ldquo;{getPatientVernacularVoice(activeAudioPatient).odiaQuote}&rdquo;
                </div>
                <div className="p-2.5 rounded-xl bg-white/10 border border-white/10 text-xs text-white">
                  <span className="text-[10px] uppercase font-bold text-emerald-300 block font-sans mb-0.5">
                    🌐 English Clinical Translation
                  </span>
                  {getPatientVernacularVoice(activeAudioPatient).englishTranslation}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
            <button
              type="button"
              onClick={() => {
                onOpenVitalsModal(activeAudioPatient);
                handleStopAudio();
                setActiveAudioPatient(null);
              }}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Record Vitals
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectPatientForDoctor(activeAudioPatient.tokenNumber);
                handleStopAudio();
                setActiveAudioPatient(null);
              }}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#203B38] text-xs font-black transition-colors cursor-pointer"
            >
              Doctor Cockpit ↗
            </button>
            <button
              type="button"
              onClick={() => {
                handleStopAudio();
                setActiveAudioPatient(null);
              }}
              className="p-2 rounded-xl text-white/60 hover:text-white transition-colors cursor-pointer"
              title="Close Audio Bar"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* VIEW MODE 1: MODERN TABLE VIEW */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-3xl border border-[#DCE5DE] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCE5DE] bg-[#F6F7F3] text-[11px] font-bold text-[#657671] uppercase tracking-wider font-mono">
                  <th className="py-4 px-5">Token</th>
                  <th className="py-4 px-5">Patient & Origin</th>
                  <th className="py-4 px-4">Triage Urgency</th>
                  <th className="py-4 px-5">Chief Complaint & Vernacular Audio</th>
                  <th className="py-4 px-4">Vitals Status</th>
                  <th className="py-4 px-5">Assigned Chamber</th>
                  <th className="py-4 px-4">Wait Time</th>
                  <th className="py-4 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4EAF2] text-xs">
                {filteredQueue.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-[#657671]">
                      <Users size={32} className="mx-auto mb-2 text-[#90A49E]" />
                      <p className="font-bold text-sm text-[#203B38]">No patients matched your filter</p>
                      <p className="text-xs mt-1">Try clearing the search query or selecting &quot;All Patients&quot;</p>
                    </td>
                  </tr>
                ) : (
                  filteredQueue.map((p) => {
                    const isRed = p.tier.toUpperCase() === 'RED';
                    const isOrange = p.tier.toUpperCase() === 'ORANGE';
                    const chamber = p.assignedChamber || (isRed || isOrange ? 'Chamber 1 (Emergency)' : 'Chamber 3 (Dr. Jena)');
                    const inConsult = p.status === 'IN_CONSULTATION';
                    const voice = getPatientVernacularVoice(p);

                    return (
                      <tr
                        key={p.tokenNumber}
                        onClick={() => onOpenVitalsModal(p)}
                        className={`cursor-pointer transition-colors ${
                          isRed
                            ? 'bg-red-50/40 hover:bg-red-50/70 border-l-4 border-l-[#D92D20]'
                            : isOrange
                            ? 'bg-orange-50/30 hover:bg-orange-50/60 border-l-4 border-l-[#EA580C]'
                            : inConsult
                            ? 'bg-emerald-50/30 hover:bg-emerald-50/60'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        {/* Token */}
                        <td className="py-4 px-5 font-mono font-black text-[#203B38] text-sm whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span className="text-base text-[#203B38]">#{p.tokenNumber}</span>
                            {inConsult && (
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" title="In Consultation" />
                            )}
                          </div>
                        </td>

                        {/* Patient Name & Demographics */}
                        <td className="py-4 px-5">
                          <p className="font-bold text-[#203B38] text-[13px]">{p.name}</p>
                          <div className="flex items-center gap-1.5 text-[11px] text-[#657671] mt-0.5">
                            <span>{p.age}y • {p.sex}</span>
                            {p.block && (
                              <span className="px-1.5 py-0.2 rounded-md bg-[#F6F7F3] border border-[#DCE5DE] font-semibold text-[#28665C]">
                                {p.block}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Urgency Badge */}
                        <td className="py-4 px-4 whitespace-nowrap">
                          {tierBadge(p.tier)}
                        </td>

                        {/* Chief Complaint & Audio Listen Pill */}
                        <td className="py-4 px-5 max-w-sm">
                          <p className="font-semibold text-[#203B38] line-clamp-1">{p.chiefComplaint}</p>
                          
                          {/* Audio Listen Pill */}
                          <div className="flex items-center gap-2 mt-1.5">
                            <button
                              type="button"
                              onClick={(e) => handleOpenAudioPopover(e, p)}
                              className="px-2.5 py-1 rounded-full bg-[#E7F0E9] hover:bg-[#d8e6db] border border-[#C5DDCB] text-[#28665C] text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                              title="Listen to original Odia voice and English translation"
                            >
                              <Volume2 size={12} className={isPlayingAudio && activeAudioPatient?.tokenNumber === p.tokenNumber ? 'animate-bounce text-emerald-700' : ''} />
                              <span>Listen Odia • {voice.audioDuration}</span>
                            </button>
                            <span className="text-[10px] text-[#657671] font-mono">
                              {p.ruleId || 'MTS Triage'}
                            </span>
                          </div>
                        </td>

                        {/* Vitals Status */}
                        <td className="py-4 px-4 whitespace-nowrap">
                          {p.vitalsLogged && p.vitals ? (
                            <div className="font-mono text-[11px] text-[#203B38] space-y-0.5">
                              <span className={`font-bold block ${p.vitals.spo2 < 93 ? 'text-red-600' : 'text-[#28665C]'}`}>
                                SpO₂ {p.vitals.spo2}% • {p.vitals.heartRate ?? 80} bpm
                              </span>
                              <span className="text-[#657671] block">
                                BP {p.vitals.systolicBp}/{p.vitals.diastolicBp}
                              </span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenVitalsModal(p);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs"
                            >
                              <PlusCircle size={12} />
                              <span>Record Vitals</span>
                            </button>
                          )}
                        </td>

                        {/* Interactive Assigned Chamber Dropdown */}
                        <td className="py-4 px-5 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <select
                            value={chamber}
                            onChange={(e) => handleChamberChange(e, p.tokenNumber)}
                            className={`text-xs font-bold px-3 py-1.5 rounded-xl border focus:outline-none transition-colors cursor-pointer shadow-2xs ${
                              chamber.includes('Chamber 1')
                                ? 'bg-red-50 border-red-300 text-red-900 font-bold'
                                : chamber.includes('Chamber 2')
                                ? 'bg-amber-50 border-amber-300 text-amber-900'
                                : chamber.includes('Chamber 4')
                                ? 'bg-teal-50 border-teal-300 text-teal-900'
                                : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                            }`}
                          >
                            <option value="Chamber 1 (Emergency)">Chamber 1 • Emergency</option>
                            <option value="Chamber 2 (Dr. Mishra)">Chamber 2 • Dr. Mishra (Chronic)</option>
                            <option value="Chamber 3 (Dr. Jena)">Chamber 3 • Dr. Jena (General)</option>
                            <option value="Chamber 4 (Dr. Priyadarshini Mohanty)">Chamber 4 • Dr. Mohanty (Pediatric)</option>
                          </select>
                        </td>

                        {/* Wait Time */}
                        <td className="py-4 px-4 font-mono whitespace-nowrap">
                          <span className={`text-xs px-2 py-0.5 rounded-md ${
                            p.isOverdue || p.waitMinutes >= 30
                              ? 'bg-red-100 text-red-700 font-black' 
                              : 'bg-[#F6F7F3] text-[#203B38] font-bold'
                          }`}>
                            {p.waitMinutes}m
                          </span>
                        </td>

                        {/* Action Buttons */}
                        <td className="py-4 px-5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Audio Chime Button */}
                            <button
                              type="button"
                              onClick={(e) => handleCallPatient(e, p.tokenNumber, chamber)}
                              className="p-2 rounded-xl bg-[#F6F7F3] hover:bg-[#E7F0E9] text-[#28665C] transition-colors cursor-pointer shadow-2xs"
                              title="Call patient via audio announcement"
                            >
                              <Volume2 size={16} />
                            </button>

                            {/* Open Doctor Cockpit Button */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectPatientForDoctor(p.tokenNumber);
                              }}
                              className="h-8 px-3 rounded-xl bg-[#28665C] hover:bg-[#20524a] text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs active:scale-95"
                              title="View clinical chart in Doctor Cockpit"
                            >
                              <span>Doctor</span>
                              <ArrowRight size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW MODE 2: VISUAL CARD GRID VIEW */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredQueue.length === 0 ? (
            <div className="col-span-full py-16 bg-white rounded-3xl border border-[#DCE5DE] text-center text-[#657671]">
              <Users size={36} className="mx-auto mb-2 text-[#90A49E]" />
              <p className="font-bold text-base text-[#203B38]">No patients matched your search</p>
              <p className="text-xs mt-1">Try adjusting the filter pills or clear the search query</p>
            </div>
          ) : (
            filteredQueue.map((p) => {
              const isRed = p.tier.toUpperCase() === 'RED';
              const isOrange = p.tier.toUpperCase() === 'ORANGE';
              const chamber = p.assignedChamber || (isRed || isOrange ? 'Chamber 1 (Emergency)' : 'Chamber 3 (Dr. Jena)');
              const inConsult = p.status === 'IN_CONSULTATION';
              const voice = getPatientVernacularVoice(p);

              return (
                <div
                  key={p.tokenNumber}
                  onClick={() => onOpenVitalsModal(p)}
                  className={`p-5 rounded-3xl bg-white border transition-all cursor-pointer shadow-xs hover:shadow-md flex flex-col justify-between space-y-4 ${
                    isRed
                      ? 'border-red-300 hover:border-red-500 ring-1 ring-red-200'
                      : isOrange
                      ? 'border-orange-300 hover:border-orange-500'
                      : inConsult
                      ? 'border-emerald-400 ring-2 ring-emerald-300'
                      : 'border-[#DCE5DE] hover:border-[#28665C]'
                  }`}
                >
                  {/* Card Header: Token, Live Status Beacon & Urgency Badge */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-base text-[#203B38] bg-[#F6F7F3] px-2.5 py-1 rounded-xl border border-[#DCE5DE]">
                        #{p.tokenNumber}
                      </span>
                      {inConsult && (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          In Chamber
                        </span>
                      )}
                    </div>

                    <div>{tierBadge(p.tier)}</div>
                  </div>

                  {/* Patient Identity & Demographic Pill */}
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#E7F0E9] border border-[#C5DDCB] flex items-center justify-center font-black text-sm text-[#203B38] shrink-0">
                      {getInitials(p.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-black text-sm text-[#203B38] truncate">{p.name}</h3>
                      <div className="flex items-center gap-1.5 text-xs text-[#657671] mt-0.5">
                        <span>{p.age}y • {p.sex}</span>
                        <span>•</span>
                        <span className="font-mono text-[11px] text-[#28665C] font-semibold truncate">
                          {p.block || p.district || 'Kendrapara'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Chief Concern & Vernacular Audio Pill */}
                  <div className="p-3 rounded-2xl bg-[#F6F7F3] border border-[#DCE5DE] space-y-2">
                    <p className="text-xs font-bold text-[#203B38] line-clamp-2 leading-relaxed">
                      {p.chiefComplaint}
                    </p>

                    <div className="flex items-center justify-between pt-1 border-t border-[#DCE5DE]/70">
                      <button
                        type="button"
                        onClick={(e) => handleOpenAudioPopover(e, p)}
                        className="px-2.5 py-1 rounded-full bg-white hover:bg-[#E7F0E9] border border-[#C5DDCB] text-[#28665C] text-[10px] font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                      >
                        <Volume2 size={12} className={isPlayingAudio && activeAudioPatient?.tokenNumber === p.tokenNumber ? 'animate-bounce text-emerald-700' : ''} />
                        <span>Odia Voice ({voice.audioDuration})</span>
                      </button>

                      <span className="text-[10px] text-[#657671] font-mono font-medium">
                        Wait: <strong>{p.waitMinutes}m</strong>
                      </span>
                    </div>
                  </div>

                  {/* Vitals Summary Pill Grid */}
                  <div>
                    {p.vitalsLogged && p.vitals ? (
                      <div className="grid grid-cols-4 gap-1.5 text-center font-mono">
                        <div className={`p-1.5 rounded-xl border ${p.vitals.spo2 < 93 ? 'bg-red-50 border-red-200 text-red-900 font-black' : 'bg-[#F6F7F3] border-[#DCE5DE] text-[#203B38]'}`}>
                          <p className="text-[9px] uppercase font-bold text-[#657671]">SpO₂</p>
                          <p className="text-xs font-bold">{p.vitals.spo2}%</p>
                        </div>
                        <div className="p-1.5 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] text-[#203B38]">
                          <p className="text-[9px] uppercase font-bold text-[#657671]">Pulse</p>
                          <p className="text-xs font-bold">{p.vitals.heartRate ?? 80}</p>
                        </div>
                        <div className="p-1.5 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] text-[#203B38]">
                          <p className="text-[9px] uppercase font-bold text-[#657671]">BP</p>
                          <p className="text-[11px] font-bold">{p.vitals.systolicBp}/{p.vitals.diastolicBp}</p>
                        </div>
                        <div className="p-1.5 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] text-[#203B38]">
                          <p className="text-[9px] uppercase font-bold text-[#657671]">Temp</p>
                          <p className="text-xs font-bold">{p.vitals.temperatureCelsius}°C</p>
                        </div>
                      </div>
                    ) : (
                      <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                          <HeartPulse size={14} className="text-amber-700" />
                          <span>Pending Vitals</span>
                        </span>
                        <span className="text-[10px] font-bold text-amber-700 underline">Record Now ↗</span>
                      </div>
                    )}
                  </div>

                  {/* Chamber Reassignment & Actions */}
                  <div className="pt-3 border-t border-[#DCE5DE] space-y-3" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold text-[#657671] uppercase tracking-wider">
                        Chamber:
                      </span>
                      <select
                        value={chamber}
                        onChange={(e) => handleChamberChange(e, p.tokenNumber)}
                        className={`text-[11px] font-bold px-2 py-1 rounded-xl border focus:outline-none cursor-pointer flex-1 text-right ${
                          chamber.includes('Chamber 1')
                            ? 'bg-red-50 border-red-300 text-red-900 font-bold'
                            : chamber.includes('Chamber 2')
                            ? 'bg-amber-50 border-amber-300 text-amber-900'
                            : chamber.includes('Chamber 4')
                            ? 'bg-teal-50 border-teal-300 text-teal-900'
                            : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        }`}
                      >
                        <option value="Chamber 1 (Emergency)">Chamber 1 • Emergency</option>
                        <option value="Chamber 2 (Dr. Mishra)">Chamber 2 • Dr. Mishra</option>
                        <option value="Chamber 3 (Dr. Jena)">Chamber 3 • Dr. Jena</option>
                        <option value="Chamber 4 (Dr. Priyadarshini Mohanty)">Chamber 4 • Dr. Mohanty</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => handleCallPatient(e, p.tokenNumber, chamber)}
                        className="h-9 px-3 rounded-xl bg-[#F6F7F3] hover:bg-[#E7F0E9] border border-[#DCE5DE] text-[#28665C] text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                        title="Announce patient"
                      >
                        <Volume2 size={14} />
                        <span>Call</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenVitalsModal(p)}
                        className="h-9 px-3 rounded-xl bg-[#F6F7F3] hover:bg-amber-50 border border-[#DCE5DE] text-amber-900 text-xs font-bold flex-1 flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                      >
                        <Stethoscope size={13} />
                        <span>Vitals</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectPatientForDoctor(p.tokenNumber)}
                        className="h-9 px-3.5 rounded-xl bg-[#28665C] hover:bg-[#20524a] text-white text-xs font-black flex items-center justify-center gap-1 transition-all cursor-pointer shadow-2xs"
                      >
                        <span>Doctor</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Safety Notice Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#657671] pt-1">
        <span>Deterministic Triage Protocol • Manchester Triage System (MTS) certified rules.</span>
        <span>Algorithms never lower an urgency tier without human clinician override.</span>
      </div>
    </div>
  );
};

export default NurseQueueBoard;
