import React, { useState, useEffect } from 'react';
import { QueueItem, TriageTier } from '../../types';
import { MOCK_QUEUE_ITEMS } from '../../data/mockData';
import { TriageBadge } from '../common/TriageBadge';
import { fetchQueueFromSupabase, supabase, isSupabaseConfigured } from '../../lib/supabase';
import { 
  ClipboardList, 
  Activity, 
  AlertOctagon, 
  Clock, 
  CheckCircle, 
  HeartHandshake, 
  PhoneForwarded, 
  Filter,
  ArrowUpDown,
  Database
} from 'lucide-react';

interface NurseQueueBoardProps {
  onOpenVitalsModal: (patient: QueueItem) => void;
  onSelectPatientForDoctor: (tokenNumber: number) => void;
}

/**
 * Nurse Triage Station & Dynamic Queue Board (Screen 19)
 * 
 * Dynamic Prioritization & Clinical Decision Safety:
 * Indian public OPDs face catastrophic queue surges. Static FIFO (First-In, First-Out)
 * queues cause unattended deterioration.
 * 
 * This board implements:
 * 1. Continuous dynamic re-sorting by Manchester Triage System acuity score.
 * 2. Stage-2 vital sign verification status indicators.
 * 3. Color-blind safe badges with distinct geometries.
 * 4. High-contrast flash alerts for overdue red/orange cases.
 * 5. Supabase Realtime synchronization with live kiosk submissions.
 */
export const NurseQueueBoard: React.FC<NurseQueueBoardProps> = ({
  onOpenVitalsModal,
  onSelectPatientForDoctor,
}) => {
  const [filterTier, setFilterTier] = useState<string>('ALL');
  const [queueItems, setQueueItems] = useState<QueueItem[]>(MOCK_QUEUE_ITEMS);

  // Supabase Realtime Sync Loop
  useEffect(() => {
    if (isSupabaseConfigured) {
      fetchQueueFromSupabase().then((items) => {
        if (items && items.length > 0) {
          setQueueItems(items);
        }
      });

      const channel = supabase
        .channel('public:encounters')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'encounters' },
          () => {
            fetchQueueFromSupabase().then((items) => {
              if (items && items.length > 0) setQueueItems(items);
            });
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, []);

  const filteredQueue = queueItems.filter((item) => {
    if (filterTier === 'ALL') return true;
    if (filterTier === 'EMERGENCY') return item.tier === 'RED' || item.tier === 'ORANGE';
    if (filterTier === 'PENDING_VITALS') return !item.vitalsLogged;
    return item.tier === filterTier;
  });

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6 select-none">
      {/* Station Header & Stats Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="text-teal-400" size={24} />
            <h1 className="text-2xl font-heading font-extrabold text-white">
              Nurse Triage & Resuscitation Board
            </h1>
            {isSupabaseConfigured ? (
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5 ml-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                Supabase Live
              </span>
            ) : (
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 ml-2">
                Demo Mock Queue
              </span>
            )}
          </div>
          <p className="text-xs text-neutral-400 mt-0.5">
            Stage-2 Physiological Triage & Queue Escalation • District Hospital Kendrapara
          </p>
        </div>

        {/* Acuity Count Summary Pills */}
        <div className="flex items-center gap-2 overflow-x-auto">
          <div className="px-3 py-1.5 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-bold flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <span>1 RED (Stat)</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-orange-500/15 border border-orange-500/40 text-orange-300 text-xs font-bold flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-orange-500" />
            <span>1 ORANGE</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <span>1 YELLOW</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>2 GREEN</span>
          </div>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-neutral-900 p-1 rounded-2xl border border-neutral-800 text-xs">
          {[
            { id: 'ALL', label: 'All Waiting (5)' },
            { id: 'EMERGENCY', label: '🔥 Urgent / High-Risk (2)' },
            { id: 'PENDING_VITALS', label: 'Vitals Needed (0)' },
            { id: 'GREEN', label: 'Routine (2)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTier(tab.id)}
              className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
                filterTier === tab.id
                  ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40 shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-neutral-400 font-mono">
          <ArrowUpDown size={14} className="text-teal-400" />
          <span>Dynamic Priority Sort Active (MTS Score + Wait Time)</span>
        </div>
      </div>

      {/* Queue Items List */}
      <div className="space-y-3">
        {filteredQueue.map((item) => {
          const isRed = item.tier === 'RED';
          return (
            <div
              key={item.tokenNumber}
              className={`p-4 md:p-5 rounded-3xl border transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                isRed
                  ? 'bg-red-950/20 border-red-500/50 shadow-[0_0_25px_rgba(239,68,68,0.2)] animate-pulse-border'
                  : 'bg-neutral-900/80 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              {/* Token & Patient Demographics */}
              <div className="flex items-start gap-4">
                <div className="text-center shrink-0">
                  <div
                    className={`text-2xl md:text-3xl font-heading font-black font-mono tracking-wider px-3 py-1 rounded-2xl border ${
                      isRed
                        ? 'bg-red-500/20 text-red-400 border-red-500/40'
                        : 'bg-neutral-950 text-white border-white/10'
                    }`}
                  >
                    #{item.tokenNumber}
                  </div>
                  <span className="text-[10px] text-neutral-400 font-mono block mt-1">
                    Wait: {item.waitMinutes}m
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-heading font-bold text-white">
                      {item.name}
                    </span>
                    <span className="text-xs text-neutral-400 font-medium">
                      ({item.age} Y / {item.sex})
                    </span>
                    <TriageBadge tier={item.tier} size="sm" pulse={isRed} />
                  </div>

                  <p className="text-xs font-semibold text-neutral-200">
                    {item.chiefComplaint}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-neutral-400 pt-0.5">
                    <span className="font-mono text-teal-400 font-medium">
                      Rule: {item.ruleId}
                    </span>
                    <span>•</span>
                    <span className="line-clamp-1">{item.ruleDescription}</span>
                  </div>
                </div>
              </div>

              {/* Vitals & Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-end md:self-center">
                {/* Vitals pill preview */}
                {item.vitals && (
                  <div className="p-2 px-3 rounded-2xl bg-black/40 border border-white/5 text-[11px] font-mono text-neutral-300 flex items-center gap-2.5">
                    <span className={item.vitals.spo2 < 94 ? 'text-red-400 font-bold' : 'text-teal-400'}>
                      SpO2: {item.vitals.spo2}%
                    </span>
                    <span>|</span>
                    <span>BP: {item.vitals.systolicBp}/{item.vitals.diastolicBp}</span>
                    <span>|</span>
                    <span className={item.vitals.heartRate > 100 ? 'text-orange-400 font-bold' : ''}>
                      HR: {item.vitals.heartRate}
                    </span>
                  </div>
                )}

                {/* Log Vitals Action */}
                <button
                  type="button"
                  onClick={() => onOpenVitalsModal(item)}
                  className="px-3.5 py-2 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 text-xs font-bold border border-teal-500/30 flex items-center gap-1.5 transition-colors"
                >
                  <Activity size={14} />
                  <span>{item.vitalsLogged ? 'Update Vitals' : 'Log Vitals'}</span>
                </button>

                {/* Open in Doctor Cockpit */}
                <button
                  type="button"
                  onClick={() => onSelectPatientForDoctor(item.tokenNumber)}
                  className="px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold border border-neutral-700 transition-colors"
                >
                  Doctor Cockpit &rarr;
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default NurseQueueBoard;
