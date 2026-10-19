import React from 'react';
import { Language, TriageTier } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { TriageBadge } from '../common/TriageBadge';
import { AlertTriangle, ArrowRight } from 'lucide-react';

interface PatientQueueStatusProps {
  language: Language;
  tokenNumber: number;
  tier: TriageTier;
  estimatedWaitMinutes: number;
  currentCallingToken?: number;
  onConditionDeteriorated?: () => void;
  onOpenWallet?: () => void;
}

/**
 * Patient Live Queue Status Screen (Screen 13) - Responsive Civic Layout
 */
export const PatientQueueStatus: React.FC<PatientQueueStatusProps> = ({
  language,
  tokenNumber = 42,
  tier = 'RED',
  estimatedWaitMinutes = 2,
  currentCallingToken = 41,
  onConditionDeteriorated,
  onOpenWallet,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <div className="flex flex-col justify-between select-none max-w-5xl mx-auto p-4 sm:p-6 md:p-8 space-y-6">
      {/* Top Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs sm:text-sm font-semibold text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200 flex items-center gap-2 shadow-xs">
            <span className="h-2 w-2 rounded-full bg-emerald-600 animate-ping" />
            {t.queue.liveBadge}
          </span>
          <span className="text-xs sm:text-sm font-mono font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-lg border border-slate-200">
            {t.queue.kioskNum}
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-heading font-black text-slate-900 tracking-tight">
          {t.queue.title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
          {t.queue.subtitle}
        </p>
      </div>

      {/* Main Grid: 2 Columns on Desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-2">
        {/* Left Column: Token Acuity Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-50 border border-slate-200 text-center space-y-4 shadow-xs">
          <div className="flex justify-center">
            <TriageBadge tier={tier} size="md" pulse={tier === 'RED' || tier === 'ORANGE'} />
          </div>

          <div>
            <span className="text-xs text-slate-500 uppercase tracking-widest font-bold">
              {t.queue.tokenLabel}
            </span>
            <div className="text-6xl sm:text-7xl font-mono font-black text-slate-900 tracking-wider mt-1">
              #{tokenNumber}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-200 text-left">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <span className="text-xs text-slate-500 block font-medium">
                {t.queue.servingLabel}
              </span>
              <span className="text-xl sm:text-2xl font-bold text-teal-800 font-mono mt-1 block">
                #{currentCallingToken}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <span className="text-xs text-slate-500 block font-medium">
                {t.queue.waitLabel}
              </span>
              <span className="text-xl sm:text-2xl font-bold text-slate-900 font-mono mt-1 block">
                ~{estimatedWaitMinutes} {t.common.mins}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Deterioration Escalation & Wallet Navigation */}
        <div className="space-y-4 flex flex-col justify-between">
          {/* Dynamic Deterioration Escalation Card */}
          <div className="p-6 rounded-3xl bg-amber-50 border border-amber-300 space-y-3 shadow-xs">
            <div className="flex items-center gap-2 text-amber-950 text-base font-bold">
              <AlertTriangle size={20} className="text-amber-700" />
              <span>{t.queue.deteriorateTitle}</span>
            </div>
            <p className="text-xs sm:text-sm text-amber-900 leading-relaxed font-medium">
              {t.queue.deteriorateDesc}
            </p>
            <button
              type="button"
              onClick={onConditionDeteriorated}
              className="w-full py-3.5 px-4 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-bold transition-all shadow-xs active:scale-[0.99]"
            >
              {t.queue.deteriorateBtn}
            </button>
          </div>

          {/* Wallet Action Button */}
          {onOpenWallet && (
            <button
              type="button"
              onClick={onOpenWallet}
              className="w-full py-4 sm:py-5 px-6 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-heading font-bold text-base sm:text-lg shadow-lg shadow-teal-700/20 flex items-center justify-center gap-2.5 transition-all active:scale-[0.99]"
            >
              <span>{t.queue.walletBtn}</span>
              <ArrowRight size={22} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientQueueStatus;
