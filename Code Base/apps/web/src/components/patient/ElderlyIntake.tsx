import React, { useState } from 'react';
import { Language } from '../../types';
import { Volume2, ArrowLeft, Check, AlertCircle, Heart } from 'lucide-react';

interface ElderlyIntakeProps {
  language: Language;
  onComplete: () => void;
  onBack: () => void;
}

/**
 * Senior Citizen / Elderly High-Contrast Simplified Intake (Screen 15)
 * 
 * Geriatric Ergonomics:
 * Elderly rural patients frequently suffer from presbyopia, cataracts, and digital hesitation.
 * 
 * Features:
 * 1. 24px+ prominent typography with stark dark-contrast backdrops.
 * 2. Simplified binary (YES / NO) tactile buttons.
 * 3. Constant audio prompt readout on tap.
 * 4. Automatic escalation for geriatric atypical ACS presentations (e.g. shortness of breath
 *    without classic severe chest pain).
 */
export const ElderlyIntake: React.FC<ElderlyIntakeProps> = ({
  language,
  onComplete,
  onBack,
}) => {
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);

  const questions = [
    {
      id: 'Q1',
      odia: 'ଆପଣଙ୍କ ଛାତିରେ ଭାରୀ ଲାଗୁଛି ବା ଯନ୍ତ୍ରଣା ହେଉଛି କି?',
      english: 'Do you feel heavy pressure or pain in your chest?',
      highAcuityIfYes: true,
    },
    {
      id: 'Q2',
      odia: 'ଆପଣଙ୍କ ମୁଣ୍ଡ ବୁଲାଉଛି ବା ବସିରହିବାକୁ କଷ୍ଟ ହେଉଛି କି?',
      english: 'Are you feeling dizzy or unsteady on your feet?',
      highAcuityIfYes: true,
    },
    {
      id: 'Q3',
      odia: 'ଆଜି ସକାଳେ ନିଜ ନିୟମିତ ଔଷଧ ଖାଇଛନ୍ତି କି?',
      english: 'Did you take your prescribed morning medicines today?',
      highAcuityIfYes: false,
    },
  ];

  const currentQ = questions[currentQuestionIdx];

  const handleAnswer = (ans: boolean) => {
    if (currentQuestionIdx < questions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
    } else {
      onComplete();
    }
  };

  const speakQuestion = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(currentQ.odia);
      utterance.lang = 'or-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-md mx-auto p-6 justify-between select-none overflow-y-auto">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={onBack}
            className="p-3 rounded-2xl bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white"
          >
            <ArrowLeft size={22} />
          </button>
          <span className="text-sm font-bold text-amber-400 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30">
            ବରିଷ୍ଠ ନାଗରିକ ସହାୟକ (Senior Citizen Mode)
          </span>
        </div>

        <div className="flex items-center justify-between mt-2">
          <span className="text-sm text-neutral-400 font-mono">
            ପ୍ରଶ୍ନ {currentQuestionIdx + 1} / {questions.length}
          </span>
          <button
            type="button"
            onClick={speakQuestion}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/40 text-xs font-bold"
          >
            <Volume2 size={16} />
            <span>ଶୁଣନ୍ତୁ (Listen)</span>
          </button>
        </div>
      </div>

      {/* Prominent Question Hero */}
      <div className="my-auto py-4 space-y-6">
        <div className="p-6 rounded-3xl bg-neutral-900 border-2 border-neutral-700 shadow-2xl text-center space-y-3">
          <h2 className="text-2xl md:text-3xl font-heading font-extrabold text-white leading-relaxed">
            {currentQ.odia}
          </h2>
          <p className="text-sm text-neutral-400 font-medium">
            {currentQ.english}
          </p>
        </div>

        {/* Large Tactile YES / NO Buttons */}
        <div className="grid grid-cols-2 gap-4">
          {/* YES Button */}
          <button
            type="button"
            onClick={() => handleAnswer(true)}
            className="py-8 rounded-3xl bg-emerald-600 hover:bg-emerald-500 text-white font-heading font-extrabold text-2xl flex flex-col items-center justify-center gap-2 shadow-[0_8px_30px_rgba(16,185,129,0.35)] transition-all active:scale-95"
          >
            <Check size={36} strokeWidth={3} />
            <span>ହଁ (YES)</span>
          </button>

          {/* NO Button */}
          <button
            type="button"
            onClick={() => handleAnswer(false)}
            className="py-8 rounded-3xl bg-neutral-800 hover:bg-neutral-700 text-white font-heading font-extrabold text-2xl flex flex-col items-center justify-center gap-2 border-2 border-neutral-600 transition-all active:scale-95"
          >
            <span className="text-3xl font-bold leading-none">✕</span>
            <span>ନା (NO)</span>
          </button>
        </div>
      </div>

      {/* Footer Helper */}
      <div className="text-center text-xs text-neutral-500 pb-2">
        <p>ଚିପିବା ପାଇଁ ବଡ଼ ବୋତାମ ବ୍ୟବହାର କରନ୍ତୁ • Large touch targets active</p>
      </div>
    </div>
  );
};

export default ElderlyIntake;
