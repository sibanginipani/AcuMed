import React from 'react';
import { BarChart2, Droplet } from 'lucide-react';
import { Language } from '../../../types';

interface HealthOverviewCardProps {
  bloodPressure?: string;
  bloodSugar?: number;
  oxygenSaturation?: number;
  lastUpdated?: string;
  language?: Language;
  onCardClick?: () => void;
}

export const HealthOverviewCard: React.FC<HealthOverviewCardProps> = ({
  bloodPressure = '128/82',
  bloodSugar = 142,
  oxygenSaturation = 98,
  lastUpdated = '10:30 AM Today',
  language = 'en',
  onCardClick,
}) => {
  const t = {
    en: {
      title: 'My Health Overview',
      bp: 'Blood Pressure',
      sugar: 'Blood Sugar',
      spo2: 'Oxygen Saturation',
      optimal: 'Normal',
      borderline: 'Borderline',
    },
    or: {
      title: 'ମୋର ସ୍ୱାସ୍ଥ୍ୟ ସମୀକ୍ଷା',
      bp: 'ରକ୍ତଚାପ (BP)',
      sugar: 'ରକ୍ତ ଶର୍କରା',
      spo2: 'ଅମ୍ଳଜାନ ସ୍ତର (SpO₂)',
      optimal: 'ସ୍ୱାଭାବିକ',
      borderline: 'ସାମାନ୍ୟ ଅଧିକ',
    },
    hi: {
      title: 'माई हेल्थ ओवरव्यू',
      bp: 'रक्तचाप (BP)',
      sugar: 'ब्लड शुगर',
      spo2: 'ऑक्सीजन स्तर (SpO₂)',
      optimal: 'सामान्य',
      borderline: 'मध्यम',
    },
  }[language] || {
    title: 'My Health Overview',
    bp: 'Blood Pressure',
    sugar: 'Blood Sugar',
    spo2: 'Oxygen Saturation',
    optimal: 'Normal',
    borderline: 'Borderline',
  };

  return (
    <div
      onClick={onCardClick}
      className="w-full bg-white rounded-3xl p-5 border border-[#E4EAF2] shadow-xs space-y-4 cursor-pointer hover:border-blue-200 transition-all"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center">
            <BarChart2 size={16} />
          </div>
          <h3 className="text-[17px] font-bold text-[#172B45] tracking-tight">
            {t.title}
          </h3>
        </div>

        <span className="text-[11px] font-medium text-[#64748B]">
          {lastUpdated}
        </span>
      </div>

      {/* 3 Metrics in Responsive Grid */}
      <div className="grid grid-cols-3 gap-3 divide-x divide-[#E4EAF2]">
        {/* Metric 1: Blood Pressure */}
        <div className="pr-1 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[#64748B]">
            <Droplet size={13} className="text-[#2878C7] fill-[#2878C7]" />
            <span className="text-[11px] font-medium leading-none truncate">
              {t.bp}
            </span>
          </div>

          <div>
            <span className="text-xl font-bold text-[#172B45] tracking-tight">
              {bloodPressure}
            </span>
            <span className="text-[11px] text-[#64748B] font-normal ml-1">
              mmHg
            </span>
          </div>

          {/* Smooth Blue Sparkline Wave */}
          <div className="w-full h-8 pt-1">
            <svg viewBox="0 0 100 32" className="w-full h-full overflow-visible" fill="none">
              <defs>
                <linearGradient id="bpGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2878C7" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#2878C7" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M 0 20 Q 15 28 30 18 T 60 14 T 85 24 T 100 16"
                stroke="#2878C7"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 0 20 Q 15 28 30 18 T 60 14 T 85 24 T 100 16 L 100 32 L 0 32 Z"
                fill="url(#bpGrad)"
              />
            </svg>
          </div>
        </div>

        {/* Metric 2: Blood Sugar */}
        <div className="px-2 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[#64748B]">
            <Droplet size={13} className="text-[#EF4444] fill-[#EF4444]" />
            <span className="text-[11px] font-medium leading-none truncate">
              {t.sugar}
            </span>
          </div>

          <div>
            <span className="text-xl font-bold text-[#172B45] tracking-tight">
              {bloodSugar}
            </span>
            <span className="text-[11px] text-[#64748B] font-normal ml-1">
              mg/dL
            </span>
          </div>

          {/* Smooth Amber Sparkline Wave */}
          <div className="w-full h-8 pt-1">
            <svg viewBox="0 0 100 32" className="w-full h-full overflow-visible" fill="none">
              <defs>
                <linearGradient id="sugarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M 0 18 Q 15 8 30 22 T 60 20 T 80 10 T 100 18"
                stroke="#F59E0B"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 0 18 Q 15 8 30 22 T 60 20 T 80 10 T 100 18 L 100 32 L 0 32 Z"
                fill="url(#sugarGrad)"
              />
            </svg>
          </div>
        </div>

        {/* Metric 3: Oxygen Saturation */}
        <div className="pl-2 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[#64748B]">
            <span className="w-3.5 h-3.5 rounded-full bg-cyan-100 text-[#06B6D4] text-[9px] font-extrabold flex items-center justify-center leading-none">
              O₂
            </span>
            <span className="text-[11px] font-medium leading-none truncate">
              {t.spo2}
            </span>
          </div>

          <div>
            <span className="text-xl font-bold text-[#172B45] tracking-tight">
              {oxygenSaturation}%
            </span>
          </div>

          {/* Smooth Teal/Cyan Sparkline Wave */}
          <div className="w-full h-8 pt-1">
            <svg viewBox="0 0 100 32" className="w-full h-full overflow-visible" fill="none">
              <defs>
                <linearGradient id="spo2Grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M 0 22 Q 20 28 35 16 T 65 18 T 85 24 T 100 14"
                stroke="#06B6D4"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 0 22 Q 20 28 35 16 T 65 18 T 85 24 T 100 14 L 100 32 L 0 32 Z"
                fill="url(#spo2Grad)"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

