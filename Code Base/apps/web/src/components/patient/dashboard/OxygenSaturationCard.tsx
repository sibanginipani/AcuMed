import React from 'react';
import { ChevronRight } from 'lucide-react';

interface OxygenSaturationCardProps {
  spo2Value?: number;
  status?: string;
  onClick?: () => void;
}

/**
 * Oxygen Saturation Summary Card
 * Matches Section 9 and reference image:
 * - Circular O₂ icon
 * - Label: Oxygen Saturation
 * - Value: 98% Optimal
 * - Smooth blue waveform chart
 * - Right navigation arrow
 */
export const OxygenSaturationCard: React.FC<OxygenSaturationCardProps> = ({
  spo2Value = 98,
  status = 'Optimal',
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      className={`w-full bg-white rounded-[24px] p-4 sm:p-5 border border-[#E5EBF3] shadow-[0_4px_20px_rgba(16,29,58,0.03)] flex items-center justify-between gap-4 transition-all ${
        onClick ? 'cursor-pointer hover:border-blue-300 active:scale-[0.99]' : ''
      }`}
    >
      {/* Left: O2 Icon + Label + Value + Status Pill */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="w-11 h-11 rounded-2xl bg-[#E9F4FF] text-[#1688E8] flex items-center justify-center font-black text-xs border border-[#D0E6FC] shadow-2xs shrink-0">
          O₂
        </div>

        <div>
          <span className="text-[11px] sm:text-xs font-semibold text-[#526582] block leading-tight">
            Oxygen Saturation
          </span>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xl sm:text-2xl font-black text-[#101D3A] font-mono leading-none">
              {spo2Value}%
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#E9F4FF] text-[#1688E8] text-[10px] font-bold border border-[#D0E6FC]">
              {status}
            </span>
          </div>
        </div>
      </div>

      {/* Center: Smooth Blue Flowing Waveform */}
      <div className="flex-1 h-9 max-w-[200px] sm:max-w-xs relative flex items-center overflow-hidden px-1">
        <svg viewBox="0 0 160 36" className="w-full h-full text-[#1688E8]" fill="none">
          <defs>
            <linearGradient id="o2WaveArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1688E8" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#1688E8" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path
            d="M 0 22 C 20 12, 40 30, 60 16 C 80 4, 100 26, 120 14 C 140 6, 150 18, 160 14 L 160 36 L 0 36 Z"
            fill="url(#o2WaveArea)"
          />
          <path
            d="M 0 22 C 20 12, 40 30, 60 16 C 80 4, 100 26, 120 14 C 140 6, 150 18, 160 14"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Right: Chevron Arrow */}
      <div className="shrink-0 text-[#526582] p-1">
        <ChevronRight size={18} />
      </div>
    </div>
  );
};

