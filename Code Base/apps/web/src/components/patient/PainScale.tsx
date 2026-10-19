import React, { useState } from 'react';
import { Language } from '../../types';
import { ArrowLeft, Volume2, Check } from 'lucide-react';

interface PainScaleProps {
  language: Language;
  initialScore?: number;
  onSelectScore: (score: number) => void;
  onBack: () => void;
}

/**
 * Wong-Baker 6-Face Pain Scale (Screen 8)
 * 
 * Clinical & Cognitive Context:
 * Validated internationally by WHO and pediatric/geriatric societies, the 6-face scale
 * allows patients of any literacy level or age to map internal physical agony onto
 * culturally universal facial expressions.
 * 
 * Severe pain (>= 7/10) dynamically increments Manchester Triage System priority score.
 */
export const PainScale: React.FC<PainScaleProps> = ({
  language,
  initialScore = 8,
  onSelectScore,
  onBack,
}) => {
  const [selectedScore, setSelectedScore] = useState<number>(initialScore);

  const faces = [
    {
      score: 0,
      emoji: '😊',
      labelOdia: 'ଜମା କଷ୍ଟ ନାହିଁ',
      labelEnglish: 'No Hurt',
      color: 'border-emerald-500/40 text-emerald-400 bg-emerald-950/20',
      activeBg: 'bg-emerald-500 text-neutral-950',
    },
    {
      score: 2,
      emoji: '🙂',
      labelOdia: 'ଅଳ୍ପ କଷ୍ଟ ହେଉଛି',
      labelEnglish: 'Hurts Little Bit',
      color: 'border-teal-500/40 text-teal-400 bg-teal-950/20',
      activeBg: 'bg-teal-500 text-neutral-950',
    },
    {
      score: 4,
      emoji: '😐',
      labelOdia: 'ଟିକେ ଅଧିକ କଷ୍ଟ',
      labelEnglish: 'Hurts Little More',
      color: 'border-yellow-500/40 text-yellow-400 bg-yellow-950/20',
      activeBg: 'bg-yellow-500 text-neutral-950',
    },
    {
      score: 6,
      emoji: '🙁',
      labelOdia: 'ବେଶି ଯନ୍ତ୍ରଣା',
      labelEnglish: 'Hurts Even More',
      color: 'border-orange-500/40 text-orange-400 bg-orange-950/20',
      activeBg: 'bg-orange-500 text-neutral-950',
    },
    {
      score: 8,
      emoji: '😣',
      labelOdia: 'ପ୍ରବଳ ଯନ୍ତ୍ରଣା',
      labelEnglish: 'Hurts Whole Lot',
      color: 'border-red-500/60 text-red-400 bg-red-950/30',
      activeBg: 'bg-red-500 text-neutral-950',
    },
    {
      score: 10,
      emoji: '😭',
      labelOdia: 'ଅସହ୍ୟ କଷ୍ଟ',
      labelEnglish: 'Hurts Worst Possible',
      color: 'border-rose-600 text-rose-400 bg-rose-950/40',
      activeBg: 'bg-rose-600 text-white',
    },
  ];

  const currentFace = faces.find((f) => f.score === selectedScore) || faces[4];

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
          <span className="text-xs font-mono text-neutral-500">Step 8 of 10</span>
        </div>

        <h2 className="text-xl font-heading font-bold text-white tracking-tight">
          ଯନ୍ତ୍ରଣାର ମାତ୍ରା କେତେ? (Pain Scale)
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          Wong-Baker 6-Face Scale • Touch the face that matches your feeling
        </p>
      </div>

      {/* Selected Face Hero Card */}
      <div className="my-auto py-4">
        <div className={`p-6 rounded-3xl border-2 text-center transition-all duration-300 ${currentFace.color} shadow-[0_0_30px_rgba(239,68,68,0.2)]`}>
          <div className="text-6xl mb-3 animate-bounce">
            {currentFace.emoji}
          </div>
          <div className="text-3xl font-heading font-extrabold text-white">
            Score: {currentFace.score} / 10
          </div>
          <p className="text-lg font-bold text-neutral-200 mt-1">
            {currentFace.labelOdia}
          </p>
          <p className="text-xs text-neutral-400 font-medium">
            {currentFace.labelEnglish}
          </p>
        </div>

        {/* 6-Face Touch Grid */}
        <div className="grid grid-cols-3 gap-2.5 mt-5">
          {faces.map((f) => {
            const isSelected = selectedScore === f.score;
            return (
              <button
                key={f.score}
                type="button"
                onClick={() => setSelectedScore(f.score)}
                className={`p-3 rounded-2xl border-2 transition-all active:scale-95 flex flex-col items-center justify-center gap-1 ${
                  isSelected
                    ? `${f.color} border-current shadow-[0_0_15px_rgba(20,184,166,0.3)]`
                    : 'bg-neutral-900/60 border-neutral-800 opacity-60 hover:opacity-100 hover:border-neutral-700'
                }`}
              >
                <span className="text-2xl">{f.emoji}</span>
                <span className="font-heading font-bold text-sm text-white">
                  {f.score}
                </span>
                <span className="text-[10px] text-neutral-400 line-clamp-1">
                  {f.labelEnglish}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="pt-2 pb-2">
        <button
          type="button"
          onClick={() => onSelectScore(selectedScore)}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-neutral-950 font-heading font-bold text-base shadow-[0_8px_25px_rgba(20,184,166,0.35)] transition-all duration-200 active:scale-[0.98]"
        >
          ନିଜ ଭାଷାରେ କୁହନ୍ତୁ / Describe in Voice &rarr;
        </button>
      </div>
    </div>
  );
};

export default PainScale;
