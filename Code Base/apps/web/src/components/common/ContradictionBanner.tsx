import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, FileText, Mic, CheckCircle } from 'lucide-react';

interface ContradictionSource {
  type: 'PATIENT_CLAIM' | 'DOCUMENT_OCR' | 'EMR_HISTORY' | 'VITALS';
  title: string;
  detail: string;
  timestamp?: string;
}

interface ContradictionBannerProps {
  title?: string;
  summary: string;
  sources?: ContradictionSource[];
  className?: string;
  onAcknowledge?: () => void;
}

/**
 * ContradictionBanner Component
 * 
 * Clinical Intent & Safety Rationale:
 * Medical errors frequently happen when patient verbal reports conflict with pharmacological
 * evidence (e.g. patient reports "no diabetes" because they consider it "cured" or forgot, yet
 * takes Metformin 500mg daily).
 * 
 * This component provides an amber tactile banner that immediately flags conflicting facts to
 * the physician or triage nurse before medication reconciliation, without silently overriding
 * either claim.
 */
export const ContradictionBanner: React.FC<ContradictionBannerProps> = ({
  title = 'Clinical Contradiction Detected',
  summary,
  sources = [
    {
      type: 'PATIENT_CLAIM',
      title: 'Patient Verbal / Questionnaire (F04)',
      detail: 'Selected "No Diabetes Mellitus" during intake questionnaire.',
      timestamp: 'Today, 17:16'
    },
    {
      type: 'DOCUMENT_OCR',
      title: 'Uploaded Prescription OCR (F05)',
      detail: 'Prescription from 12-Apr-2026 specifies Tab Metformin 500mg twice daily.',
      timestamp: 'Today, 17:17'
    }
  ],
  className = '',
  onAcknowledge
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);

  const handleAcknowledge = () => {
    setAcknowledged(true);
    if (onAcknowledge) onAcknowledge();
  };

  return (
    <div
      role="alert"
      className={`rounded-xl border border-amber-500/40 bg-amber-500/10 backdrop-blur-md p-3.5 transition-all duration-200 shadow-[0_4px_20px_rgba(245,158,11,0.12)] ${
        acknowledged ? 'opacity-60 border-neutral-700 bg-neutral-900/40' : ''
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400 shrink-0 mt-0.5">
            <AlertTriangle size={18} strokeWidth={2.5} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold text-amber-300">
                {title}
              </h4>
              {acknowledged && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle size={10} /> Verified by Doctor
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
              {summary}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!acknowledged && (
            <button
              type="button"
              onClick={handleAcknowledge}
              className="text-xs font-medium px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 transition-colors"
            >
              Acknowledge
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
            aria-label={isExpanded ? 'Collapse contradiction details' : 'Expand contradiction details'}
          >
            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>
      </div>

      {/* Expandable Evidence Drill-Down */}
      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-amber-500/20 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
          {sources.map((src, idx) => (
            <div
              key={idx}
              className="p-2.5 rounded-lg bg-black/40 border border-white/5 flex flex-col gap-1"
            >
              <div className="flex items-center justify-between text-neutral-400">
                <span className="flex items-center gap-1.5 font-medium text-neutral-200">
                  {src.type === 'PATIENT_CLAIM' ? (
                    <Mic size={13} className="text-teal-400" />
                  ) : (
                    <FileText size={13} className="text-cyan-400" />
                  )}
                  {src.title}
                </span>
                {src.timestamp && (
                  <span className="text-[10px] text-neutral-500 font-mono">{src.timestamp}</span>
                )}
              </div>
              <p className="text-neutral-300 italic">"{src.detail}"</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContradictionBanner;
