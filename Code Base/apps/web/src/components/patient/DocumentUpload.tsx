import React, { useState } from 'react';
import { Language, ClinicalFact } from '../../types';
import { ArrowLeft, Camera, UploadCloud, FileText, Check, AlertCircle, Sparkles } from 'lucide-react';

interface DocumentUploadProps {
  language: Language;
  onDocumentProcessed: (fact: ClinicalFact) => void;
  onSkip: () => void;
  onBack: () => void;
}

/**
 * Past Prescription & Document OCR Intake (Screen 10)
 * 
 * Clinical Safety Relevance:
 * Patients frequently misremember the exact dosage, chemical name, or frequency of their
 * chronic medications. Capturing prescription slips via camera OCR allows the clinical engine
 * to detect high-risk pharmacological contradictions (e.g. patient taking Metformin despite
 * reporting "No diabetes" verbally).
 */
export const DocumentUpload: React.FC<DocumentUploadProps> = ({
  language,
  onDocumentProcessed,
  onSkip,
  onBack,
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [isScanned, setIsScanned] = useState(false);

  const mockOcrFact: ClinicalFact = {
    id: 'F05',
    sourceType: 'OCR_DOCUMENT',
    category: 'MEDICATION',
    displayName: 'Tab Metformin 500mg BD',
    rawValue: 'Tab Metformin 500mg BD (Prescription 12/04/2026)',
    isNegated: false,
    isRedFlag: false,
    confidence: 0.92,
    hasPrescriptionCrop: true,
    provenanceQuote: 'Prescription OCR (12-Apr-2026): "Tab Metformin 500mg - 1 tab twice daily"',
  };

  const handleSimulateScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setIsScanned(true);
    }, 1200);
  };

  const handleProceed = () => {
    onDocumentProcessed(mockOcrFact);
  };

  return (
    <div className="flex flex-col h-full max-w-md mx-auto p-6 justify-between select-none overflow-y-auto">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <span className="text-xs font-mono text-neutral-500">Step 10 of 10</span>
        </div>

        <h2 className="text-xl font-heading font-bold text-white tracking-tight">
          ପୁରୁଣା ଔଷଧ କାଗଜ / ଫାଇଲ୍ (Upload Rx)
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          Scan previous prescription or discharge paper for AI verification
        </p>
      </div>

      {/* Main Upload / Scan Area */}
      <div className="my-auto py-4 space-y-4">
        {!isScanned ? (
          <div
            onClick={handleSimulateScan}
            className={`p-6 rounded-3xl border-2 border-dashed cursor-pointer transition-all duration-200 flex flex-col items-center justify-center text-center ${
              isScanning
                ? 'border-teal-500 bg-teal-950/30 animate-pulse'
                : 'border-neutral-700 bg-neutral-900/50 hover:border-teal-500/60 hover:bg-neutral-900/80'
            }`}
          >
            <div className="h-16 w-16 rounded-2xl bg-teal-500/10 text-teal-300 border border-teal-500/20 flex items-center justify-center mb-3">
              {isScanning ? <Sparkles className="animate-spin" size={28} /> : <Camera size={28} />}
            </div>

            <h3 className="text-sm font-heading font-bold text-white">
              {isScanning ? 'ଡକ୍ୟୁମେଣ୍ଟ୍ ସ୍କାନ୍ ଚାଲିଛି... (Analyzing OCR)' : 'କ୍ୟାମେରା ଆଗରେ କାଗଜ ଦେଖାନ୍ତୁ'}
            </h3>
            <p className="text-xs text-neutral-400 mt-1 max-w-xs">
              Hold previous doctor prescription in front of scanner or tap to load demo sample
            </p>

            <span className="mt-4 px-3 py-1 rounded-full bg-neutral-800 text-neutral-300 text-[11px] font-mono border border-white/5 flex items-center gap-1.5">
              <UploadCloud size={14} /> Tap to Capture Demo Rx
            </span>
          </div>
        ) : (
          <div className="p-4 rounded-3xl bg-neutral-900/90 border border-teal-500/40 space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-teal-300 flex items-center gap-1.5">
                <FileText size={15} /> Prescription Recognized
              </span>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                Confidence 92%
              </span>
            </div>

            {/* Simulated Prescription OCR Extract */}
            <div className="p-3 rounded-2xl bg-black/60 border border-white/10 space-y-2 text-xs">
              <div className="flex justify-between text-neutral-400 text-[11px] pb-1 border-b border-white/5">
                <span>District Hospital Kendrapara (OPD Slip)</span>
                <span>Date: 12-Apr-2026</span>
              </div>
              <p className="text-white font-mono font-semibold">
                Rx: Tab Metformin 500mg — 1-0-1 (After Food)
              </p>
              <p className="text-white font-mono font-semibold">
                Rx: Tab Telmisartan 40mg — 1-0-0 (Morning)
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>
                <strong>Cross-Reference Alert:</strong> Detected Metformin 500mg indicates diabetes therapy, conflicting with "No diabetes" report.
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Footer Navigation */}
      <div className="space-y-3 pb-2">
        <button
          type="button"
          onClick={isScanned ? handleProceed : handleSimulateScan}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-neutral-950 font-heading font-bold text-base shadow-[0_8px_25px_rgba(20,184,166,0.35)] transition-all duration-200 active:scale-[0.98]"
        >
          {isScanned ? 'ଫଳାଫଳ ଯାଞ୍ଚ କରନ୍ତୁ / Review Summary &rarr;' : 'କାଗଜ ସ୍କାନ୍ କରନ୍ତୁ / Scan Paper'}
        </button>

        <button
          type="button"
          onClick={onSkip}
          className="w-full py-2.5 rounded-xl text-neutral-400 hover:text-white text-xs font-medium transition-colors"
        >
          ମୋ ପାଖରେ କୌଣସି ପୁରୁଣା କାଗଜ ନାହିଁ (Skip & Proceed)
        </button>
      </div>
    </div>
  );
};

export default DocumentUpload;
