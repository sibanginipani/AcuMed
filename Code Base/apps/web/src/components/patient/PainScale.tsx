import React, { useState } from 'react';
import { Language, TRANSLATIONS } from '../../data/translations';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface PainScaleProps {
  language: Language;
  initialScore?: number;
  onSelectScore: (score: number) => void;
  onBack: () => void;
}

const EMOJIS: Record<number, string> = {
  0: '😊',
  2: '🙂',
  4: '😐',
  6: '🙁',
  8: '😣',
  10: '😭',
};

const THEMES: Record<number, { border: string; bg: string; text: string; badge: string }> = {
  0: { border: 'border-emerald-300', bg: 'bg-emerald-50', text: 'text-emerald-950', badge: 'bg-emerald-600' },
  2: { border: 'border-teal-300', bg: 'bg-teal-50', text: 'text-teal-950', badge: 'bg-teal-600' },
  4: { border: 'border-yellow-300', bg: 'bg-yellow-50', text: 'text-yellow-950', badge: 'bg-yellow-600' },
  6: { border: 'border-orange-300', bg: 'bg-orange-50', text: 'text-orange-950', badge: 'bg-orange-600' },
  8: { border: 'border-red-300', bg: 'bg-red-50', text: 'text-red-950', badge: 'bg-red-600' },
  10: { border: 'border-rose-400', bg: 'bg-rose-50', text: 'text-rose-950', badge: 'bg-rose-700' },
};

/**
 * Wong-Baker 6-Face Pain Scale (Screen 8) - Responsive Civic Layout
 */
export const PainScale: React.FC<PainScaleProps> = ({
  language,
  initialScore = 8,
  onSelectScore,
  onBack,
}) => {
  const t = TRANSLATIONS[language];
  const [selectedScore, setSelectedScore] = useState<number>(initialScore);

  const currentFace = t.painScale.faces.find((f) => f.score === selectedScore) || t.painScale.faces[4];
  const theme = THEMES[selectedScore] || THEMES[8];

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
            {t.common.step} 8 {t.common.of} 12
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-heading font-black text-slate-900 tracking-tight">
          {t.painScale.title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
          {t.painScale.subtitle}
        </p>
      </div>

      {/* Selected Face Hero Card */}
      <div className={`p-6 sm:p-8 rounded-3xl border-2 text-center transition-all duration-300 ${theme.border} ${theme.bg} shadow-sm max-w-xl mx-auto w-full`}>
        <div className="text-6xl sm:text-7xl mb-3 transform hover:scale-105 transition-transform">
          {EMOJIS[currentFace.score]}
        </div>
        <div className="inline-block px-4 py-1 rounded-full text-white font-extrabold text-sm mb-2 shadow-xs font-mono tracking-wide" style={{ backgroundColor: theme.badge.replace('bg-', '') }}>
          {t.painScale.scorePrefix} {currentFace.score} / 10
        </div>
        <h3 className={`text-2xl sm:text-3xl font-extrabold ${theme.text}`}>
          {currentFace.label}
        </h3>
        <p className="text-sm sm:text-base font-medium text-slate-600 mt-1">
          {currentFace.desc}
        </p>
      </div>

      {/* 6-Face Touch Grid (6 Columns on Desktop) */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3 py-1">
        {t.painScale.faces.map((f) => {
          const isSelected = selectedScore === f.score;
          const fTheme = THEMES[f.score] || THEMES[0];
          return (
            <button
              key={f.score}
              type="button"
              onClick={() => setSelectedScore(f.score)}
              className={`p-4 rounded-2xl border-2 transition-all active:scale-95 flex flex-col items-center justify-center gap-2 min-h-[110px] ${
                isSelected
                  ? `${fTheme.border} ${fTheme.bg} shadow-md ring-2 ring-teal-600/20`
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/80 shadow-xs'
              }`}
            >
              <span className="text-3xl sm:text-4xl">{EMOJIS[f.score]}</span>
              <span className={`font-mono font-bold text-sm ${isSelected ? 'text-slate-900' : 'text-slate-600'}`}>
                {f.score}
              </span>
              <span className={`text-xs font-bold text-center line-clamp-1 ${isSelected ? 'text-slate-900' : 'text-slate-500'}`}>
                {f.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => onSelectScore(selectedScore)}
          className="w-full py-4 sm:py-5 px-6 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-heading font-bold text-base sm:text-lg shadow-lg shadow-teal-700/20 transition-all flex items-center justify-center gap-2.5"
        >
          <span>{t.painScale.continueBtn}</span>
          <ArrowRight size={22} />
        </button>
      </div>
    </div>
  );
};

export default PainScale;
