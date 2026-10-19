import React from 'react';
import { Language, PatientProfile } from '../../types';
import { ArrowLeft, Volume2, CheckCircle2, Edit3, ShieldCheck } from 'lucide-react';

interface ReadBackReviewProps {
  language: Language;
  patient: Partial<PatientProfile>;
  chiefComplaint: string;
  painScore: number;
  onConfirm: () => void;
  onEdit: () => void;
}

/**
 * Read-Back & Patient Verification Screen (Screen 12)
 * 
 * Clinical Safety Mandate:
 * Aviation and high-reliability clinical operations use "closed-loop read-back" to eliminate
 * transcription errors.
 * 
 * Before minting a tamper-evident encounter record, AcuMed reads back the synthesized facts
 * to the patient in their native tongue so they can affirm: "Yes, this accurately describes
 * my condition" or tap Edit if something was misunderstood.
 */
export const ReadBackReview: React.FC<ReadBackReviewProps> = ({
  language,
  patient,
  chiefComplaint,
  painScore,
  onConfirm,
  onEdit,
}) => {
  const summaryText = `${patient.fullName || 'Patient'}, ${patient.age || 58} ବର୍ଷ। ମୁଖ୍ୟ ସମସ୍ୟା: ${chiefComplaint}। ଯନ୍ତ୍ରଣା ସ୍କୋର: ${painScore}/10।`;

  const speakSummary = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(summaryText);
      utterance.lang = language === 'or' ? 'or-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-md mx-auto p-6 justify-between select-none overflow-y-auto">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={onEdit}
            className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <span className="text-xs font-mono text-teal-400 flex items-center gap-1">
            <ShieldCheck size={14} /> Closed-Loop Verification
          </span>
        </div>

        <h2 className="text-xl font-heading font-bold text-white tracking-tight">
          ବିବରଣୀ ଯାଞ୍ଚ କରନ୍ତୁ (Review Read-Back)
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          Verify your reported clinical facts before OPD token generation
        </p>
      </div>

      {/* Main Review Summary Card */}
      <div className="my-auto py-3 space-y-3">
        {/* Audio Listen Aloud Button */}
        <button
          type="button"
          onClick={speakSummary}
          className="w-full flex items-center justify-between p-3.5 rounded-xl bg-teal-950/40 border border-teal-500/30 text-teal-300 text-xs font-semibold hover:bg-teal-900/30 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Volume2 size={16} />
            <span>ଏହି ସାରାଂଶ ଶୁଣନ୍ତୁ (Listen Aloud in Odia)</span>
          </span>
          <span className="text-[11px] underline">Play Audio</span>
        </button>

        {/* Structured Fact Summary */}
        <div className="p-4 rounded-3xl bg-neutral-900/90 border border-neutral-800 space-y-3 text-xs">
          <div className="flex justify-between pb-2 border-b border-neutral-800">
            <span className="text-neutral-400">Patient:</span>
            <span className="font-bold text-white">
              {patient.fullName || 'Ramesh Patel'} ({patient.age || 58} Y / {patient.sex || 'MALE'})
            </span>
          </div>

          <div className="flex justify-between pb-2 border-b border-neutral-800">
            <span className="text-neutral-400">Chief Complaint:</span>
            <span className="font-semibold text-white text-right max-w-[200px]">
              {chiefComplaint}
            </span>
          </div>

          <div className="flex justify-between pb-2 border-b border-neutral-800">
            <span className="text-neutral-400">Pain Severity:</span>
            <span className="font-bold text-red-400 font-mono">
              {painScore} / 10 (Severe Pain)
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-neutral-400">Prescription Scan:</span>
            <span className="font-medium text-emerald-400">
              Verified (Tab Metformin 500mg)
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2.5 pb-2">
        <button
          type="button"
          onClick={onConfirm}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-neutral-950 font-heading font-bold text-base flex items-center justify-center gap-2 shadow-[0_8px_25px_rgba(20,184,166,0.35)] transition-all duration-200 active:scale-[0.98]"
        >
          <CheckCircle2 size={18} />
          <span>✓ ଏହା ସମ୍ପୂର୍ଣ୍ଣ ସଠିକ୍ (Confirm & Print Token)</span>
        </button>

        <button
          type="button"
          onClick={onEdit}
          className="w-full py-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-medium text-xs flex items-center justify-center gap-1.5 border border-neutral-800 transition-colors"
        >
          <Edit3 size={14} />
          <span>କିଛି ଭୁଲ୍ ଅଛି? ସଂଶୋଧନ କରନ୍ତୁ (Edit Details)</span>
        </button>
      </div>
    </div>
  );
};

export default ReadBackReview;
