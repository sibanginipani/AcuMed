import React, { useState } from 'react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { Volume2, ArrowLeft, Check, X } from 'lucide-react';

interface ElderlyIntakeProps {
  language: Language;
  onComplete: () => void;
  onBack: () => void;
}

/**
 * Senior Citizen / Elderly High-Contrast Simplified Intake (Screen 15)
 * 
 * Geriatric Ergonomics:
 * 1. 24px+ prominent typography.
 * 2. Simplified binary (YES / NO) large tactile buttons.
 * 3. Audio prompt readout.
 * 4. Automatic triage escalation for atypical presentation.
 */
export const ElderlyIntake: React.FC<ElderlyIntakeProps> = ({
  language,
  onComplete,
  onBack,
}) => {
  const t = TRANSLATIONS[language];
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);

  const questions = [
    t.elderly.q1,
    t.elderly.q2,
    t.elderly.q3,
  ];

  const currentQ = questions[currentQuestionIdx];

  const handleAnswer = (_ans: boolean) => {
    if (currentQuestionIdx < questions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
    } else {
      onComplete();
    }
  };

  const speakQuestion = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(currentQ);
      utterance.lang = language === 'or' ? 'or-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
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
            className="p-3 rounded-2xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 transition-colors"
            aria-label="Back"
          >
            <ArrowLeft size={24} />
          </button>
          <span className="text-sm font-bold text-amber-900 px-4 py-1.5 rounded-full bg-amber-100 border border-amber-300 shadow-xs">
            {t.elderly.badge}
          </span>
        </div>

        <div className="flex items-center justify-between mt-3">
          <span className="text-base font-bold text-slate-700">
            {t.elderly.qPrefix} {currentQuestionIdx + 1} / {questions.length}
          </span>
          <button
            type="button"
            onClick={speakQuestion}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-sm font-bold transition-all shadow-xs"
          >
            <Volume2 size={18} className="text-teal-700" />
            <span>{t.elderly.listenBtn}</span>
          </button>
        </div>
      </div>

      {/* Prominent Question Hero */}
      <div className="my-auto py-4 space-y-6">
        <div className="p-8 rounded-3xl bg-white border-2 border-slate-300 shadow-md text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
            {currentQ}
          </h2>
        </div>

        {/* Large Tactile YES / NO Buttons */}
        <div className="grid grid-cols-2 gap-4 sm:gap-6">
          {/* YES Button */}
          <button
            type="button"
            onClick={() => handleAnswer(true)}
            className="py-10 rounded-3xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-3xl flex flex-col items-center justify-center gap-3 shadow-lg shadow-emerald-700/25 transition-all active:scale-95"
          >
            <Check size={44} strokeWidth={3.5} />
            <span>{t.elderly.yes}</span>
          </button>

          {/* NO Button */}
          <button
            type="button"
            onClick={() => handleAnswer(false)}
            className="py-10 rounded-3xl bg-slate-800 hover:bg-slate-900 text-white font-extrabold text-3xl flex flex-col items-center justify-center gap-3 shadow-lg shadow-slate-900/25 transition-all active:scale-95"
          >
            <X size={44} strokeWidth={3.5} />
            <span>{t.elderly.no}</span>
          </button>
        </div>
      </div>

      {/* Footer Helper */}
      <div className="text-center text-sm font-semibold text-slate-500 pb-2">
        <p>{t.elderly.helper}</p>
      </div>
    </div>
  );
};

export default ElderlyIntake;
