import React, { useState } from 'react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { Baby, Scale, ArrowLeft, ShieldAlert, ArrowRight } from 'lucide-react';

interface ChildIntakeProps {
  language: Language;
  onComplete: (data: { childAgeMonths: number; weightKg: number; hasDangerSigns: boolean }) => void;
  onBack: () => void;
}

/**
 * Pediatric / Child Mode Intake (Screen 16)
 * 
 * WHO IMCI Guidelines:
 * Captures:
 * 1. Child age (months/years).
 * 2. Weight in kilograms.
 * 3. WHO General Danger Signs check.
 */
export const ChildIntake: React.FC<ChildIntakeProps> = ({
  language,
  onComplete,
  onBack,
}) => {
  const t = TRANSLATIONS[language];
  const [childAgeMonths, setChildAgeMonths] = useState<number>(36);
  const [weightKg, setWeightKg] = useState<number>(14);
  const [hasDangerSigns, setHasDangerSigns] = useState<boolean>(false);

  const dangerSigns = [
    t.child.danger1,
    t.child.danger2,
    t.child.danger3,
    t.child.danger4,
  ];

  const handleSubmit = () => {
    onComplete({
      childAgeMonths,
      weightKg,
      hasDangerSigns,
    });
  };

  return (
    <div className="flex flex-col justify-between select-none max-w-4xl mx-auto p-4 sm:p-6 md:p-8 space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 transition-colors"
            aria-label="Back"
          >
            <ArrowLeft size={20} />
          </button>
          <span className="text-xs sm:text-sm font-semibold text-cyan-900 px-3.5 py-1.5 rounded-full bg-cyan-50 border border-cyan-200 flex items-center gap-2 shadow-xs">
            <Baby size={16} className="text-cyan-700" />
            {t.child.badge}
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-heading font-black text-slate-900 tracking-tight">
          {t.child.title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
          {t.child.subtitle}
        </p>
      </div>

      {/* Main Parameters: 2-column grid on desktop */}
      <div className="space-y-4 py-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Child Age */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-bold text-slate-800">
                {t.child.ageLabel}
              </span>
              <span className="text-sm font-bold text-teal-800 bg-teal-50 px-3 py-1 rounded-full border border-teal-200 font-mono">
                {Math.floor(childAgeMonths / 12)} {t.common.years} ({childAgeMonths} {t.child.months})
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={144}
              value={childAgeMonths}
              onChange={(e) => setChildAgeMonths(parseInt(e.target.value, 10))}
              className="w-full accent-teal-600 bg-slate-200 h-2.5 rounded-lg cursor-pointer mt-2"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-2 font-medium">
              <span>1 {t.child.months}</span>
              <span>1 {t.common.years}</span>
              <span>5 {t.common.years}</span>
              <span>12 {t.common.years}</span>
            </div>
          </div>

          {/* Child Weight */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Scale size={18} className="text-teal-700" />
                {t.child.weightLabel}
              </span>
              <span className="text-sm font-bold text-teal-800 bg-teal-50 px-3 py-1 rounded-full border border-teal-200 font-mono">
                {weightKg} kg
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={50}
              value={weightKg}
              onChange={(e) => setWeightKg(parseInt(e.target.value, 10))}
              className="w-full accent-teal-600 bg-slate-200 h-2.5 rounded-lg cursor-pointer mt-2"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-2 font-medium">
              <span>2 kg</span>
              <span>15 kg</span>
              <span>30 kg</span>
              <span>50 kg</span>
            </div>
          </div>
        </div>

        {/* Child Weight */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Scale size={18} className="text-teal-700" />
              {t.child.weightLabel}
            </span>
            <span className="text-sm font-bold text-teal-800 bg-teal-50 px-3 py-1 rounded-full border border-teal-200 font-mono">
              {weightKg} kg
            </span>
          </div>
          <input
            type="range"
            min={2}
            max={50}
            value={weightKg}
            onChange={(e) => setWeightKg(parseInt(e.target.value, 10))}
            className="w-full accent-teal-600 bg-slate-200 h-2.5 rounded-lg cursor-pointer mt-2"
          />
        </div>

        {/* WHO Danger Signs Checklist */}
        <div className="p-4 sm:p-5 rounded-2xl bg-red-50/80 border border-red-300 space-y-2.5 shadow-xs">
          <div className="flex items-center gap-2 text-red-950 text-sm font-bold">
            <ShieldAlert size={18} className="text-red-600 shrink-0" />
            <span>{t.child.dangerTitle}</span>
          </div>
          <ul className="text-xs sm:text-sm text-red-900 space-y-1.5 list-disc list-inside font-medium pl-1">
            {dangerSigns.map((sign, i) => (
              <li key={i}>{sign}</li>
            ))}
          </ul>
          <label className="flex items-center gap-3 pt-3 border-t border-red-200 cursor-pointer">
            <input
              type="checkbox"
              checked={hasDangerSigns}
              onChange={(e) => setHasDangerSigns(e.target.checked)}
              className="accent-red-600 h-5 w-5 rounded cursor-pointer"
            />
            <span className="text-xs sm:text-sm font-bold text-red-950">
              {t.child.dangerCheck}
            </span>
          </label>
        </div>
      </div>

      {/* Footer */}
      <div className="pt-2 pb-2">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full py-4 px-6 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-teal-700/20 transition-all flex items-center justify-center gap-2"
        >
          <span>{t.child.continueBtn}</span>
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default ChildIntake;
