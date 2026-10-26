import React from 'react';
import { Language, PatientStep } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { Check, ShieldAlert } from 'lucide-react';

interface CivicStepperProps {
  currentStep: PatientStep;
  language: Language;
}

interface CivicStage {
  id: number;
  labelKey: 'language' | 'consentIdentity' | 'safetyCheck' | 'symptomsPain' | 'voiceStory' | 'queueToken';
  steps: PatientStep[];
}

const STAGES: CivicStage[] = [
  { id: 1, labelKey: 'language', steps: ['WELCOME'] },
  { id: 2, labelKey: 'consentIdentity', steps: ['CONSENT', 'PROXY', 'REGISTRATION', 'ELDERLY', 'CHILD'] },
  { id: 3, labelKey: 'safetyCheck', steps: ['SAFETY', 'EMERGENCY'] },
  { id: 4, labelKey: 'symptomsPain', steps: ['COMPLAINT', 'BODY_MAP', 'PAIN_SCALE'] },
  { id: 5, labelKey: 'voiceStory', steps: ['VOICE', 'DOCUMENT', 'READ_BACK'] },
  { id: 6, labelKey: 'queueToken', steps: ['QUEUE', 'WALLET'] },
];

export const CivicStepper: React.FC<CivicStepperProps> = ({ currentStep, language }) => {
  const t = TRANSLATIONS[language].stepper;

  // Determine active stage number (1-6)
  const activeStageIndex = STAGES.findIndex((stage) => stage.steps.includes(currentStep));
  const activeStageNumber = activeStageIndex !== -1 ? activeStageIndex + 1 : 1;
  const isEmergency = currentStep === 'EMERGENCY';

  return (
    <div className="w-full bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-xs px-4 sm:px-6 py-3.5 mb-4 sm:mb-6 transition-all select-none">
      
      {/* Mobile Stepper View: Progress Bar + Active Stage Name */}
      <div className="flex md:hidden flex-col gap-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
          <span className="flex items-center gap-1.5 text-teal-800">
            {isEmergency ? (
              <span className="flex items-center gap-1 text-red-600 font-black">
                <ShieldAlert size={15} />
                ଜରୁରୀକାଳୀନ ବିଭାଗ (Emergency Red Flag)
              </span>
            ) : (
              <span>
                {t.stepCount} {activeStageNumber} / 6: <strong className="text-slate-900">{t[STAGES[activeStageNumber - 1]?.labelKey]}</strong>
              </span>
            )}
          </span>
          <span className="font-mono text-slate-500 font-semibold">
            {Math.round((activeStageNumber / 6) * 100)}%
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
          <div
            className={`h-full transition-all duration-300 rounded-full ${
              isEmergency ? 'bg-red-500' : 'bg-gradient-to-r from-teal-600 to-emerald-500'
            }`}
            style={{ width: `${(activeStageNumber / 6) * 100}%` }}
          />
        </div>
      </div>

      {/* Desktop / Tablet Stepper View: 6 Connected Badges */}
      <div className="hidden md:flex items-center justify-between relative">
        {/* Background Connecting Line */}
        <div className="absolute top-1/2 left-6 right-6 -translate-y-1/2 h-0.5 bg-slate-200 -z-0" />
        
        {/* Active Progress Line */}
        <div
          className={`absolute top-1/2 left-6 -translate-y-1/2 h-0.5 -z-0 transition-all duration-300 ${
            isEmergency ? 'bg-red-500' : 'bg-teal-600'
          }`}
          style={{ width: `${((activeStageNumber - 1) / (STAGES.length - 1)) * 100}%` }}
        />

        {STAGES.map((stage) => {
          const isCompleted = activeStageNumber > stage.id;
          const isCurrent = activeStageNumber === stage.id;
          const label = t[stage.labelKey];

          return (
            <div
              key={stage.id}
              className="relative z-10 flex flex-col items-center group"
            >
              <div
                className={`h-9 w-9 rounded-full flex items-center justify-center font-heading font-black text-xs transition-all duration-200 ${
                  isEmergency && isCurrent
                    ? 'bg-red-600 text-white ring-4 ring-red-100 shadow-md scale-110'
                    : isCompleted
                    ? 'bg-teal-600 text-white shadow-xs'
                    : isCurrent
                    ? 'bg-teal-700 text-white ring-4 ring-teal-100 shadow-md scale-110'
                    : 'bg-white border-2 border-slate-300 text-slate-400'
                }`}
              >
                {isCompleted ? (
                  <Check size={16} strokeWidth={3} />
                ) : (
                  <span>{stage.id}</span>
                )}
              </div>
              <span
                className={`mt-1.5 text-xs font-bold tracking-tight transition-colors whitespace-nowrap ${
                  isCurrent
                    ? isEmergency ? 'text-red-700 font-black' : 'text-teal-900 font-extrabold'
                    : isCompleted
                    ? 'text-slate-700 font-medium'
                    : 'text-slate-400 font-normal'
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>

    </div>
  );
};

export default CivicStepper;
