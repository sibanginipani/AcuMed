import React from 'react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { Sun, Sunset, Moon, QrCode, ArrowLeft, Download } from 'lucide-react';

interface PatientWalletProps {
  language: Language;
  onBack: () => void;
}

/**
 * Patient Health Wallet & Sun/Moon Medication Schedule (Screen 14) - Responsive Civic Layout
 */
export const PatientWallet: React.FC<PatientWalletProps> = ({
  language,
  onBack,
}) => {
  const t = TRANSLATIONS[language];

  const medications = [
    {
      name: t.wallet.med1Name,
      purpose: t.wallet.med1Purpose,
      morning: true,
      afternoon: false,
      night: false,
      withFood: t.wallet.med1Food,
      pillColor: 'bg-amber-400',
    },
    {
      name: t.wallet.med2Name,
      purpose: t.wallet.med2Purpose,
      morning: true,
      afternoon: false,
      night: true,
      withFood: t.wallet.med2Food,
      pillColor: 'bg-emerald-500',
    },
    {
      name: t.wallet.med3Name,
      purpose: t.wallet.med3Purpose,
      morning: false,
      afternoon: false,
      night: true,
      withFood: t.wallet.med3Food,
      pillColor: 'bg-blue-500',
    },
  ];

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
          <span className="text-xs sm:text-sm font-bold text-teal-800 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200 shadow-xs">
            {t.wallet.badge}
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-heading font-black text-slate-900 tracking-tight">
          {t.wallet.title}
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          {t.wallet.subtitle}
        </p>
      </div>

      {/* Medication Cards: Responsive 3 Columns on Desktop */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-2">
        {medications.map((med, idx) => (
          <div
            key={idx}
            className="p-5 rounded-3xl bg-slate-50 border border-slate-200 space-y-3.5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <div className={`h-4 w-4 rounded-full ${med.pillColor} border border-slate-300 shrink-0 shadow-xs`} />
                <h4 className="text-base font-bold text-slate-900 leading-tight">
                  {med.name}
                </h4>
              </div>
              <p className="text-xs text-slate-500">
                {med.purpose}
              </p>
            </div>

            {/* Sun / Noon / Moon Timing Badges */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-center">
              {/* Morning */}
              <div
                className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                  med.morning
                    ? 'bg-amber-50 border-amber-200 text-amber-900 font-bold shadow-xs'
                    : 'bg-white border-slate-100 text-slate-300 opacity-50'
                }`}
              >
                <Sun size={18} className={med.morning ? 'text-amber-600' : 'text-slate-300'} />
                <span className="text-[11px]">{t.wallet.morning}</span>
                <span className="text-xs font-mono font-bold">{med.morning ? '1' : '—'}</span>
              </div>

              {/* Afternoon */}
              <div
                className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                  med.afternoon
                    ? 'bg-orange-50 border-orange-200 text-orange-900 font-bold shadow-xs'
                    : 'bg-white border-slate-100 text-slate-300 opacity-50'
                }`}
              >
                <Sunset size={18} className={med.afternoon ? 'text-orange-600' : 'text-slate-300'} />
                <span className="text-[11px]">{t.wallet.noon}</span>
                <span className="text-xs font-mono font-bold">{med.afternoon ? '1' : '—'}</span>
              </div>

              {/* Night */}
              <div
                className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                  med.night
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-900 font-bold shadow-xs'
                    : 'bg-white border-slate-100 text-slate-300 opacity-50'
                }`}
              >
                <Moon size={18} className={med.night ? 'text-indigo-600' : 'text-slate-300'} />
                <span className="text-[11px]">{t.wallet.night}</span>
                <span className="text-xs font-mono font-bold">{med.night ? '1' : '—'}</span>
              </div>
            </div>

            <p className="text-xs text-teal-800 font-bold bg-white px-3 py-1.5 rounded-xl border border-teal-200 text-center shadow-xs">
              {med.withFood}
            </p>
          </div>
        ))}
      </div>

      {/* Offline QR Code for Pharmacy */}
      <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-2xl bg-slate-900 text-white shadow-xs shrink-0">
            <QrCode size={32} />
          </div>
          <div>
            <p className="text-base font-bold text-slate-900">{t.wallet.qrTitle}</p>
            <p className="text-xs sm:text-sm text-slate-500">{t.wallet.qrDesc}</p>
          </div>
        </div>
        <span className="text-sm font-mono font-black text-teal-800 bg-teal-50 px-4 py-1.5 rounded-xl border border-teal-200 w-fit">
          ENC-1042
        </span>
      </div>

      {/* Footer */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => alert('Prescription saved')}
          className="w-full py-4 sm:py-5 px-6 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-heading font-bold text-base sm:text-lg shadow-lg shadow-teal-700/20 flex items-center justify-center gap-2.5 transition-all"
        >
          <Download size={22} />
          <span>{t.wallet.downloadBtn}</span>
        </button>
      </div>
    </div>
  );
};

export default PatientWallet;
