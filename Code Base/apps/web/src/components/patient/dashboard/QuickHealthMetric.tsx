import React from 'react';
import { ChevronRight, Heart, Wind, Droplet } from 'lucide-react';

interface QuickMetricItem {
  id: 'HEART' | 'LUNGS' | 'METABOLIC';
  label: string;
  value: string;
  category: string;
  iconType: 'heart' | 'lungs' | 'glucose';
  colorType: 'red' | 'blue' | 'amber';
}

interface QuickHealthMetricProps {
  heartBpm?: number;
  spo2?: number;
  glucoseMgDl?: number;
  selectedMetric?: string;
  onSelectMetric?: (metricId: 'HEART' | 'LUNGS' | 'METABOLIC') => void;
}

/**
 * Quick Health Metric Cards (3 Horizontally Arranged Cards)
 * Matches Section 7 and reference image:
 * 1. Heart (Cardiac) - 74 BPM • ECG (Red accent)
 * 2. Lungs (Pulmonary) - 98% SpO₂ (Blue accent)
 * 3. Glucose (Metabolic) - 142 mg/dL (Teal/amber accent)
 */
export const QuickHealthMetric: React.FC<QuickHealthMetricProps> = ({
  heartBpm = 74,
  spo2 = 98,
  glucoseMgDl = 142,
  selectedMetric = 'HEART',
  onSelectMetric,
}) => {
  const metrics: QuickMetricItem[] = [
    {
      id: 'HEART',
      category: 'Cardiac',
      label: 'Heart (Cardiac)',
      value: `${heartBpm} BPM • ECG`,
      iconType: 'heart',
      colorType: 'red',
    },
    {
      id: 'LUNGS',
      category: 'Pulmonary',
      label: 'Lungs (Pulmonary)',
      value: `${spo2}% SpO₂`,
      iconType: 'lungs',
      colorType: 'blue',
    },
    {
      id: 'METABOLIC',
      category: 'Metabolic',
      label: 'Glucose (Metabolic)',
      value: `${glucoseMgDl} mg/dL`,
      iconType: 'glucose',
      colorType: 'amber',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 w-full">
      {metrics.map((m) => {
        const isSelected = selectedMetric === m.id;

        return (
          <div
            key={m.id}
            onClick={() => onSelectMetric?.(m.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelectMetric?.(m.id)}
            className={`w-full bg-white rounded-[20px] p-3 border transition-all duration-200 cursor-pointer flex items-center justify-between gap-2 shadow-[0_2px_12px_rgba(16,29,58,0.02)] active:scale-[0.98] ${
              isSelected 
                ? 'border-[#1688E8] ring-1 ring-[#1688E8]/20 bg-blue-50/20' 
                : 'border-[#E5EBF3] hover:border-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {/* Category Icon with subtle coloured background */}
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  m.colorType === 'red'
                    ? 'bg-[#FFF0F0] text-[#D94B50]'
                    : m.colorType === 'blue'
                    ? 'bg-[#E9F4FF] text-[#1688E8]'
                    : 'bg-[#FFF5EB] text-[#E4A13B]'
                }`}
              >
                {m.iconType === 'heart' && (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    <path d="M3.22 12H9.5l1.5-3 2 6 1.5-3h6.28" stroke="currentColor" strokeWidth="1.8" />
                  </svg>
                )}
                {m.iconType === 'lungs' && (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M11 4.5v9a3 3 0 0 1-3 3h-.5a3.5 3.5 0 0 1-3.5-3.5V9a5 5 0 0 1 5-5h1c.5 0 1 .2 1 .5Zm2 0v9a3 3 0 0 0 3 3h.5a3.5 3.5 0 0 0 3.5-3.5V9a5 5 0 0 0-5-5h-1c-.5 0-1 .2-1 .5Z" opacity="0.85" />
                  </svg>
                )}
                {m.iconType === 'glucose' && (
                  <Droplet size={18} className="fill-current" />
                )}
              </div>

              {/* Label & Value */}
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-[#101D3A] block truncate leading-tight">
                  {m.label}
                </span>
                <span
                  className={`text-[10px] font-semibold block leading-tight mt-0.5 truncate ${
                    m.colorType === 'red'
                      ? 'text-[#D94B50]'
                      : m.colorType === 'blue'
                      ? 'text-[#1688E8]'
                      : 'text-[#526582]'
                  }`}
                >
                  {m.value}
                </span>
              </div>
            </div>

            {/* Right Arrow Chevron */}
            <ChevronRight
              size={14}
              className={`shrink-0 ${
                m.colorType === 'red'
                  ? 'text-[#D94B50]/60'
                  : m.colorType === 'blue'
                  ? 'text-[#1688E8]/60'
                  : 'text-[#526582]/60'
              }`}
            />
          </div>
        );
      })}
    </div>
  );
};

