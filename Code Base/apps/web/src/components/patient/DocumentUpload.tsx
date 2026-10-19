import React, { useState } from 'react';
import { Language, ClinicalFact } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { ArrowLeft, Camera, UploadCloud, FileText, AlertCircle, Sparkles, ArrowRight } from 'lucide-react';

interface DocumentUploadProps {
  language: Language;
  onDocumentProcessed: (fact: ClinicalFact) => void;
  onSkip: () => void;
  onBack: () => void;
}

/**
 * Past Prescription & Document OCR Intake (Screen 10) - Responsive Civic Layout
 */
export const DocumentUpload: React.FC<DocumentUploadProps> = ({
  language,
  onDocumentProcessed,
  onSkip,
  onBack,
}) => {
  const t = TRANSLATIONS[language];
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
    provenanceQuote: 'Prescription OCR: "Tab Metformin 500mg - 1 tab twice daily"',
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
    <div className="flex flex-col justify-between select-none max-w-5xl mx-auto p-4 sm:p-6 md:p-8 space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            aria-label="Back"
          >
            <ArrowLeft size={20} />
          </button>
          <span className="text-xs sm:text-sm font-bold text-slate-500 bg-slate-100 px-3.5 py-1.5 rounded-full border border-slate-200">
            {t.common.step} 10 {t.common.of} 12
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-heading font-black text-slate-900 tracking-tight">
          {t.document.title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
          {t.document.subtitle}
        </p>
      </div>

      {/* Main Upload / Scan Area */}
      <div className="py-2">
        {!isScanned ? (
          <div
            onClick={handleSimulateScan}
            className={`p-8 sm:p-12 rounded-3xl border-2 border-dashed cursor-pointer transition-all duration-200 flex flex-col items-center justify-center text-center ${
              isScanning
                ? 'border-teal-500 bg-teal-50/70 animate-pulse'
                : 'border-teal-300 bg-teal-50/40 hover:bg-teal-50/80 hover:border-teal-400'
            }`}
          >
            <div className="h-24 w-24 rounded-3xl bg-teal-100 text-teal-800 border border-teal-200 flex items-center justify-center mb-4 shadow-sm">
              {isScanning ? <Sparkles className="animate-spin text-teal-700" size={38} /> : <Camera size={44} />}
            </div>

            <h3 className="text-lg sm:text-xl font-heading font-black text-slate-900">
              {isScanning ? t.document.scanning : t.document.tapToScan}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5 max-w-md font-medium">
              {t.document.scanPrompt}
            </p>

            <span className="mt-5 px-5 py-2.5 rounded-full bg-white text-teal-800 text-xs sm:text-sm font-bold border border-teal-200 shadow-xs flex items-center gap-2">
              <UploadCloud size={18} /> {t.document.tapToScan}
            </span>
          </div>
        ) : (
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-50 border border-teal-200 shadow-sm space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between">
              <span className="text-base sm:text-lg font-bold text-teal-900 flex items-center gap-2">
                <FileText size={22} className="text-teal-700" /> {t.document.rxFound}
              </span>
              <span className="text-xs sm:text-sm font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200">
                {t.document.confidence}: 92%
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Simulated Prescription OCR Extract */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 space-y-2.5 text-xs sm:text-sm shadow-xs">
                <div className="flex justify-between text-slate-500 font-semibold pb-2 border-b border-slate-100">
                  <span>{t.common.hospitalName}</span>
                  <span>12/04/2026</span>
                </div>
                <p className="text-slate-900 font-mono font-bold text-sm sm:text-base">
                  Rx: Tab Metformin 500mg — 1-0-1 (After Food)
                </p>
                <p className="text-slate-900 font-mono font-bold text-sm sm:text-base">
                  Rx: Tab Telmisartan 40mg — 1-0-0 (Morning)
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm flex flex-col justify-center gap-2 shadow-xs">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <AlertCircle size={20} className="text-amber-700 shrink-0" />
                  <span>Clinical Contradiction Alert</span>
                </div>
                <p className="leading-relaxed font-medium">
                  {t.document.contradictionAlert}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Navigation */}
      <div className="space-y-3 pt-2">
        <button
          type="button"
          onClick={isScanned ? handleProceed : handleSimulateScan}
          className="w-full py-4 sm:py-5 px-6 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-heading font-bold text-base sm:text-lg shadow-lg shadow-teal-700/20 transition-all flex items-center justify-center gap-2.5"
        >
          <span>{isScanned ? t.document.continueBtn : t.document.tapToScan}</span>
          <ArrowRight size={22} />
        </button>

        <button
          type="button"
          onClick={onSkip}
          className="w-full py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition-colors border border-slate-200"
        >
          {t.document.skipBtn}
        </button>
      </div>
    </div>
  );
};

export default DocumentUpload;
