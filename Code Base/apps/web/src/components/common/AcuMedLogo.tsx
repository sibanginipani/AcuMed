import React from 'react';

export interface AcuMedLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  onClick?: () => void;
  title?: string;
  idPrefix?: string;
}

/**
 * Canonical AcuMed Brand Logo
 * Official District Hospital Kendrapara identity:
 * - Rich royal blue squircle with soft shadow
 * - Bold solid white medical cross with rounded arm caps (rx="2.2")
 * - Inset royal blue ECG pulse waveform running through the cross center
 */
export const AcuMedLogo: React.FC<AcuMedLogoProps> = ({
  size = 'md',
  className = '',
  onClick,
  title = 'AcuMed',
  idPrefix = 'acumedLogo',
}) => {
  const sizeMap = {
    sm: { box: 'w-8 h-8 rounded-xl', svg: 'w-5 h-5' },
    md: { box: 'w-10 h-10 rounded-2xl', svg: 'w-6 h-6' },
    lg: { box: 'w-11 h-11 rounded-2xl', svg: 'w-7 h-7' },
    xl: { box: 'w-12 h-12 rounded-[18px]', svg: 'w-8 h-8' },
  }[size];

  const gradId = `${idPrefix}_grad_${size}`;

  const content = (
    <div
      className={`${sizeMap.box} bg-[#2878C7] bg-gradient-to-br from-[#2D82D6] to-[#1C64B0] text-white flex items-center justify-center shadow-sm shadow-blue-500/20 shrink-0 select-none ${className}`}
      title={title}
    >
      <svg className={sizeMap.svg} viewBox="0 0 24 24" fill="none">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#257ED4" />
            <stop offset="100%" stopColor="#1861B1" />
          </linearGradient>
        </defs>

        {/* Solid Bold White Medical Cross with Rounded Caps */}
        <rect x="8.5" y="3.5" width="7" height="17" rx="2.2" fill="#FFFFFF" />
        <rect x="3.5" y="8.5" width="17" height="7" rx="2.2" fill="#FFFFFF" />

        {/* Inset Royal Blue Heartbeat / ECG Waveform Line */}
        <path
          d="M5.2 13.5H9.2L10.8 8.8L12.8 17.5L14.6 11.2L15.6 13.5H18.8"
          stroke={`url(#${gradId})`}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="cursor-pointer hover:scale-105 active:scale-95 transition-all shrink-0"
        title={title}
        aria-label={title}
      >
        {content}
      </button>
    );
  }

  return content;
};

export default AcuMedLogo;

