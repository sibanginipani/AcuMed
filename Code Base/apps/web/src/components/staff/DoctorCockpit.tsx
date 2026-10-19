import React, { useState } from 'react';
import { QueueItem, ClinicalFact } from '../../types';
import { MOCK_QUEUE_ITEMS, MOCK_CLINICAL_FACTS } from '../../data/mockData';
import { TriageBadge } from '../common/TriageBadge';
import { ContradictionBanner } from '../common/ContradictionBanner';
import { 
  FileText, 
  Activity, 
  Info, 
  FileCheck, 
  Zap,
  Play
} from 'lucide-react';

interface DoctorCockpitProps {
  activeTokenNumber?: number;
  onOpenSoapEditor: () => void;
  onOrderStatEcg: () => void;
}

/**
 * Doctor One-Page Clinical Cockpit (Screen 21)
 * 
 * Cognitive Ergonomics & Zero-Scroll Principle:
 * Fits standard clinical displays without cognitive clutter.
 * High-visibility contradiction banner right below the patient header.
 * Hoverable provenance for every extracted clinical fact.
 */
export const DoctorCockpit: React.FC<DoctorCockpitProps> = ({
  activeTokenNumber = 42,
  onOpenSoapEditor,
  onOrderStatEcg,
}) => {
  const patient = MOCK_QUEUE_ITEMS.find((p) => p.tokenNumber === activeTokenNumber) || MOCK_QUEUE_ITEMS[0];
  const [hoveredFact, setHoveredFact] = useState<ClinicalFact | null>(null);
  const [statOrders, setStatOrders] = useState<string[]>([]);

  const toggleStatOrder = (order: string) => {
    setStatOrders((prev) =>
      prev.includes(order) ? prev.filter((o) => o !== order) : [...prev, order]
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5 select-none">
      {/* Patient Header Strip */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="text-center p-3 rounded-2xl bg-slate-50 border border-slate-200 shrink-0">
            <span className="text-[10px] text-slate-500 font-bold block">TOKEN</span>
            <span className="text-3xl font-mono font-black text-red-600">
              #{patient.tokenNumber}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-bold text-slate-900">
                {patient.name}
              </h1>
              <span className="text-xs text-slate-500 font-medium">
                ({patient.age} Y • {patient.sex} • ID: {patient.patientId})
              </span>
              <TriageBadge tier={patient.tier} size="sm" pulse={patient.tier === 'RED'} />
            </div>

            <p className="text-sm font-semibold text-slate-800">
              Chief Complaint: {patient.chiefComplaint}
            </p>

            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <span>Arrived: {patient.arrivedTime} ({patient.waitMinutes}m ago)</span>
              <span>•</span>
              <span className="text-teal-700 font-bold">Trigger: {patient.ruleId}</span>
            </div>
          </div>
        </div>

        {/* Quick Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              toggleStatOrder('ECG');
              onOrderStatEcg();
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
              statOrders.includes('ECG')
                ? 'bg-red-50 text-red-800 border-red-300 shadow-xs'
                : 'bg-white hover:bg-red-50 text-red-700 border-red-200 shadow-xs'
            }`}
          >
            <Zap size={16} />
            <span>{statOrders.includes('ECG') ? '✓ Stat ECG Ordered' : 'Order Stat ECG'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSoapEditor}
            className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md shadow-teal-700/20 flex items-center gap-2 transition-all active:scale-[0.98]"
          >
            <FileText size={16} />
            <span>Generate / Edit SOAP Note &rarr;</span>
          </button>
        </div>
      </div>

      {/* Contradiction Alert Banner */}
      <ContradictionBanner
        summary="Patient denies diabetes history on intake card (F04), but uploaded prescription OCR (F05) shows active Metformin 500mg BD and recent HbA1c is 8.2% (High)."
      />

      {/* Grid: Left Column (Vitals & Labs) | Right Column (Extracted Clinical Facts & Provenance) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left Column: Vitals Telemetry & Lab Sparklines */}
        <div className="space-y-4">
          {/* Verified Vitals Panel */}
          <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Activity size={16} className="text-teal-700" /> Objective Vitals (Stage 2)
              </span>
              <span className="text-xs text-slate-500 font-mono">17:18 by RN-8819</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-xs text-slate-500 font-medium">Oxygen Saturation</span>
                <div className="text-lg font-bold font-mono text-red-600 flex items-center justify-between">
                  <span>91%</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-100 text-red-800 font-bold border border-red-200">Hypoxic</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-xs text-slate-500 font-medium">Blood Pressure</span>
                <div className="text-lg font-bold font-mono text-slate-900 flex items-center justify-between">
                  <span>150/95</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold border border-amber-200">Stage 2 HTN</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-xs text-slate-500 font-medium">Heart Rate</span>
                <div className="text-lg font-bold font-mono text-amber-700 flex items-center justify-between">
                  <span>108 bpm</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold border border-amber-200">Tachy</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-xs text-slate-500 font-medium">Random Glucose</span>
                <div className="text-lg font-bold font-mono text-slate-900 flex items-center justify-between">
                  <span>210 mg/dL</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold border border-rose-200">Elevated</span>
                </div>
              </div>
            </div>
          </div>

          {/* Historical Labs & Trends */}
          <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <FileCheck size={16} className="text-teal-700" /> Historical EHR Labs
            </span>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900">HbA1c (Glycated Hb)</p>
                  <p className="text-xs text-slate-500">12-Mar-2026</p>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-rose-600 text-base">8.2%</span>
                  <span className="block text-[10px] text-slate-500">Target &lt; 7.0%</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900">Serum Creatinine</p>
                  <p className="text-xs text-slate-500">12-Mar-2026</p>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-emerald-700 text-base">1.1 mg/dL</span>
                  <span className="block text-[10px] text-slate-500">Normal Range</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Extracted Facts with Provenance Popovers */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Atomic Clinical Facts & Verification Provenance
                </h3>
                <p className="text-xs text-slate-500">
                  Hover any fact to trace back to raw dialectal audio or prescription OCR
                </p>
              </div>
              <span className="text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200">
                {MOCK_CLINICAL_FACTS.length} Facts Linked
              </span>
            </div>

            {/* Fact Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {MOCK_CLINICAL_FACTS.map((fact) => {
                const isRedFlag = fact.isRedFlag;
                return (
                  <div
                    key={fact.id}
                    onMouseEnter={() => setHoveredFact(fact)}
                    onMouseLeave={() => setHoveredFact(null)}
                    className={`p-3.5 rounded-2xl border transition-all duration-150 cursor-pointer ${
                      isRedFlag
                        ? 'bg-red-50/70 border-red-200 hover:border-red-400 shadow-xs'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300 shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-200 text-slate-700 font-bold">
                        [{fact.id}]
                      </span>
                      <span className="text-[10px] font-mono font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded-full border border-teal-200">
                        {Math.round(fact.confidence * 100)}% conf
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 leading-tight">
                      {fact.displayName}
                    </h4>

                    <p className="text-xs text-slate-600 mt-1 line-clamp-2 italic font-medium">
                      "{fact.rawValue}"
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Hovered Provenance Inspector Box */}
            <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2 shadow-sm">
              <div className="flex items-center justify-between text-xs">
                <span className="text-teal-400 font-bold flex items-center gap-1.5">
                  <Info size={14} /> Provenance Inspector
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {hoveredFact ? `Inspecting ${hoveredFact.id}` : 'Hover any fact above'}
                </span>
              </div>

              {hoveredFact ? (
                <div className="text-xs text-slate-300 space-y-1.5">
                  <p>
                    <strong className="text-white">Source Type:</strong>{' '}
                    <span className="font-mono text-teal-300 font-semibold">{hoveredFact.sourceType}</span>
                  </p>
                  <p className="italic bg-black/40 p-2.5 rounded-xl border border-white/10 text-slate-200">
                    "{hoveredFact.provenanceQuote}"
                  </p>
                  {hoveredFact.audioClipDuration && (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => alert(`Playing audio clip for ${hoveredFact.id}...`)}
                        className="px-3 py-1 rounded-lg bg-teal-500/20 text-teal-300 text-xs font-bold flex items-center gap-1.5 border border-teal-500/40 hover:bg-teal-500/30 transition-colors"
                      >
                        <Play size={12} /> Play Voice Snippet ({hoveredFact.audioClipDuration})
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">
                  Move your cursor over a clinical fact above to inspect original patient quotes, confidence scores, and raw audio timestamps.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorCockpit;
