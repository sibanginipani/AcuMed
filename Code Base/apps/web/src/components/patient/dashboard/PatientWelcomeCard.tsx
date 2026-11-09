import React from 'react';
import { Calendar, Stethoscope, CheckCircle2 } from 'lucide-react';
import { Language } from '../../../types';

interface PatientWelcomeCardProps {
  patientName?: string;
  tokenNumber?: number;
  department?: string;
  language?: Language;
  onBadgeClick?: () => void;
}

export const PatientWelcomeCard: React.FC<PatientWelcomeCardProps> = ({
  patientName = 'Anil Pradhan',
  tokenNumber = 24,
  department = 'General Medicine',
  language = 'en',
  onBadgeClick,
}) => {
  const t = {
    en: {
      greeting: `Hello, ${patientName}`,
      subtitle: 'Take care of your health today.',
      token: `Token #${tokenNumber}`,
      dept: department,
      status: 'OPD Today',
    },
    or: {
      greeting: `ନମସ୍କାର, ${patientName}`,
      subtitle: 'ଆଜି ଆପଣଙ୍କ ସ୍ୱାସ୍ଥ୍ୟର ଯତ୍ନ ନିଅନ୍ତୁ।',
      token: `ଟୋକନ୍ #${tokenNumber}`,
      dept: department === 'General Medicine' ? 'ଜେନେରାଲ୍ ମେଡିସିନ୍' : department,
      status: 'ଆଜିର ଓପିଡି',
    },
    hi: {
      greeting: `नमस्ते, ${patientName}`,
      subtitle: 'आज अपने स्वास्थ्य का ध्यान रखें।',
      token: `टोकन #${tokenNumber}`,
      dept: department === 'General Medicine' ? 'जनरल मेडिसिन' : department,
      status: 'आज की ओपीडी',
    },
  }[language] || {
    greeting: `Hello, ${patientName}`,
    subtitle: 'Take care of your health today.',
    token: `Token #${tokenNumber}`,
    dept: department,
    status: 'OPD Today',
  };

  return (
    <div className="w-full bg-white rounded-3xl p-5 border border-[#E4EAF2] shadow-xs flex items-center justify-between gap-3 relative overflow-hidden">
      {/* Left Column: Greeting, Subtitle, Info Badges */}
      <div className="space-y-2.5 z-10 flex-1 min-w-0">
        <div>
          <h2 className="text-xl font-bold text-[#172B45] tracking-tight flex items-center gap-1.5 leading-snug">
            {t.greeting} <span className="inline-block">👋</span>
          </h2>
          <p className="text-[13px] text-[#64748B] font-normal mt-0.5">
            {t.subtitle}
          </p>
        </div>

        {/* Info Badges Row */}
        <div className="flex items-center gap-2 flex-wrap pt-1 text-[11px] font-medium">
          {/* Token Pill */}
          <button
            type="button"
            onClick={onBadgeClick}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5F7FB] text-[#172B45] border border-[#E4EAF2] hover:bg-slate-100 transition-colors"
          >
            <Calendar size={12} className="text-[#2878C7]" />
            <span>{t.token}</span>
          </button>

          <span className="text-[#CBD5E1]">|</span>

          {/* Department Pill */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5F7FB] text-[#172B45] border border-[#E4EAF2]">
            <Stethoscope size={12} className="text-[#2878C7]" />
            <span>{t.dept}</span>
          </div>

          {/* OPD Today Pill */}
          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0] font-semibold">
            <CheckCircle2 size={12} className="text-[#10B981]" />
            <span>{t.status}</span>
          </div>
        </div>
      </div>

      {/* Right Column: Circular Outlined Heart with ECG Waveform Illustration */}
      <div
        className="shrink-0 relative w-24 h-24 flex items-center justify-center select-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 120 120"
          className="w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Pale-blue circular background glow */}
          <circle cx="60" cy="60" r="46" fill="#F0F7FF" />
          <circle cx="60" cy="60" r="38" fill="#EAF3FF" opacity="0.7" />

          {/* Floating subtle medical crosses (+) */}
          <g stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" opacity="0.75">
            {/* Top-left cross */}
            <path d="M 24 28 v 6 M 21 31 h 6" />
            {/* Top-right cross */}
            <path d="M 96 22 v 6 M 93 25 h 6" />
            {/* Bottom-right cross */}
            <path d="M 98 86 v 6 M 95 89 h 6" />
          </g>

          {/* Outlined Heart */}
          <path
            d="M 60 40 C 50 26 28 26 24 46 C 20 64 38 82 60 98 C 82 82 100 64 96 46 C 92 26 70 26 60 40 Z"
            fill="#FFFFFF"
            fillOpacity="0.8"
            stroke="#2878C7"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* ECG Waveform traversing the heart horizontally */}
          <path
            d="M 14 60 L 38 60 L 44 48 L 50 72 L 56 38 L 64 78 L 70 52 L 76 66 L 82 60 L 106 60"
            fill="none"
            stroke="#2878C7"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};
