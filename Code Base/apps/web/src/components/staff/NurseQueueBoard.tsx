import React, { useState, useEffect } from 'react';
import { QueueItem } from '../../types';
import { fetchQueueFromSupabase, supabase, isSupabaseConfigured } from '../../lib/supabase';
import { clinicalStore, ClinicalEvent } from '../../services/clinicalStore';
import { HeartPulse, Siren, Clock, ArrowRight, ArrowUpRight, Volume2, AlertOctagon, CheckCircle2 } from 'lucide-react';

interface NurseQueueBoardProps {
  onOpenVitalsModal: (patient: QueueItem) => void;
  onSelectPatientForDoctor: (tokenNumber: number) => void;
}

/**
 * Nurse Triage Station & Dynamic Queue Board (Screen 19)
 * 
 * Clinical & Operational Design:
 * Aligned with Figma Screen 19 and WHO / Manchester Triage System.
 * 
 * Capabilities:
 * 1. Live sorting by acuity (RED > ORANGE > YELLOW > GREEN) and wait time.
 * 2. Visual color-blind safe badges (Color + Geometry Icon + Text).
 * 3. Provenance deep-link previews (e.g. `RF_ACS_01 · F01, F02 ↗`).
 * 4. Dual Realtime Synchronization:
 *    - Cloud: Supabase Realtime WebSocket replication when configured.
 *    - Local: BroadcastChannel live bus across browser tabs/windows.
 * 5. Instant emergency red flag audio-visual incoming banner.
 */
