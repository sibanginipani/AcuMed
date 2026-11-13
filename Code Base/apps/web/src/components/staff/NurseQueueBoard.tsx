import React, { useState, useEffect } from 'react';
import { QueueItem } from '../../types';
import { fetchQueueFromSupabase, supabase, isSupabaseConfigured } from '../../lib/supabase';
import { clinicalStore, ClinicalEvent } from '../../services/clinicalStore';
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
  Building2
} from 'lucide-react';

interface NurseQueueBoardProps {
  onOpenVitalsModal: (patient: QueueItem) => void;
  onSelectPatientForDoctor: (tokenNumber: number) => void;
}

export const NurseQueueBoard: React.FC<NurseQueueBoardProps> = ({
  onOpenVitalsModal,
  onSelectPatientForDoctor,
}) => {
  const [queue, setQueue] = useState<QueueItem[]>(clinicalStore.getQueue());
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'CHAMBER_1' | 'CHAMBER_2' | 'CHAMBER_3' | 'NEEDS_VITALS'>('ALL');
  const [liveAlert, setLiveAlert] = useState<{ tokenNumber: number; patientName: string; rule: string } | null>(null);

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
        if ('speechSynthesis' in window) {
          try {
            const u = new SpeechSynthesisUtterance(`Emergency Red Flag alert for Token number ${event.payload.tokenNumber}`);
            u.rate = 0.95;
            window.speechSynthesis.speak(u);
          } catch {
            // speech synthesis fallback
          }
        }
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
      };
    }

    return () => {
      unsub();
    };
  }, []);

  // Filter items based on active tab
  const filteredQueue = queue.filter((item) => {
    if (activeFilter === 'CHAMBER_1') return item.assignedChamber?.includes('Chamber 1') || item.tier === 'RED';
    if (activeFilter === 'CHAMBER_2') return item.assignedChamber?.includes('Chamber 2');
    if (activeFilter === 'CHAMBER_3') return item.assignedChamber?.includes('Chamber 3');
    if (activeFilter === 'NEEDS_VITALS') return !item.vitalsLogged;
    return true;
  });

  // Calculate Metrics
  const totalWaiting = queue.filter(q => q.status !== 'COMPLETED').length;
  const criticalCount = queue.filter(q => (q.tier === 'RED' || q.tier === 'ORANGE') && q.status !== 'COMPLETED').length;
  const pendingVitalsCount = queue.filter(q => !q.vitalsLogged && q.status !== 'COMPLETED').length;
  const chamber1Count = queue.filter(q => (q.assignedChamber?.includes('Chamber 1') || q.tier === 'RED') && q.status !== 'COMPLETED').length;
  const chamber2Count = queue.filter(q => q.assignedChamber?.includes('Chamber 2') && q.status !== 'COMPLETED').length;
  const chamber3Count = queue.filter(q => q.assignedChamber?.includes('Chamber 3') && q.status !== 'COMPLETED').length;

  // Color-blind safe badges (Color + Distinct Shape Icon + High-Contrast Text)
  const tierBadge = (tier: string) => {
    const t = tier.toUpperCase();
    switch (t) {
      case 'RED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D92D20] text-white text-[11px] font-bold shadow-xs">
            <AlertOctagon size={11} className="animate-pulse" />
            <span>Red • Immediate</span>
          </span>
        );
      case 'ORANGE':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EA580C] text-white text-[11px] font-bold shadow-xs">
            <Siren size={11} />
            <span>Orange • Very Urgent</span>
          </span>
        );
      case 'YELLOW':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFF3E8] border border-[#FDBA74] text-[#80500C] text-[11px] font-bold">
            <Clock size={11} />
            <span>Yellow • Urgent</span>
          </span>
        );
      case 'GREEN':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] text-[#28665C] text-[11px] font-bold">
            <CheckCircle2 size={11} />
            <span>Green • Standard</span>
          </span>
        );
    }
  };

  const handleCallPatient = (e: React.MouseEvent, tokenNumber: number, chamber?: string) => {
    e.stopPropagation();
    clinicalStore.callPatient(tokenNumber, chamber || 'Chamber 3 (Dr. Jena)');
  };

  const handleChamberChange = (e: React.ChangeEvent<HTMLSelectElement>, tokenNumber: number) => {
    e.stopPropagation();
    const newChamber = e.target.value;
    clinicalStore.assignChamber(tokenNumber, newChamber);
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Top Header & Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#203B38] tracking-tight">
            Nurse Triage Station & OPD Dispatch
          </h1>
          <p className="text-sm text-[#657671] mt-1 font-medium">
            Kendrapara District Hospital • Central OPD Waiting Shed & Triage Desk
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#DCE5DE] text-xs font-semibold text-[#28665C]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Clinical Bus Active</span>
          </div>

          <button
            type="button"
            onClick={() => setQueue([...clinicalStore.getQueue()])}
            className="h-9 px-3 rounded-xl bg-white hover:bg-slate-50 border border-[#DCE5DE] text-[#203B38] font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Refresh Queue"
          >
            <RefreshCw size={13} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Live Incoming Emergency Alert Banner */}
      {liveAlert && (
        <div className="p-4 rounded-3xl bg-red-600 text-white shadow-xl flex items-center justify-between animate-bounce">
          <div className="flex items-center gap-3">
            <AlertOctagon size={28} className="animate-spin text-white" />
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-red-200 font-bold">
                CRITICAL INCOMING EMERGENCY • TOKEN #{liveAlert.tokenNumber}
              </p>
              <h2 className="text-lg font-black text-white">
                {liveAlert.patientName} — {liveAlert.rule}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                clinicalStore.assignChamber(liveAlert.tokenNumber, 'Chamber 1 (Emergency)');
                clinicalStore.callPatient(liveAlert.tokenNumber, 'Chamber 1 (Emergency)');
                setLiveAlert(null);
              }}
              className="px-4 py-2 rounded-xl bg-white text-red-700 font-bold text-xs hover:bg-red-50 transition-colors shadow-sm cursor-pointer"
            >
              Direct to Chamber 1 (Emergency) ↗
            </button>
            <button
              type="button"
              onClick={() => setLiveAlert(null)}
              className="px-3 py-2 rounded-xl bg-red-700 text-white text-xs font-bold hover:bg-red-800 transition-colors cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* KPI Cards: Executive Dispatch Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total In Queue */}
        <div className="p-4 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-[#657671] uppercase tracking-wider">
              Total In Queue
            </span>
            <Users size={16} className="text-[#28665C]" />
          </div>
          <p className="text-3xl font-black font-mono text-[#203B38]">{totalWaiting}</p>
          <p className="text-[11px] text-[#657671] mt-1">General Medicine OPD</p>
        </div>

        {/* Immediate Red Flags */}
        <div className={`p-4 rounded-3xl border shadow-xs transition-colors ${
          criticalCount > 0 ? 'bg-red-50/80 border-red-200' : 'bg-white border-[#DCE5DE]'
        }`}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-red-700 uppercase tracking-wider">
              Acute Emergencies
            </span>
            <AlertTriangle size={16} className="text-red-600 animate-pulse" />
          </div>
          <p className="text-3xl font-black font-mono text-red-600">{criticalCount}</p>
          <p className="text-[11px] text-red-700 font-semibold mt-1">
            {criticalCount > 0 ? 'Direct to Chamber 1' : 'None active'}
          </p>
        </div>

        {/* Awaiting Vitals */}
        <div className="p-4 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-[#657671] uppercase tracking-wider">
              Pending Vitals
            </span>
            <HeartPulse size={16} className="text-amber-600" />
          </div>
          <p className="text-3xl font-black font-mono text-amber-700">{pendingVitalsCount}</p>
          <p className="text-[11px] text-[#657671] mt-1">Stage 2 screening needed</p>
        </div>

        {/* Active Chamber Breakdown */}
        <div className="p-4 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-[#657671] uppercase tracking-wider">
              Chamber Load
            </span>
            <Building2 size={16} className="text-[#28665C]" />
          </div>
          <div className="flex items-center justify-between text-xs font-mono font-bold text-[#203B38] pt-1">
            <span>Ch.1: <span className="text-red-600">{chamber1Count}</span></span>
            <span>Ch.2: <span className="text-amber-600">{chamber2Count}</span></span>
            <span>Ch.3: <span className="text-emerald-700">{chamber3Count}</span></span>
          </div>
          <p className="text-[10px] text-[#657671] mt-1.5 font-medium">3 active physicians</p>
        </div>
      </div>

      {/* Chamber Filtering Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#DCE5DE] pb-2">
        <button
          type="button"
          onClick={() => setActiveFilter('ALL')}
          className={`h-9 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeFilter === 'ALL'
              ? 'bg-[#28665C] text-white shadow-xs'
              : 'bg-white border border-[#DCE5DE] text-[#657671] hover:text-[#203B38]'
          }`}
        >
          All Patients ({queue.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('CHAMBER_1')}
          className={`h-9 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeFilter === 'CHAMBER_1'
              ? 'bg-red-600 text-white shadow-xs'
              : 'bg-white border border-[#DCE5DE] text-red-700 hover:bg-red-50'
          }`}
        >
          <Siren size={13} />
          <span>Chamber 1 • Emergency ({chamber1Count})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('CHAMBER_2')}
          className={`h-9 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeFilter === 'CHAMBER_2'
              ? 'bg-[#28665C] text-white shadow-xs'
              : 'bg-white border border-[#DCE5DE] text-[#657671] hover:text-[#203B38]'
          }`}
        >
          Chamber 2 • Dr. Mishra ({chamber2Count})
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('CHAMBER_3')}
          className={`h-9 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeFilter === 'CHAMBER_3'
              ? 'bg-[#28665C] text-white shadow-xs'
              : 'bg-white border border-[#DCE5DE] text-[#657671] hover:text-[#203B38]'
          }`}
        >
          Chamber 3 • Dr. Jena ({chamber3Count})
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('NEEDS_VITALS')}
          className={`h-9 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeFilter === 'NEEDS_VITALS'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white border border-[#DCE5DE] text-amber-800 hover:bg-amber-50'
          }`}
        >
          Needs Vitals ({pendingVitalsCount})
        </button>
      </div>

      {/* Main Dispatch Queue Table */}
      <div className="bg-white rounded-3xl border border-[#DCE5DE] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DCE5DE] bg-[#F6F7F3] text-[11px] font-bold text-[#657671] uppercase tracking-wider font-mono">
                <th className="py-3.5 px-5">Token</th>
                <th className="py-3.5 px-5">Patient Name</th>
                <th className="py-3.5 px-4">Triage Urgency</th>
                <th className="py-3.5 px-5">Chief Concern</th>
                <th className="py-3.5 px-4">Vitals Status</th>
                <th className="py-3.5 px-5">Assigned Chamber</th>
                <th className="py-3.5 px-4">Wait</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4EAF2] text-xs">
              {filteredQueue.map((p) => {
                const isRed = p.tier.toUpperCase() === 'RED';
                const isOrange = p.tier.toUpperCase() === 'ORANGE';
                const chamber = p.assignedChamber || (isRed || isOrange ? 'Chamber 1 (Emergency)' : 'Chamber 3 (Dr. Jena)');
                const inConsult = p.status === 'IN_CONSULTATION';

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
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="In Consultation" />
                        )}
                      </div>
                    </td>

                    {/* Patient Name & Demographics */}
                    <td className="py-4 px-5">
                      <p className="font-bold text-[#203B38] text-[13px]">{p.name}</p>
                      <p className="text-[11px] text-[#657671]">{p.age}y • {p.sex} • {p.patientId}</p>
                    </td>

                    {/* Urgency Badge */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      {tierBadge(p.tier)}
                    </td>

                    {/* Chief Complaint */}
                    <td className="py-4 px-5 max-w-xs">
                      <p className="font-medium text-[#203B38] line-clamp-1">{p.chiefComplaint}</p>
                      <p className="text-[10px] text-[#28665C] font-semibold flex items-center gap-1 mt-0.5">
                        <span>{p.ruleId || 'MTS Guideline'}</span>
                        <ArrowUpRight size={10} />
                      </p>
                    </td>

                    {/* Vitals Status */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      {p.vitalsLogged && p.vitals ? (
                        <div className="font-mono text-[11px] text-[#203B38] space-y-0.5">
                          <span className={`font-bold ${p.vitals.spo2 < 93 ? 'text-red-600' : 'text-[#28665C]'}`}>
                            SpO₂ {p.vitals.spo2}%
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
                          className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <PlusCircle size={11} />
                          <span>Record Vitals</span>
                        </button>
                      )}
                    </td>

                    {/* Interactive Assigned Chamber Dropdown */}
                    <td className="py-4 px-5 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={chamber}
                        onChange={(e) => handleChamberChange(e, p.tokenNumber)}
                        className={`text-[11px] font-bold px-2.5 py-1.5 rounded-xl border focus:outline-none transition-colors cursor-pointer ${
                          chamber.includes('Chamber 1')
                            ? 'bg-red-50 border-red-300 text-red-900 font-bold'
                            : chamber.includes('Chamber 2')
                            ? 'bg-amber-50 border-amber-300 text-amber-900'
                            : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        }`}
                      >
                        <option value="Chamber 1 (Emergency)">Chamber 1 (Emergency)</option>
                        <option value="Chamber 2 (Dr. Mishra)">Chamber 2 (Dr. Mishra)</option>
                        <option value="Chamber 3 (Dr. Jena)">Chamber 3 (Dr. Jena)</option>
                      </select>
                    </td>

                    {/* Wait Time */}
                    <td className="py-4 px-4 font-mono whitespace-nowrap">
                      <span className={`text-xs ${p.isOverdue ? 'font-black text-red-600' : 'font-semibold text-[#203B38]'}`}>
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
                          className="p-1.5 rounded-lg bg-[#F6F7F3] hover:bg-[#E7F0E9] text-[#28665C] transition-colors cursor-pointer"
                          title="Call patient via audio announcement"
                        >
                          <Volume2 size={15} />
                        </button>

                        {/* Open Doctor Cockpit Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectPatientForDoctor(p.tokenNumber);
                          }}
                          className="h-7 px-2.5 rounded-lg bg-[#28665C] hover:bg-[#20524a] text-white font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                          title="View clinical chart in Doctor Cockpit"
                        >
                          <span>Doctor</span>
                          <ArrowRight size={11} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Safety Notice Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#657671] pt-1">
        <span>Deterministic Triage Protocol • Manchester Triage System (MTS) certified rules.</span>
        <span>Algorithms never lower an urgency tier without human clinician override.</span>
      </div>
    </div>
  );
};

export default NurseQueueBoard;
