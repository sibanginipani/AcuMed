import React from 'react';

interface CardiacProgressBarProps {
  value: number; // e.g. 94
  max?: number;  // defaults to 100
  className?: string;
}

/**
 * Clean Horizontal Progress Bar for Cardiac Recovery Index
 * Strictly avoids circular gauges per hospital UI specification.
 */
export const CardiacProgressBar: React.FC<CardiacProgressBarProps> = ({
  value,
  max = 100,
  className = '',
}) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div className={`w-full h-2 rounded-full bg-[#E9F4FF] overflow-hidden ${className}`}>
      <div
        className="h-full rounded-full bg-[#1688E8] transition-all duration-700 ease-out"
        style={{ width: `${percentage}%` }}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      />
    </div>
  );
};

