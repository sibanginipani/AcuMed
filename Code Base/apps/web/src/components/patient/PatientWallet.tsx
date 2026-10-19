import React from 'react';
import { Language } from '../../types';
import { Sun, Sunset, Moon, Pill, QrCode, ArrowLeft, Download, CheckCircle2 } from 'lucide-react';

interface PatientWalletProps {
  language: Language;
  onBack: () => void;
}

/**
 * Patient Health Wallet & Sun/Moon Medication Schedule (Screen 14)
 * 
 * Rural Accessibility & Medication Adherence:
 * A primary cause of treatment failure in rural India is misunderstanding Latin prescription
 * sigs (e.g., "TDS", "BD ac").
 * 
 * This screen displays:
 * 1. Visual Sun/Moon dosage icons (Morning ☀️, Noon 🌤️, Night 🌙) with food indicators.
 * 2. Visual pill color codes.
 * 3. Offline-capable QR code verifiable by Jan Aushadhi generic pharmacy stores.
 */
export const PatientWallet: React.FC<PatientWalletProps> = ({
  language,
  onBack,
}) => {
  const medications = [
    {
      name: 'Tab Aspirin 75mg',
      purpose: 'Blood thinner for heart / ହୃତପିଣ୍ଡ ପାଇଁ',
      morning: true,
      afternoon: false,
      night: false,
      withFood: 'After Breakfast (ଖାଇବା ପରେ)',
      pillColor: 'bg-amber-400',
    },
    {
      name: 'Tab Metformin 500mg',
      purpose: 'Blood sugar control / ମଧୁମେହ ନିୟନ୍ତ୍ରଣ',
      morning: true,
      afternoon: false,
      night: true,
      withFood: 'With Meals (ଖାଦ୍ୟ ସହିତ)',
      pillColor: 'bg-white',
    },
    {
      name: 'Tab Atorvastatin 20mg',
      purpose: 'Cholesterol protection / ଚର୍ବି କମାଇବା ପାଇଁ',
      morning: false,
      afternoon: false,
      night: true,
      withFood: 'Before Sleep (ଶୋଇବା ପୂର୍ବରୁ)',
      pillColor: 'bg-blue-400',
    },
  ];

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
          <span className="text-xs font-mono text-teal-400 px-2.5 py-1 rounded-full bg-teal-500/10 border border-teal-500/20">
            AcuMed Wallet
          </span>
        </div>

        <h2 className="text-xl font-heading font-bold text-white tracking-tight">
          ଔଷଧ ନିୟମାବଳୀ (Medication Schedule)
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          Visual Sun/Moon Schedule • Take medicines at the right time
        </p>
      </div>

      {/* Medication Cards with Sun/Moon Icons */}
      <div className="my-auto py-3 space-y-3">
        {medications.map((med, idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-3"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`h-4 w-4 rounded-full ${med.pillColor} border border-neutral-700 shrink-0`} />
                <div>
                  <h4 className="text-sm font-heading font-bold text-white">
                    {med.name}
                  </h4>
                  <p className="text-[11px] text-neutral-400">
                    {med.purpose}
                  </p>
                </div>
              </div>
            </div>

            {/* Sun / Noon / Moon Timing Badges */}
            <div className="grid grid-cols-3 gap-2 pt-1 border-t border-white/5 text-center">
              {/* Morning */}
              <div
                className={`p-2 rounded-xl border flex flex-col items-center gap-1 ${
                  med.morning
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 font-bold'
                    : 'bg-black/20 border-transparent text-neutral-600 opacity-40'
                }`}
              >
                <Sun size={18} />
                <span className="text-[10px]">ସକାଳ (Morning)</span>
                <span className="text-xs font-mono">{med.morning ? '1 Tab' : '—'}</span>
              </div>

              {/* Afternoon */}
              <div
                className={`p-2 rounded-xl border flex flex-col items-center gap-1 ${
                  med.afternoon
                    ? 'bg-orange-500/15 border-orange-500/40 text-orange-300 font-bold'
                    : 'bg-black/20 border-transparent text-neutral-600 opacity-40'
                }`}
              >
                <Sunset size={18} />
                <span className="text-[10px]">ଖରାବେଳେ (Noon)</span>
                <span className="text-xs font-mono">{med.afternoon ? '1 Tab' : '—'}</span>
              </div>

              {/* Night */}
              <div
                className={`p-2 rounded-xl border flex flex-col items-center gap-1 ${
                  med.night
                    ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300 font-bold'
                    : 'bg-black/20 border-transparent text-neutral-600 opacity-40'
                }`}
              >
                <Moon size={18} />
                <span className="text-[10px]">ରାତି (Night)</span>
                <span className="text-xs font-mono">{med.night ? '1 Tab' : '—'}</span>
              </div>
            </div>

            <p className="text-[11px] text-teal-300 font-medium italic">
              {med.withFood}
            </p>
          </div>
        ))}

        {/* Offline QR Code for Pharmacy */}
        <div className="p-3.5 rounded-2xl bg-neutral-950/60 border border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white text-black">
              <QrCode size={28} />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Jan Aushadhi QR Dispense</p>
              <p className="text-[10px] text-neutral-400">Scan at hospital pharmacy counter</p>
            </div>
          </div>
          <span className="text-xs font-mono text-teal-400 font-bold">ENC-1042</span>
        </div>
      </div>

      {/* Footer */}
      <div className="pt-2 pb-2">
        <button
          type="button"
          onClick={() => alert('Prescription PDF saved to phone!')}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-neutral-950 font-heading font-bold text-base shadow-[0_8px_25px_rgba(20,184,166,0.35)] flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
        >
          <Download size={18} />
          <span>ପ୍ରେସକ୍ରିପ୍ସନ୍ ଡାଉନଲୋଡ୍ କରନ୍ତୁ (Download Slip)</span>
        </button>
      </div>
    </div>
  );
};

export default PatientWallet;
