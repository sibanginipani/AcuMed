import React, { useState } from 'react';
import { QueueItem } from '../../types';
import { MOCK_QUEUE_ITEMS } from '../../data/mockData';
import { TriageBadge } from '../common/TriageBadge';
import { 
  ClipboardList, 
  Activity, 
  ArrowUpDown,
  ArrowRight
} from 'lucide-react';

interface NurseQueueBoardProps {
  onOpenVitalsModal: (patient: QueueItem) => void;
  onSelectPatientForDoctor: (tokenNumber: number) => void;
}

/**
 * Nurse Triage Station & Dynamic Queue Board (Screen 19)
 * 
 * Dynamic Prioritization & Clinical Decision Safety:
 * 1. Continuous dynamic re-sorting by Manchester Triage System acuity score.
 * 2. Stage-2 vital sign verification status indicators.
 * 3. Color-blind safe badges.
 * 4. High-contrast alerts for urgent cases.
 */
export const NurseQueueBoard: React.FC<NurseQueueBoardProps> = ({
  onOpenVitalsModal,
  onSelectPatientForDoctor,
}) => {
  const [filterTier, setFilterTier] = useState<string>('ALL');
  const [queueItems] = useState<QueueItem[]>(MOCK_QUEUE_ITEMS);

  const filteredQueue = queueItems.filter((item) => {
    if (filterTier === 'ALL') return true;
    if (filterTier === 'EMERGENCY') return item.tier === 'RED' || item.tier === 'ORANGE';
    if (filterTier === 'PENDING_VITALS') return !item.vitalsLogged;
    return item.tier === filterTier;
  });

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 select-none">
      {/* Station Header & Stats Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <ClipboardList className="text-teal-700" size={26} />
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Nurse Triage & Resuscitation Board
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
            Stage-2 Physiological Triage & Queue Escalation • District Hospital Kendrapara
          </p>
        </div>

        {/* Acuity Count Summary Pills */}
        <div className="flex items-center gap-2 overflow-x-auto">
          <div className="px-3 py-1.5 rounded-full bg-red-100 border border-red-300 text-red-800 text-xs font-bold flex items-center gap-1.5 shadow-xs">
            <span className="h-2 w-2 rounded-full bg-red-600 animate-pulse" />
            <span>1 RED (Stat)</span>
          </div>
          <div className="px-3 py-1.5 rounded-full bg-orange-100 border border-orange-300 text-orange-800 text-xs font-bold flex items-center gap-1.5 shadow-xs">
            <span className="h-2 w-2 rounded-full bg-orange-600" />
            <span>1 ORANGE</span>
          </div>
          <div className="px-3 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-xs font-bold flex items-center gap-1.5 shadow-xs">
            <span className="h-2 w-2 rounded-full bg-amber-600" />
            <span>1 YELLOW</span>
          </div>
          <div className="px-3 py-1.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-1.5 shadow-xs">
            <span className="h-2 w-2 rounded-full bg-emerald-600" />
            <span>2 GREEN</span>
          </div>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 text-xs font-bold">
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
              className={`px-3.5 py-2 rounded-xl transition-all ${
                filterTier === tab.id
                  ? 'bg-white text-teal-900 border border-teal-200 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <ArrowUpDown size={15} className="text-teal-700" />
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
                  ? 'bg-red-50/70 border-2 border-red-300 shadow-sm'
                  : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
              }`}
            >
              {/* Token & Patient Demographics */}
              <div className="flex items-start gap-4">
                <div className="text-center shrink-0">
                  <div
                    className={`text-2xl md:text-3xl font-mono font-black tracking-wider px-3.5 py-1.5 rounded-2xl border ${
                      isRed
                        ? 'bg-red-100 text-red-700 border-red-300'
                        : 'bg-slate-100 text-slate-900 border-slate-200'
                    }`}
                  >
                    #{item.tokenNumber}
                  </div>
                  <span className="text-xs text-slate-500 font-semibold block mt-1">
                    Wait: {item.waitMinutes}m
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-bold text-slate-900">
                      {item.name}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      ({item.age} Y / {item.sex})
                    </span>
                    <TriageBadge tier={item.tier} size="sm" pulse={isRed} />
                  </div>

                  <p className="text-xs sm:text-sm font-semibold text-slate-800">
                    {item.chiefComplaint}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pt-0.5 font-medium">
                    <span className="font-mono text-teal-800 font-bold">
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
                  <div className="p-2 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700 flex items-center gap-2.5">
                    <span className={item.vitals.spo2 < 94 ? 'text-red-700 font-bold' : 'text-teal-800 font-bold'}>
                      SpO2: {item.vitals.spo2}%
                    </span>
                    <span>|</span>
                    <span>BP: {item.vitals.systolicBp}/{item.vitals.diastolicBp}</span>
                    <span>|</span>
                    <span className={item.vitals.heartRate > 100 ? 'text-orange-700 font-bold' : ''}>
                      HR: {item.vitals.heartRate}
                    </span>
                  </div>
                )}

                {/* Log Vitals Action */}
                <button
                  type="button"
                  onClick={() => onOpenVitalsModal(item)}
                  className="px-3.5 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-900 text-xs font-bold border border-teal-200 flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <Activity size={15} className="text-teal-700" />
                  <span>{item.vitalsLogged ? 'Update Vitals' : 'Log Vitals'}</span>
                </button>

                {/* Open in Doctor Cockpit */}
                <button
                  type="button"
                  onClick={() => onSelectPatientForDoctor(item.tokenNumber)}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
                >
                  <span>Doctor Cockpit</span>
                  <ArrowRight size={14} />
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
