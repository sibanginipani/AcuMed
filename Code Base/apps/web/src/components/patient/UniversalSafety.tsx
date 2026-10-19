import React, { useState } from 'react';
import { Language } from '../../types';
import { I18N_STRINGS } from '../../data/mockData';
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
 * Universal Red-Flag Safety Screen (Screen 5)
 * 
 * Life-Critical Clinical Gate:
 * In overcrowded hospital waiting queues, patients experiencing hyperacute myocardial
 * infarction, pulmonary embolism, stroke, or severe snakebite envenomation cannot wait 45+
 * minutes for routine OPD consultation.
 * 
 * Safety Rule:
 * If ANY red-flag card is selected, AcuMed instantly terminates regular intake questionnaire,
 * triggers an immediate visual and acoustic alert at the Nurse Triage Station, and transfers
 * the patient to the Emergency Handoff screen.
 */
export const UniversalSafety: React.FC<UniversalSafetyProps> = ({
  language,
  onRedFlagTriggered,
  onClear,
  onBack,
}) => {
  const strings = I18N_STRINGS[language];
  const [selectedFlag, setSelectedFlag] = useState<string | null>(null);

  const redFlags = [
    {
      id: 'RF_ACS_01',
      title: strings.rfChestPain,
      sub: 'Crushing chest pain, arm/jaw pain, or cold sweats',
      icon: HeartCrack,
      color: 'border-red-500/50 hover:bg-red-950/40 text-red-400',
    },
    {
      id: 'RF_RESP_01',
      title: strings.rfBreathing,
      sub: 'Gasping for air, blue lips, or unable to speak sentences',
      icon: Wind,
      color: 'border-orange-500/50 hover:bg-orange-950/40 text-orange-400',
    },
    {
      id: 'RF_STROKE_01',
      title: strings.rfStroke,
      sub: 'Sudden one-sided weakness, face drooping, or slurred speech',
      icon: BrainCircuit,
      color: 'border-red-500/50 hover:bg-red-950/40 text-red-400',
    },
    {
      id: 'RF_BLEED_01',
      title: strings.rfBleeding,
      sub: 'Pumping wound blood, vomiting dark blood, or severe trauma',
      icon: Droplet,
      color: 'border-red-500/50 hover:bg-red-950/40 text-red-400',
    },
    {
      id: 'RF_TOX_01',
      title: strings.rfPoison,
      sub: 'Suspected venomous snakebite, pesticide, or toxic ingestion',
      icon: Biohazard,
      color: 'border-amber-500/50 hover:bg-amber-950/40 text-amber-400',
    },
    {
      id: 'RF_SEIZURE_01',
      title: strings.rfSeizure,
      sub: 'Active uncontrollable shaking, fits, or sudden blackout',
      icon: Zap,
      color: 'border-purple-500/50 hover:bg-purple-950/40 text-purple-400',
    },
  ];

  const handleSelectRedFlag = (id: string, name: string) => {
    setSelectedFlag(id);
    // Instant emergency breakout
    onRedFlagTriggered(id, name);
  };

  const speakEmergencyPrompt = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(
        `${strings.emergencyTitle}. ${strings.emergencySubtitle}`
      );
      utterance.lang = language === 'or' ? 'or-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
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
            className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <span className="text-xs font-mono text-red-400 font-bold px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20 flex items-center gap-1">
            <ShieldAlert size={13} /> Emergency Triage Gate
          </span>
        </div>

        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-xl font-heading font-bold text-white tracking-tight">
              {strings.emergencyTitle}
            </h2>
            <p className="text-xs text-neutral-400 mt-1">
              {strings.emergencySubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={speakEmergencyPrompt}
            title="Listen to emergency symptoms"
            className="p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-teal-400 border border-neutral-800 shrink-0"
          >
            <Volume2 size={18} />
          </button>
        </div>
      </div>

      {/* Red-Flag Cards Grid */}
      <div className="space-y-2.5 my-4">
        {redFlags.map((flag) => {
          const Icon = flag.icon;
          return (
            <div
              key={flag.id}
              onClick={() => handleSelectRedFlag(flag.id, flag.title)}
              className={`p-3.5 rounded-2xl border-2 bg-neutral-900/80 cursor-pointer transition-all duration-200 active:scale-[0.98] flex items-center gap-3.5 ${flag.color}`}
            >
              <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 shrink-0">
                <Icon size={24} />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-heading font-bold text-white leading-tight">
                  {flag.title}
                </h4>
                <p className="text-[11px] text-neutral-400 mt-0.5 line-clamp-1">
                  {flag.sub}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Safety Clearance Option (Normal Triage Path) */}
      <div className="pt-2 pb-4">
        <button
          type="button"
          onClick={onClear}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-heading font-bold text-sm flex items-center justify-center gap-2.5 shadow-[0_8px_25px_rgba(16,185,129,0.3)] transition-all duration-200 active:scale-[0.98]"
        >
          <CheckCircle2 size={18} strokeWidth={2.5} />
          <span>{strings.noneOfThese}</span>
        </button>
      </div>
    </div>
  );
};

export default UniversalSafety;
