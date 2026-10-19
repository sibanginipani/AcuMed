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
 * ContradictionBanner Component (Clean Clinical Alert)
 * 
 * Flags conflicting medical claims (e.g., patient verbally claims "no diabetes",
 * but uploaded prescription reveals active Metformin).
 */
export const ContradictionBanner: React.FC<ContradictionBannerProps> = ({
  title = 'Clinical Contradiction Detected',
  summary,
  sources = [
    {
      type: 'PATIENT_CLAIM',
      title: 'Patient Verbal / Questionnaire (F04)',
      detail: 'Selected "No Diabetes Mellitus" during intake questionnaire.',
      timestamp: 'Today, 17:16',
    },
    {
      type: 'DOCUMENT_OCR',
      title: 'Uploaded Prescription OCR (F05)',
      detail: 'Prescription from 12-Apr-2026 specifies Tab Metformin 500mg twice daily.',
      timestamp: 'Today, 17:17',
    },
  ],
  className = '',
  onAcknowledge,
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
      className={`rounded-2xl border border-amber-300 bg-amber-50/90 p-4 transition-all duration-200 shadow-xs ${
        acknowledged ? 'opacity-60 bg-slate-100 border-slate-300' : ''
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0 mt-0.5 border border-amber-200">
            <AlertTriangle size={20} strokeWidth={2.5} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-amber-950 font-heading">
                {title}
              </h4>
              {acknowledged && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1 font-bold">
                  <CheckCircle size={11} /> Verified by Doctor
                </span>
              )}
            </div>
            <p className="text-xs text-amber-900/90 mt-1 leading-relaxed font-medium">
              {summary}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!acknowledged && (
            <button
              type="button"
              onClick={handleAcknowledge}
              className="text-xs font-bold px-3 py-1.5 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-900 border border-amber-400 transition-colors"
            >
              Acknowledge
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-xl text-amber-800 hover:bg-amber-200/60 transition-colors"
            aria-label={isExpanded ? 'Collapse contradiction details' : 'Expand contradiction details'}
          >
            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>
      </div>

      {/* Expandable Evidence Drill-Down */}
      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-amber-200 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
          {sources.map((src, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-white border border-amber-200 shadow-2xs flex flex-col gap-1"
            >
              <div className="flex items-center justify-between text-slate-500">
                <span className="flex items-center gap-1.5 font-bold text-slate-800">
                  {src.type === 'PATIENT_CLAIM' ? (
                    <Mic size={14} className="text-teal-600" />
                  ) : (
                    <FileText size={14} className="text-blue-600" />
                  )}
                  {src.title}
                </span>
                {src.timestamp && (
                  <span className="text-[10px] text-slate-400 font-mono">{src.timestamp}</span>
                )}
              </div>
              <p className="text-slate-700 italic">"{src.detail}"</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContradictionBanner;
