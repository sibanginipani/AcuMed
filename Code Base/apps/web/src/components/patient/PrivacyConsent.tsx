import React from 'react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { ShieldCheck, Lock, Trash2, Mic, Volume2, ArrowLeft, Check, X } from 'lucide-react';

interface PrivacyConsentProps {
  language: Language;
  onAgree: () => void;
  onDecline: () => void;
  onBack: () => void;
}

/**
 * Screen 2: Plain-Language DPDP Privacy & Consent (Civic Light Redesign)
 */
export const PrivacyConsent: React.FC<PrivacyConsentProps> = ({
  language,
  onAgree,
  onDecline,
  onBack,
}) => {
  const t = TRANSLATIONS[language].consent;
  const common = TRANSLATIONS[language].common;

  const handleSpeak = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const text = `${t.title}. ${t.p1Title}. ${t.p2Title}. ${t.p3Title}.`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'or' ? 'or-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="flex flex-col justify-between select-none max-w-4xl mx-auto p-4 sm:p-6 md:p-8 space-y-6">
      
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
          <span className="text-xs sm:text-sm font-bold px-3.5 py-1.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 flex items-center gap-2 shadow-xs">
            <ShieldCheck size={16} className="text-teal-600" />
            <span>{t.badge}</span>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black text-slate-900 tracking-tight">
              {t.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
              {t.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={handleSpeak}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-800 text-xs sm:text-sm font-bold transition-colors self-start sm:self-auto shrink-0 shadow-xs"
          >
            <Volume2 size={18} className="text-teal-600" />
            <span>{t.listenBtn}</span>
          </button>
        </div>
      </div>

      {/* 3 Clear Benefit Cards (Responsive 3-Column on Tablet/Desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-2">
        {/* Card 1 */}
        <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-3">
          <div className="p-3 rounded-2xl bg-teal-50 text-teal-700 w-fit border border-teal-100">
            <Mic size={22} />
          </div>
          <div>
            <h4 className="text-base font-heading font-bold text-slate-900">
              {t.p1Title}
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1 leading-relaxed">
              {t.p1Desc}
            </p>
          </div>
        </div>

        {/* Card 2 */}
        <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-3">
          <div className="p-3 rounded-2xl bg-blue-50 text-blue-700 w-fit border border-blue-100">
            <Lock size={22} />
          </div>
          <div>
            <h4 className="text-base font-heading font-bold text-slate-900">
              {t.p2Title}
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1 leading-relaxed">
              {t.p2Desc}
            </p>
          </div>
        </div>

        {/* Card 3 */}
        <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between space-y-3">
          <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-700 w-fit border border-emerald-100">
            <Trash2 size={22} />
          </div>
          <div>
            <h4 className="text-base font-heading font-bold text-slate-900">
              {t.p3Title}
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1 leading-relaxed">
              {t.p3Desc}
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3 pt-2">
        <button
          type="button"
          onClick={onAgree}
          className="w-full py-4 sm:py-5 px-6 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-heading font-bold text-base sm:text-lg shadow-lg shadow-teal-700/20 flex items-center justify-center gap-2.5 transition-all"
        >
          <Check size={22} strokeWidth={3} />
          <span>{t.agreeBtn}</span>
        </button>

        <button
          type="button"
          onClick={onDecline}
          className="w-full py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors border border-slate-200"
        >
          <X size={16} />
          <span>{t.declineBtn}</span>
        </button>
      </div>

    </div>
  );
};

export default PrivacyConsent;
