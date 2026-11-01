import React from 'react';
import { Calendar, Flame } from 'lucide-react';

interface PatientWelcomeCardProps {
  patientName?: string;
  tokenNumber?: number;
  department?: string;
  adherenceDays?: number;
  onBadgeClick?: () => void;
}

/**
 * Patient Welcome Card
 * Matches Section 5 and reference image with patient greeting, health reminder,
 * token/streak pill badges, and minimal outlined heart with ECG waveform illustration.
 */
export const PatientWelcomeCard: React.FC<PatientWelcomeCardProps> = ({
  patientName = 'Anil Pradhan',
  tokenNumber = 24,
  department = 'General Medicine',
  adherenceDays = 6,
  onBadgeClick,
}) => {
  return (
    <div className="w-full bg-white rounded-[24px] p-5 sm:p-6 border border-[#E5EBF3] shadow-[0_4px_20px_rgba(16,29,58,0.03)] flex items-center justify-between gap-4 relative overflow-hidden">
      
      {/* Left Column: Greeting, Subtitle, Badges */}
      <div className="space-y-2.5 z-10 flex-1 min-w-0">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#101D3A] tracking-tight leading-snug">
            Hello, {patientName} <span className="inline-block animate-pulse">👋</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#526582] font-normal mt-0.5">
            Take care of your health today
          </p>
        </div>

        {/* Info Badges Row */}
        <div className="flex items-center gap-2 flex-wrap pt-1">
          {/* Token & Department Pill */}
          <div 
            onClick={onBadgeClick}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9F4FF] text-[#1688E8] text-[11px] sm:text-xs font-semibold border border-[#D0E6FC] shadow-2xs cursor-pointer hover:bg-blue-100/60 transition-colors"
          >
            <Calendar size={13} className="text-[#1688E8] shrink-0" />
            <span>Token #{tokenNumber} • {department}</span>
          </div>

          {/* Adherence Streak Pill */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DDF6E9] text-[#24A765] text-[11px] sm:text-xs font-semibold border border-[#C6EFD9] shadow-2xs">
            <Flame size={13} className="text-[#E4A13B] fill-[#E4A13B] shrink-0" />
            <span>{adherenceDays}-day adherence streak</span>
          </div>
        </div>
      </div>

      {/* Right Column: Outlined Heart Illustration with ECG Waveform */}
      <div className="shrink-0 relative w-24 sm:w-28 h-24 sm:h-28 flex items-center justify-center select-none" aria-hidden="true">
        <svg 
          viewBox="0 0 120 120" 
          className="w-full h-full drop-shadow-xs"
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Pale-blue circular background glow */}
          <circle cx="60" cy="60" r="48" fill="#F0F7FF" />
          <circle cx="60" cy="60" r="40" fill="#E9F4FF" opacity="0.6" />

          {/* Subtle floating medical cross symbols */}
          <g stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" opacity="0.45">
            {/* Top right cross */}
            <path d="M 98 28 v 8 M 94 32 h 8" />
            {/* Top left cross */}
            <path d="M 24 24 v 6 M 21 27 h 6" />
            {/* Bottom left cross */}
            <path d="M 18 84 v 7 M 14.5 87.5 h 7" />
            {/* Bottom right cross */}
            <path d="M 102 82 v 6 M 99 85 h 6" />
          </g>

          {/* Minimal outlined heart */}
          <path
            d="M 60 38 C 50 24 28 24 24 44 C 20 62 38 80 60 96 C 82 80 100 62 96 44 C 92 24 70 24 60 38 Z"
            fill="#FFFFFF"
            fillOpacity="0.85"
            stroke="#1688E8"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* ECG waveform passing through the heart horizontally */}
          <path
            d="M 10 60 L 34 60 L 40 48 L 46 72 L 52 40 L 60 76 L 66 50 L 72 66 L 78 60 L 110 60"
            fill="none"
            stroke="#1688E8"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

    </div>
  );
};

