import React from 'react';

export type VitalStatusType = 'normal' | 'steady' | 'elevated' | 'optimal' | 'critical';
export type VitalVisualizationType = 'bp-bars' | 'ecg-line' | 'glucose-bars' | 'wave-line';

interface VitalStatisticCardProps {
  icon: React.ReactNode;
  label: string;
  reading: string;
  unit?: string;
  status: string;
  statusType: VitalStatusType;
  visualizationType: VitalVisualizationType;
  onClick?: () => void;
}

/**
 * Individual Vital Statistic Card
 * Used in Section 8's 4-card telemetry grid.
 */
export const VitalStatisticCard: React.FC<VitalStatisticCardProps> = ({
  icon,
  label,
  reading,
  unit,
  status,
  statusType,
  visualizationType,
  onClick,
}) => {
  // Status badge styling per Section 2 Colour usage rules
  const getBadgeStyle = () => {
    switch (statusType) {
      case 'normal':
        return 'bg-[#DDF6E9] text-[#24A765] border-[#C6EFD9]';
      case 'steady':
        return 'bg-[#FFF0F0] text-[#D94B50] border-[#FFD2D2]';
      case 'elevated':
        return 'bg-[#FFF0CE] text-[#E4A13B] border-[#FFE0A3]';
      case 'optimal':
        return 'bg-[#E9F4FF] text-[#1688E8] border-[#D0E6FC]';
      case 'critical':
        return 'bg-[#FFF0F0] text-[#D94B50] border-[#FFD2D2]';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      className={`bg-white rounded-[22px] p-3.5 sm:p-4 border border-[#E5EBF3] shadow-[0_4px_16px_rgba(16,29,58,0.03)] flex flex-col justify-between space-y-3 transition-all ${
        onClick ? 'cursor-pointer hover:border-blue-300 active:scale-[0.98]' : ''
      }`}
    >
      {/* Top Row: Icon + Label + Status Badge */}
      <div className="flex items-center justify-between gap-1.5 flex-wrap">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="shrink-0">{icon}</span>
          <span className="text-[11px] font-semibold text-[#526582] truncate">
            {label}
          </span>
        </div>
        <span
          className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${getBadgeStyle()}`}
        >
          {status}
        </span>
      </div>

      {/* Middle Row: Large Value + Unit */}
      <div className="pt-0.5">
        <span className="text-xl sm:text-2xl font-black text-[#101D3A] font-mono tracking-tight leading-none">
          {reading}
        </span>
        {unit && (
          <span className="text-[11px] font-normal text-[#526582] ml-1">
            {unit}
          </span>
        )}
      </div>

      {/* Bottom Row: Data Visualization */}
      <div className="h-7 w-full flex items-end pt-1">
        {visualizationType === 'bp-bars' && (
          <div className="flex items-end justify-between w-full h-full px-1">
            <span className="w-1.5 h-3.5 rounded-full bg-[#93C5FD]" />
            <span className="w-1.5 h-4.5 rounded-full bg-[#60A5FA]" />
            <span className="w-1.5 h-3 rounded-full bg-[#93C5FD]" />
            <span className="w-1.5 h-6 rounded-full bg-[#1688E8]" />
            <span className="w-1.5 h-5 rounded-full bg-[#3B82F6]" />
            <span className="w-1.5 h-6.5 rounded-full bg-[#1688E8]" />
            <span className="w-1.5 h-4 rounded-full bg-[#60A5FA]" />
            <span className="w-1.5 h-2.5 rounded-full bg-[#BFDBFE]" />
          </div>
        )}

        {visualizationType === 'ecg-line' && (
          <div className="w-full h-full relative flex items-center overflow-hidden rounded-md bg-[#FFF5F5]/60">
            <svg viewBox="0 0 100 24" className="w-full h-full text-[#D94B50]" fill="none" preserveAspectRatio="none">
              <path
                d="M 0 12 L 20 12 L 26 4 L 32 20 L 38 8 L 44 16 L 50 12 L 70 12 L 76 6 L 82 18 L 88 12 L 100 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}

        {visualizationType === 'glucose-bars' && (
          <div className="flex items-end justify-between w-full h-full px-1">
            <span className="w-1.5 h-3 rounded-full bg-[#93C5FD]" />
            <span className="w-1.5 h-4.5 rounded-full bg-[#60A5FA]" />
            <span className="w-1.5 h-6 rounded-full bg-[#1688E8]" />
            <span className="w-1.5 h-5 rounded-full bg-[#3B82F6]" />
            <span className="w-1.5 h-7 rounded-full bg-[#1688E8]" />
            <span className="w-1.5 h-3.5 rounded-full bg-[#93C5FD]" />
          </div>
        )}

        {visualizationType === 'wave-line' && (
          <div className="w-full h-full relative overflow-hidden">
            <svg viewBox="0 0 100 24" className="w-full h-full text-[#1688E8]" fill="none" preserveAspectRatio="none">
              <defs>
                <linearGradient id="waveGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1688E8" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#1688E8" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M 0 16 Q 25 8, 50 14 T 100 10 L 100 24 L 0 24 Z"
                fill="url(#waveGrad)"
              />
              <path
                d="M 0 16 Q 25 8, 50 14 T 100 10"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        )}
      </div>

    </div>
  );
};

