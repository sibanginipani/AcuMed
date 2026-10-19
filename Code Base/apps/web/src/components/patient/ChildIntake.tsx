import React, { useState } from 'react';
import { Language } from '../../types';
import { Baby, Scale, AlertTriangle, ArrowLeft, CheckCircle2, ShieldAlert } from 'lucide-react';

interface ChildIntakeProps {
  language: Language;
  onComplete: (data: { childAgeMonths: number; weightKg: number; hasDangerSigns: boolean }) => void;
  onBack: () => void;
}

/**
 * Pediatric / Child Mode Intake (Screen 16)
 * 
 * WHO IMCI Guidelines (Integrated Management of Childhood Illness):
 * Pediatric triage cannot use adult vital thresholds. A 3-year-old with heart rate 110 bpm is
 * normal, but respiration rate > 40 indicates severe pneumonia.
 * 
 * This screen captures:
 * 1. Child age (in months / years).
 * 2. Weight in kilograms (required for mg/kg pediatric dosing safety).
 * 3. Immediate check for WHO General Danger Signs (cannot drink, vomiting everything,
 *    convulsions, lethargic/unconscious).
 */
export const ChildIntake: React.FC<ChildIntakeProps> = ({
  language,
  onComplete,
  onBack,
}) => {
  const [childAgeMonths, setChildAgeMonths] = useState<number>(36); // 3 years
  const [weightKg, setWeightKg] = useState<number>(14);
  const [hasDangerSigns, setHasDangerSigns] = useState<boolean>(false);

  const dangerSigns = [
    'Unable to breastfeed or drink liquids (କ୍ଷୀର ଖାଇପାରୁନି)',
    'Vomits everything swallowed (ସବୁ ବାନ୍ତି କରିଦେଉଛି)',
    'Abnormal drowsiness or unconscious (ନିସ୍ତେଜ / ଅଚେତ)',
    'Chest sucking in while breathing (ଛାତି ଖାଲ ପଶିଯାଉଛି)',
  ];

  const handleSubmit = () => {
    onComplete({
      childAgeMonths,
      weightKg,
      hasDangerSigns,
    });
  };

  return (
    <div className="flex flex-col h-full max-w-md mx-auto p-6 justify-between select-none overflow-y-auto">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white"
          >
            <ArrowLeft size={18} />
          </button>
          <span className="text-xs font-mono text-cyan-400 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center gap-1.5">
            <Baby size={14} /> WHO IMCI Pediatric
          </span>
        </div>

        <h2 className="text-xl font-heading font-bold text-white tracking-tight">
          ଶିଶୁ ସ୍ୱାସ୍ଥ୍ୟ ଯାଞ୍ଚ (Child Triage Intake)
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          Provide child weight and age for accurate pediatric dosing
        </p>
      </div>

      {/* Main Parameters */}
      <div className="my-auto py-3 space-y-4">
        {/* Child Age */}
        <div className="p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-semibold text-neutral-300">
              ଶିଶୁର ବୟସ (Child Age)
            </span>
            <span className="text-sm font-bold text-teal-400 font-mono">
              {Math.floor(childAgeMonths / 12)} Yrs ({childAgeMonths} Months)
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={144}
            value={childAgeMonths}
            onChange={(e) => setChildAgeMonths(parseInt(e.target.value, 10))}
            className="w-full accent-teal-400 bg-neutral-800 h-2 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-neutral-500 mt-1 font-mono">
            <span>1 Mo (Infant)</span>
            <span>1 Yr</span>
            <span>5 Yrs</span>
            <span>12 Yrs</span>
          </div>
        </div>

        {/* Child Weight */}
        <div className="p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-semibold text-neutral-300 flex items-center gap-1.5">
              <Scale size={14} className="text-teal-400" /> ଶିଶୁର ଓଜନ (Weight in KG)
            </span>
            <span className="text-sm font-bold text-teal-400 font-mono">
              {weightKg} kg
            </span>
          </div>
          <input
            type="range"
            min={2}
            max={50}
            value={weightKg}
            onChange={(e) => setWeightKg(parseInt(e.target.value, 10))}
            className="w-full accent-teal-400 bg-neutral-800 h-2 rounded-lg cursor-pointer"
          />
        </div>

        {/* WHO Danger Signs Checklist */}
        <div className="p-4 rounded-2xl bg-red-950/20 border border-red-500/30 space-y-2">
          <div className="flex items-center gap-2 text-red-400 text-xs font-bold">
            <ShieldAlert size={15} />
            <span>WHO General Danger Signs (କୌଣସି ବିପଦ ଚିହ୍ନ ଅଛି କି?)</span>
          </div>
          <ul className="text-[11px] text-neutral-300 space-y-1 list-disc list-inside">
            {dangerSigns.map((sign, i) => (
              <li key={i}>{sign}</li>
            ))}
          </ul>
          <label className="flex items-center gap-2 pt-2 border-t border-red-500/20 cursor-pointer">
            <input
              type="checkbox"
              checked={hasDangerSigns}
              onChange={(e) => setHasDangerSigns(e.target.checked)}
              className="accent-red-500 h-4 w-4 rounded"
            />
            <span className="text-xs font-bold text-red-300">
              Yes, child has 1 or more of these danger signs
            </span>
          </label>
        </div>
      </div>

      {/* Footer */}
      <div className="pt-2 pb-2">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-neutral-950 font-heading font-bold text-base shadow-[0_8px_25px_rgba(20,184,166,0.35)] transition-all active:scale-[0.98]"
        >
          ପରବର୍ତ୍ତୀ ସୋପାନ / Proceed to Child Triage &rarr;
        </button>
      </div>
    </div>
  );
};

export default ChildIntake;
