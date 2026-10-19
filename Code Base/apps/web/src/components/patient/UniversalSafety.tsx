import React from 'react';
import { Language, TRANSLATIONS } from '../../data/translations';
import { 
  HeartCrack, 
  Wind, 
  BrainCircuit, 
  Droplet, 
  Biohazard, 
  Zap, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowLeft,
  Volume2
} from 'lucide-react';

interface UniversalSafetyProps {
  language: Language;
  onRedFlagTriggered: (ruleId: string, ruleName: string) => void;
  onClear: () => void;
  onBack: () => void;
}

/**
 * Universal Red-Flag Safety Screen (Screen 5) - Responsive Civic Redesign
 * 
 * If ANY red-flag card is selected, AcuMed instantly terminates regular intake questionnaire
 * and transfers the patient to the Emergency Handoff screen.
 */
export const UniversalSafety: React.FC<UniversalSafetyProps> = ({
  language,
  onRedFlagTriggered,
  onClear,
  onBack,
}) => {
  const t = TRANSLATIONS[language];

  const redFlags = [
    {
      id: 'RF_ACS_01',
      title: t.safety.rfChestPain,
      desc: t.safety.rfChestPainDesc,
      icon: HeartCrack,
      border: 'border-red-200 hover:border-red-500 hover:bg-red-50/70',
      badgeBg: 'bg-red-100 text-red-700',
    },
    {
      id: 'RF_RESP_01',
      title: t.safety.rfBreathing,
      desc: t.safety.rfBreathingDesc,
      icon: Wind,
      border: 'border-orange-200 hover:border-orange-500 hover:bg-orange-50/70',
      badgeBg: 'bg-orange-100 text-orange-700',
    },
    {
      id: 'RF_STROKE_01',
      title: t.safety.rfStroke,
      desc: t.safety.rfStrokeDesc,
      icon: BrainCircuit,
      border: 'border-red-200 hover:border-red-500 hover:bg-red-50/70',
      badgeBg: 'bg-red-100 text-red-700',
    },
    {
      id: 'RF_BLEED_01',
      title: t.safety.rfBleeding,
      desc: t.safety.rfBleedingDesc,
      icon: Droplet,
      border: 'border-red-200 hover:border-red-500 hover:bg-red-50/70',
      badgeBg: 'bg-red-100 text-red-700',
    },
    {
      id: 'RF_TOX_01',
      title: t.safety.rfPoison,
      desc: t.safety.rfPoisonDesc,
      icon: Biohazard,
      border: 'border-amber-200 hover:border-amber-500 hover:bg-amber-50/70',
      badgeBg: 'bg-amber-100 text-amber-700',
    },
    {
      id: 'RF_SEIZURE_01',
      title: t.safety.rfSeizure,
      desc: t.safety.rfSeizureDesc,
      icon: Zap,
      border: 'border-purple-200 hover:border-purple-500 hover:bg-purple-50/70',
      badgeBg: 'bg-purple-100 text-purple-700',
    },
  ];

  const handleSelectRedFlag = (id: string, name: string) => {
    onRedFlagTriggered(id, name);
  };

  const speakEmergencyPrompt = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(
        `${t.safety.title}. ${t.safety.subtitle}`
      );
      utterance.lang = language === 'or' ? 'or-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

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
          <span className="text-xs sm:text-sm font-bold text-red-800 px-3.5 py-1.5 rounded-full bg-red-100 border border-red-200 flex items-center gap-2 shadow-xs">
            <ShieldAlert size={16} className="text-red-600" />
            {t.safety.badge}
          </span>
        </div>

        <div className="flex items-start justify-between gap-3 bg-red-50 border border-red-200 p-4 sm:p-5 rounded-3xl">
          <div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black text-red-950 tracking-tight">
              {t.safety.title}
            </h2>
            <p className="text-xs sm:text-sm text-red-800 font-medium mt-1">
              {t.safety.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={speakEmergencyPrompt}
            title={t.safety.listenPrompt}
            className="p-3 rounded-2xl bg-white hover:bg-red-100 text-red-700 border border-red-200 shadow-xs shrink-0 transition-colors"
          >
            <Volume2 size={20} />
          </button>
        </div>
      </div>

      {/* Red-Flag Cards: 3 Columns on Tablet/Desktop, 1 Column on Mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 py-1">
        {redFlags.map((flag) => {
          const Icon = flag.icon;
          return (
            <div
              key={flag.id}
              onClick={() => handleSelectRedFlag(flag.id, flag.title)}
              className={`p-4 sm:p-5 rounded-3xl border-2 bg-white cursor-pointer transition-all duration-200 active:scale-[0.98] shadow-xs flex flex-col justify-between min-h-[130px] ${flag.border}`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className={`p-2.5 rounded-2xl shrink-0 ${flag.badgeBg}`}>
                  <Icon size={24} strokeWidth={2.2} />
                </div>
                <span className="text-[10px] font-mono font-bold text-red-600 uppercase px-2 py-0.5 rounded-md bg-red-50 border border-red-200">
                  Stat Alert
                </span>
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900 leading-snug">
                  {flag.title}
                </h4>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                  {flag.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Safety Clearance Option (Normal Triage Path) */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onClear}
          className="w-full py-4 sm:py-5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-heading font-bold text-base sm:text-lg flex items-center justify-center gap-3 shadow-lg shadow-emerald-700/20 transition-all"
        >
          <CheckCircle2 size={24} strokeWidth={2.5} />
          <span>{t.safety.safeButton}</span>
        </button>
      </div>
    </div>
  );
};

export default UniversalSafety;