export const NurseQueueBoard: React.FC<NurseQueueBoardProps> = ({
  onOpenVitalsModal,
  onSelectPatientForDoctor,
}) => {
  const [queue, setQueue] = useState<QueueItem[]>(clinicalStore.getQueue());
  const [liveAlert, setLiveAlert] = useState<{ tokenNumber: number; patientName: string; rule: string } | null>(null);

  // Subscribe to clinicalStore broadcast bus
  useEffect(() => {
    const unsub = clinicalStore.subscribe((event: ClinicalEvent) => {
      if (
        event.type === 'QUEUE_UPDATED' || 
        event.type === 'PATIENT_INTAKE_SUBMITTED' || 
        event.type === 'VITALS_LOGGED'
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
          const u = new SpeechSynthesisUtterance(`Emergency Red Flag alert for Token number ${event.payload.tokenNumber}`);
          window.speechSynthesis.speak(u);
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

  // Color-blind safe badges (Color + Distinct Shape Icon + High-Contrast Text)
  const tierBadge = (tier: string) => {
    const t = tier.toUpperCase();
    switch (t) {
      case 'RED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D92D20] text-white text-[11px] font-bold shadow-xs">
            <AlertOctagon size={11} className="animate-pulse" />
            <span>Red • Immediate</span>
          </span>
        );
      case 'ORANGE':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white text-[11px] font-bold shadow-xs">
            <Siren size={11} />
            <span>Orange • Very Urgent</span>
          </span>
        );
      case 'YELLOW':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF3E8] border border-[#FDBA74] text-[#80500C] text-[11px] font-bold">
            <Clock size={11} />
            <span>Yellow • Urgent</span>
          </span>
        );
      case 'GREEN':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] text-[#28665C] text-[11px] font-bold">
            <CheckCircle2 size={11} />
            <span>Green • Standard</span>
          </span>
        );
    }
  };

  const handleRowClick = (patient: QueueItem) => {
    onOpenVitalsModal(patient);
  };

  const handleCallPatient = (e: React.MouseEvent, tokenNumber: number) => {
    e.stopPropagation();
    clinicalStore.callPatient(tokenNumber, 'Room 3');
    alert(`Calling Token #${tokenNumber} to Room 3. Broadcast sent to patient app.`);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto select-none p-2 sm:p-4">
      {/* Page Title & Enter Vitals CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Every patient, in clear view.
            </h1>
            {isSupabaseConfigured ? (
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                Supabase Realtime Live
              </span>
            ) : (
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-teal-500/10 text-teal-300 border border-teal-500/20">
                BroadcastBus Active
              </span>
            )}
          </div>
          <p className="text-sm text-neutral-400 mt-1 font-medium">
            District Hospital Kendrapara • Morning shift • Live MTS Acuity Pipeline
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            const target = queue.find((q) => q.tokenNumber === 42) || queue[0];
            if (target) handleRowClick(target);
          }}
          className="h-11 px-5 rounded-xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-sm shadow-sm flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <HeartPulse size={16} />
          <span>Enter vitals</span>
        </button>
      </div>

      {/* Emergency Live Alert Banner */}
      {liveAlert && (
        <div className="p-4 rounded-2xl bg-[#D92D20] text-white flex items-center justify-between shadow-lg animate-pulse">
          <div className="flex items-center gap-3">
            <Siren size={22} className="animate-spin" />
            <div>
              <p className="font-bold text-sm">
                EMERGENCY RED FLAG INCOMING: Token #{liveAlert.tokenNumber} ({liveAlert.patientName})
              </p>
              <p className="text-xs text-red-100">
                {liveAlert.rule} • Immediate nurse assessment required at Resuscitation Bay
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLiveAlert(null)}
            className="px-3.5 py-1.5 rounded-xl bg-white text-[#D92D20] text-xs font-bold hover:bg-slate-100 transition-colors shadow-xs"
          >
            Acknowledge
          </button>
        </div>
      )}

      {/* Connection Status Banner */}
      <div className="p-3.5 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-between text-xs text-neutral-300 font-medium">
        <div className="flex items-center gap-2">
          {isSupabaseConfigured ? (
            <>
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-emerald-400 font-semibold">PostgreSQL Realtime Channel Active</span>
            </>
          ) : (
            <>
              <span className="h-2 w-2 rounded-full bg-teal-400" />
              <span>Real-time clinical sync active • BroadcastChannel live bus</span>
            </>
          )}
        </div>
        <span className="font-mono text-neutral-400">Connected to Patient Kiosk</span>
      </div>

      {/* Queue Table */}
      <div className="bg-neutral-900/90 rounded-3xl border border-neutral-800 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-800 bg-black/40 text-[11px] font-bold text-neutral-400 uppercase tracking-wider font-mono">
                <th className="py-3 px-5">Token</th>
                <th className="py-3 px-5">Patient</th>
                <th className="py-3 px-4">Urgency tier</th>
                <th className="py-3 px-5">Clinical note & provenance</th>
                <th className="py-3 px-4">Wait time</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60 text-xs">
              {queue.map((p) => {
                const isRed = p.tier.toUpperCase() === 'RED';
                return (
                  <tr
                    key={p.tokenNumber}
                    onClick={() => handleRowClick(p)}
                    className={`cursor-pointer transition-colors ${
                      isRed
                        ? 'bg-red-950/20 hover:bg-red-950/30 border-l-4 border-l-[#D92D20]'
                        : 'hover:bg-neutral-800/40'
                    }`}
                  >
                    <td className="py-4 px-5 font-mono font-black text-white text-sm">
                      #{p.tokenNumber}
                    </td>
                    <td className="py-4 px-5">
                      <p className="font-bold text-white text-[13px]">{p.name}</p>
                      <p className="text-[11px] text-neutral-400">{p.age} years • {p.sex}</p>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {tierBadge(p.tier)}
                    </td>
                    <td className="py-4 px-5">
                      <p className="font-medium text-neutral-200 line-clamp-1">{p.chiefComplaint}</p>
                      <p className="text-[11px] text-teal-400 font-semibold hover:underline mt-0.5 flex items-center gap-1">
                        <span>{p.ruleId || 'MTS Rule'}</span>
                        <ArrowUpRight size={12} />
                      </p>
                    </td>
                    <td className="py-4 px-4 font-mono whitespace-nowrap">
                      <span className={p.isOverdue ? 'font-bold text-red-400' : 'font-medium text-neutral-300'}>
                        {p.waitMinutes} min
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={(e) => handleCallPatient(e, p.tokenNumber)}
                          className="p-1.5 rounded-lg bg-neutral-800 hover:bg-teal-500/20 text-neutral-300 hover:text-teal-300 transition-colors"
                          title="Call Patient via Audio Chime"
                        >
                          <Volume2 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectPatientForDoctor(p.tokenNumber);
                          }}
                          className="font-bold text-teal-400 hover:text-teal-300 hover:underline flex items-center gap-1"
                        >
                          <span>Doctor Cockpit</span>
                          <ArrowRight size={13} />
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

      {/* Safety Footnotes */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-neutral-500">
        <span>Review targets are suggested demo targets, pending hospital approval — not guarantees.</span>
        <span>Every override requires clinical justification. Algorithms never lower urgency without doctor sign-off.</span>
      </div>
    </div>
  );
};

export default NurseQueueBoard;
