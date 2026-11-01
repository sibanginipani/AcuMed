import React from 'react';
import { Activity, ArrowRight, Heart } from 'lucide-react';
import { CardiacProgressBar } from './CardiacProgressBar';

interface CardiacHealthCardProps {
  recoveryIndex?: number;
  statusLabel?: string;
  sinusRhythmStatus?: string;
  aortaStatus?: string;
  spo2Value?: number;
  onViewDetails?: () => void;
}

/**
 * Cardiac Health & Vital Status Card
 * Matches Section 6 and reference image:
 * - Title with heartbeat pulse icon
 * - "View Details →" action link
 * - Left: 94% Normal reading with clean horizontal progress bar (NO circular ring)
 * - Middle: Teal ECG waveform + Normal Sinus Rhythm & Aorta Stable bullets
 * - Right: Vertical analytics bar chart + SpO2 98% with red heart icon
 */
export const CardiacHealthCard: React.FC<CardiacHealthCardProps> = ({
  recoveryIndex = 94,
  statusLabel = 'Normal',
  sinusRhythmStatus = 'Normal Sinus Rhythm',
  aortaStatus = 'Aorta Stable',
  spo2Value = 98,
  onViewDetails,
}) => {
  return (
    <div className="w-full bg-white rounded-[24px] p-5 sm:p-6 border border-[#E5EBF3] shadow-[0_4px_20px_rgba(16,29,58,0.03)] space-y-4">
      
      {/* Top Header Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#1688E8] text-white flex items-center justify-center shadow-xs shrink-0">
            <Activity size={18} />
          </div>
          <h3 className="text-sm sm:text-base font-bold text-[#101D3A] tracking-tight">
            Cardiac Health & Vital Status
          </h3>
        </div>

        <button
          type="button"
          onClick={onViewDetails}
          className="text-xs font-semibold text-[#1688E8] hover:text-blue-700 hover:underline flex items-center gap-1 transition-colors"
        >
          <span>View Details</span>
          <ArrowRight size={13} />
        </button>
      </div>

      {/* Main 3-Column Content Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-3 items-center pt-1 border-t border-slate-100 sm:border-0">
        
        {/* Left Section: Cardiac Recovery Index & Horizontal Progress Bar */}
        <div className="space-y-2 pr-0 md:pr-3 md:border-r md:border-[#E5EBF3]">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-[#101D3A] font-mono leading-none">
              {recoveryIndex}%
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#DDF6E9] text-[#24A765] text-xs font-bold border border-[#C6EFD9]">
              {statusLabel}
            </span>
          </div>

          {/* Clean Horizontal Progress Bar */}
          <div className="pt-0.5">
            <CardiacProgressBar value={recoveryIndex} max={100} />
          </div>
        </div>

        {/* Middle Section: ECG Waveform & Rhythm Indicators */}
        <div className="flex items-center gap-3 px-0 md:px-2 md:border-r md:border-[#E5EBF3]">
          {/* Teal ECG Waveform Line */}
          <div className="w-16 h-8 shrink-0 flex items-center">
            <svg viewBox="0 0 70 28" className="w-full h-full text-[#35B9B0]" fill="none">
              <path
                d="M 2 14 L 14 14 L 20 5 L 26 23 L 32 8 L 38 20 L 44 14 L 68 14"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#101D3A]">
              <span className="w-2 h-2 rounded-full bg-[#24A765] shrink-0" />
              <span className="truncate">{sinusRhythmStatus}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#101D3A]">
              <span className="w-2 h-2 rounded-full bg-[#1688E8] shrink-0" />
              <span className="truncate">{aortaStatus}</span>
            </div>
          </div>
        </div>

        {/* Right Section: Mini Analytics Bars + SpO2 */}
        <div className="flex items-center justify-between md:justify-end gap-4 pl-0 md:pl-3">
          {/* Vertical Analytics Bar Chart */}
          <div className="flex items-end gap-1 h-7">
            <span className="w-1.5 h-3 rounded-full bg-[#35B9B0]/60" />
            <span className="w-1.5 h-4.5 rounded-full bg-[#35B9B0]" />
            <span className="w-1.5 h-6 rounded-full bg-[#24A765]" />
            <span className="w-1.5 h-7 rounded-full bg-[#1688E8]" />
          </div>

          {/* SpO2 Tile with Red Heart Icon */}
          <div className="flex items-center gap-2">
            <Heart size={16} className="text-[#D94B50] fill-[#D94B50] shrink-0 animate-pulse" />
            <div>
              <span className="text-[10px] uppercase font-bold text-[#526582] block leading-none">
                SpO₂
              </span>
              <span className="text-sm font-black text-[#101D3A] font-mono leading-tight">
                {spo2Value}%
              </span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

