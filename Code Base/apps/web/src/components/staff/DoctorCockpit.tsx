import React, { useState } from 'react';
import { QueueItem, ClinicalFact } from '../../types';
import { MOCK_QUEUE_ITEMS, MOCK_CLINICAL_FACTS } from '../../data/mockData';
import { TriageBadge } from '../common/TriageBadge';
import { ContradictionBanner } from '../common/ContradictionBanner';
import { 
  Stethoscope, 
  FileText, 
  Activity, 
  Heart, 
  Wind, 
  Clock, 
  Info, 
  CheckCircle, 
  AlertTriangle,
  Play,
  FileCheck,
  Send,
  Zap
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
 * In a crowded hospital OPD, physicians see 60+ patients in a 4-hour morning shift.
 * Staring at cluttered electronic forms leads to cognitive fatigue and missed diagnoses.
 * 
 * Features:
 * 1. Zero-scroll, high-density layout fitting standard 1440×900 clinical displays.
 * 2. High-visibility contradiction banner right below the patient header.
 * 3. Provenance popovers: Every extracted clinical fact can be hovered to inspect the
 *    exact patient voice quote or scanned prescription bounding box.
 * 4. Rapid Stat clinical order actions (ECG, Troponin, Referral).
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
    <div className="max-w-7xl mx-auto p-6 space-y-5 select-none">
      {/* Patient Header Strip */}
      <div className="p-5 rounded-3xl bg-neutral-900/95 border border-neutral-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="text-center p-3 rounded-2xl bg-neutral-950 border border-neutral-800 shrink-0">
            <span className="text-[10px] text-neutral-400 font-mono block">OPD TOKEN</span>
            <span className="text-3xl font-heading font-black text-red-400 font-mono">
              #{patient.tokenNumber}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-heading font-extrabold text-white">
                {patient.name}
              </h1>
              <span className="text-xs text-neutral-400 font-medium">
                ({patient.age} Y • {patient.sex} • ID: {patient.patientId})
              </span>
              <TriageBadge tier={patient.tier} size="sm" pulse={patient.tier === 'RED'} />
            </div>

            <p className="text-xs font-semibold text-neutral-200">
              Chief Complaint: {patient.chiefComplaint}
            </p>

            <div className="flex items-center gap-2 text-[11px] text-neutral-400 font-mono">
              <span>Arrived: {patient.arrivedTime} ({patient.waitMinutes}m ago)</span>
              <span>•</span>
              <span className="text-teal-400">Trigger: {patient.ruleId}</span>
            </div>
          </div>
        </div>

        {/* Quick Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOrderStatEcg}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
              statOrders.includes('ECG')
                ? 'bg-red-500/20 text-red-300 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.25)]'
                : 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/30'
            }`}
          >
            <Zap size={15} />
            <span>{statOrders.includes('ECG') ? '✓ Stat ECG Ordered' : 'Order Stat ECG'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSoapEditor}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-neutral-950 font-heading font-bold text-xs shadow-[0_4px_20px_rgba(20,184,166,0.3)] flex items-center gap-2 transition-all active:scale-[0.98]"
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
          <div className="p-5 rounded-3xl bg-neutral-900/90 border border-neutral-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Activity size={15} className="text-teal-400" /> Objective Vitals (Stage 2)
              </span>
              <span className="text-[10px] text-neutral-400 font-mono">17:18 by RN-8819</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 rounded-2xl bg-black/40 border border-white/5 space-y-0.5">
                <span className="text-[10px] text-neutral-400">Oxygen Saturation</span>
                <div className="text-lg font-bold font-mono text-red-400 flex items-center justify-between">
                  <span>91%</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-300">Hypoxic</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-black/40 border border-white/5 space-y-0.5">
                <span className="text-[10px] text-neutral-400">Blood Pressure</span>
                <div className="text-lg font-bold font-mono text-white flex items-center justify-between">
                  <span>150/95</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">Stage 2 HTN</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-black/40 border border-white/5 space-y-0.5">
                <span className="text-[10px] text-neutral-400">Heart Rate</span>
                <div className="text-lg font-bold font-mono text-amber-400 flex items-center justify-between">
                  <span>108 bpm</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">Tachy</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-black/40 border border-white/5 space-y-0.5">
                <span className="text-[10px] text-neutral-400">Random Glucose</span>
                <div className="text-lg font-bold font-mono text-white flex items-center justify-between">
                  <span>210 mg/dL</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300">Elevated</span>
                </div>
              </div>
            </div>
          </div>

          {/* Historical Labs & Trends */}
          <div className="p-5 rounded-3xl bg-neutral-900/90 border border-neutral-800 space-y-3">
            <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <FileCheck size={15} className="text-cyan-400" /> Historical EHR Labs
            </span>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white">HbA1c (Glycated Hb)</p>
                  <p className="text-[10px] text-neutral-400">12-Mar-2026</p>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-rose-400 text-sm">8.2%</span>
                  <span className="block text-[10px] text-neutral-500">Target &lt; 7.0%</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white">Serum Creatinine</p>
                  <p className="text-[10px] text-neutral-400">12-Mar-2026</p>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-emerald-400 text-sm">1.1 mg/dL</span>
                  <span className="block text-[10px] text-neutral-500">Normal Range</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Extracted Facts with Provenance Popovers */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-5 rounded-3xl bg-neutral-900/90 border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-heading font-bold text-white">
                  Atomic Clinical Facts & Verification Provenance
                </h3>
                <p className="text-xs text-neutral-400">
                  Hover any fact to trace back to raw dialectal audio or prescription OCR
                </p>
              </div>
              <span className="text-xs font-mono text-teal-400">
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
                        ? 'bg-red-500/10 border-red-500/30 hover:border-red-500/60'
                        : 'bg-black/40 border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-neutral-300 font-bold">
                        [{fact.id}]
                      </span>
                      <span className="text-[10px] font-mono text-teal-400 bg-teal-500/10 px-1.5 py-0.5 rounded border border-teal-500/20">
                        {Math.round(fact.confidence * 100)}% conf
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-white leading-tight">
                      {fact.displayName}
                    </h4>

                    <p className="text-[11px] text-neutral-400 mt-1 line-clamp-2 italic">
                      "{fact.rawValue}"
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Hovered Provenance Inspector Box */}
            <div className="p-4 rounded-2xl bg-neutral-950 border border-teal-500/40 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-teal-300 font-bold flex items-center gap-1.5">
                  <Info size={14} /> Provenance Inspector
                </span>
                <span className="text-[10px] font-mono text-neutral-400">
                  {hoveredFact ? `Inspecting ${hoveredFact.id}` : 'Hover any fact above'}
                </span>
              </div>

              {hoveredFact ? (
                <div className="text-xs text-neutral-300 space-y-1.5 animate-fadeIn">
                  <p>
                    <strong className="text-white">Source Type:</strong>{' '}
                    <span className="font-mono text-teal-400">{hoveredFact.sourceType}</span>
                  </p>
                  <p className="italic bg-black/40 p-2 rounded-xl border border-white/5">
                    "{hoveredFact.provenanceQuote}"
                  </p>
                  {hoveredFact.audioClipDuration && (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => alert(`Playing audio clip for ${hoveredFact.id}...`)}
                        className="px-2.5 py-1 rounded-lg bg-teal-500/20 text-teal-300 text-[11px] font-semibold flex items-center gap-1 border border-teal-500/30"
                      >
                        <Play size={12} /> Play Voice Snippet ({hoveredFact.audioClipDuration})
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-neutral-500 italic">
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
