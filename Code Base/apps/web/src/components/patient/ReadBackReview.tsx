import React from 'react';
import { Language, PatientProfile } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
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
 * Read-Back & Patient Verification Screen (Screen 12) - Responsive Civic Layout
 */
export const ReadBackReview: React.FC<ReadBackReviewProps> = ({
  language,
  patient,
  chiefComplaint,
  painScore,
  onConfirm,
  onEdit,
}) => {
  const t = TRANSLATIONS[language];
  const summaryText = `${patient.fullName || 'Patient'}, ${patient.age || 58} ${t.common.years}। ${chiefComplaint}। ${painScore}/10।`;

  const speakSummary = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(summaryText);
      utterance.lang = language === 'or' ? 'or-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  const localizedSex = 
    patient.sex === 'FEMALE' 
      ? t.registration.female 
      : patient.sex === 'OTHER' 
        ? t.registration.otherSex 
        : t.registration.male;

  return (
    <div className="flex flex-col justify-between select-none max-w-4xl mx-auto p-4 sm:p-6 md:p-8 space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={onEdit}
            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            aria-label="Back"
          >
            <ArrowLeft size={20} />
          </button>
          <span className="text-xs sm:text-sm font-bold text-teal-800 bg-teal-50 px-3.5 py-1.5 rounded-full border border-teal-200 flex items-center gap-2 shadow-xs">
            <ShieldCheck size={16} className="text-teal-700" />
            {t.common.verified}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black text-slate-900 tracking-tight">
              {t.readBack.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
              {t.readBack.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={speakSummary}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-800 text-xs sm:text-sm font-bold transition-colors self-start sm:self-auto shrink-0 shadow-xs"
          >
            <Volume2 size={18} className="text-teal-700" />
            <span>{t.readBack.listenBtn}</span>
          </button>
        </div>
      </div>

      {/* Main Review Summary Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-50 border border-slate-200 space-y-4 shadow-xs">
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 space-y-3.5 text-sm sm:text-base">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-slate-500 font-medium">{t.readBack.patientLabel}</span>
            <span className="font-bold text-slate-900">
              {patient.fullName || 'ରମେଶ ପଟେଲ'} ({patient.age || 58} {t.common.years} / {localizedSex})
            </span>
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-slate-500 font-medium">{t.readBack.complaintLabel}</span>
            <span className="font-bold text-slate-900 text-right max-w-sm">
              {chiefComplaint}
            </span>
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="text-slate-500 font-medium">{t.readBack.painLabel}</span>
            <span className="font-mono font-bold text-red-600 bg-red-50 px-3 py-1 rounded-xl border border-red-200">
              {painScore} / 10
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-500 font-medium">{t.readBack.rxLabel}</span>
            <span className="font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200 text-xs sm:text-sm">
              {t.readBack.rxValue}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3 pt-2">
        <button
          type="button"
          onClick={onConfirm}
          className="w-full py-4 sm:py-5 px-6 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-heading font-bold text-base sm:text-lg flex items-center justify-center gap-2.5 shadow-lg shadow-teal-700/20 transition-all"
        >
          <CheckCircle2 size={22} strokeWidth={2.5} />
          <span>{t.readBack.confirmBtn}</span>
        </button>

        <button
          type="button"
          onClick={onEdit}
          className="w-full py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors border border-slate-200"
        >
          <Edit3 size={16} />
          <span>{t.readBack.editBtn}</span>
        </button>
      </div>
    </div>
  );
};

export default ReadBackReview;
