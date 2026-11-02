import React, { useState } from 'react';
import { 
  Activity, 
  Heart, 
  Droplet, 
  Wind, 
  ChevronRight, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Plus, 
  TrendingUp, 
  TrendingDown, 
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { Language } from '../../../types';

interface HealthOverviewCardProps {
  bloodPressure?: string;
  bpSystolic?: number;
  bpDiastolic?: number;
  pulse?: number;
  bloodSugar?: number;
  oxygenSaturation?: number;
  lastUpdated?: string;
  language?: Language;
  onCardClick?: () => void;
  onLogClick?: () => void;
}

export type SelectedVitalType = 'BP' | 'SUGAR' | 'SPO2';

export const HealthOverviewCard: React.FC<HealthOverviewCardProps> = ({
  bloodPressure = '128/82',
  bpSystolic = 128,
  bpDiastolic = 82,
  pulse = 74,
  bloodSugar = 142,
  oxygenSaturation = 98,
  lastUpdated = '10:30 AM Today',
  language = 'en',
  onCardClick,
  onLogClick,
}) => {
  // Selected vital card for creative inline insight expansion
  const [selectedVital, setSelectedVital] = useState<SelectedVitalType>('BP');

  const t = {
    en: {
      title: 'My Health Overview',
      subtitle: 'Recorded at District Hospital, Kendrapara',
      logReading: '+ Log Reading',
      bp: 'Blood Pressure',
      sugar: 'Blood Sugar',
      spo2: 'Oxygen Saturation',
      pulseLabel: 'Pulse',
      bpm: 'BPM',
      normal: 'Normal',
      optimal: 'Optimal',
      borderline: 'Borderline',
      postMeal: 'Post-Meal',
      roomAir: 'Room Air',
      targetBp: 'Goal: < 130/80',
      targetSugar: 'Goal: < 140',
      targetSpo2: 'Healthy: ≥ 95%',
      // Detailed insights
      bpDetailTitle: 'Cardiovascular & Pulse Status',
      bpDetailDesc: `Blood pressure ${bpSystolic}/${bpDiastolic} mmHg is in the optimal range. Resting pulse is regular at ${pulse} BPM.`,
      sugarDetailTitle: 'Metabolic & Glycemic Status',
      sugarDetailDesc: `Blood glucose ${bloodSugar} mg/dL is slightly above the post-meal goal (< 140 mg/dL). Morning Metformin 500mg active.`,
      spo2DetailTitle: 'Pulmonary & Respiratory Saturation',
      spo2DetailDesc: `SpO₂ at ${oxygenSaturation}% on room air indicates excellent lung oxygen transfer and normal breathing mechanics.`,
      nurseStation: 'Verified by Kendrapara OPD Nurse Counter 2',
    },
    or: {
      title: 'ମୋର ସ୍ୱାସ୍ଥ୍ୟ ସମୀକ୍ଷା',
      subtitle: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ, କେନ୍ଦ୍ରାପଡ଼ା ତଥ୍ୟ',
      logReading: '+ ରିଡିଙ୍ଗ୍ ଲେଖନ୍ତୁ',
      bp: 'ରକ୍ତଚାପ (BP)',
      sugar: 'ରକ୍ତ ଶର୍କରା',
      spo2: 'ଅମ୍ଳଜାନ (SpO₂)',
      pulseLabel: 'ନାଡ଼ି ସ୍ପନ୍ଦନ',
      bpm: 'ସ୍ପନ୍ଦନ/ମିନିଟ୍',
      normal: 'ସ୍ୱାଭାବିକ',
      optimal: 'ଉତ୍ତମ',
      borderline: 'ସାମାନ୍ୟ ଅଧିକ',
      postMeal: 'ଖାଇବା ପରେ',
      roomAir: 'ବାୟୁମଣ୍ଡଳ',
      targetBp: 'ଲକ୍ଷ୍ୟ: < ୧୩୦/୮୦',
      targetSugar: 'ଲକ୍ଷ୍ୟ: < ୧୪୦',
      targetSpo2: 'ନିରାପଦ: ≥ ୯୫%',
      bpDetailTitle: 'ହୃଦୟ ଓ ରକ୍ତଚାପ ସ୍ଥିତି',
      bpDetailDesc: `ରକ୍ତଚାପ ${bpSystolic}/${bpDiastolic} mmHg ସ୍ୱାଭାବିକ ପରିସରରେ ଅଛି। ନାଡ଼ି ସ୍ପନ୍ଦନ ନିୟମିତ ${pulse} BPM ଅଛି।`,
      sugarDetailTitle: 'ରକ୍ତ ଶର୍କରା ଓ ମଧୁମେହ ସ୍ଥିତି',
      sugarDetailDesc: `ଖାଇବା ପରେ ରକ୍ତ ଶର୍କରା ${bloodSugar} mg/dL ସାମାନ୍ୟ ଅଧିକ ଅଛି (ଲକ୍ଷ୍ୟ < ୧୪୦)। ମେଟଫର୍ମିନ୍ ଔଷଧ ସକ୍ରିୟ।`,
      spo2DetailTitle: 'ଫୁସଫୁସ୍ ଓ ଅମ୍ଳଜାନ ସ୍ଥିତି',
      spo2DetailDesc: `ଅମ୍ଳଜାନ ସ୍ତର ${oxygenSaturation}% ଉତ୍ତମ ଶ୍ୱାସକ୍ରିୟା ଓ ସୁସ୍ଥ ଫୁସଫୁସ୍ କାର୍ଯ୍ୟକଳାପ ସୂଚାଉଛି।`,
      nurseStation: 'ନର୍ସିଂ କାଉଣ୍ଟର ୨ ଦ୍ୱାରା ପ୍ରମାଣିତ',
    },
    hi: {
      title: 'माई हेल्थ ओवरव्यू',
      subtitle: 'जिला अस्पताल, केंद्रपाड़ा रिकॉर्ड',
      logReading: '+ रीडिंग दर्ज करें',
      bp: 'रक्तचाप (BP)',
      sugar: 'ब्लड शुगर',
      spo2: 'ऑक्सीजन (SpO₂)',
      pulseLabel: 'पल्स / नाड़ी',
      bpm: 'धड़कन/मिनट',
      normal: 'सामान्य',
      optimal: 'उत्कृष्ट',
      borderline: 'मध्यम',
      postMeal: 'भोजन के बाद',
      roomAir: 'सामान्य वायु',
      targetBp: 'लक्ष्य: < 130/80',
      targetSugar: 'लक्ष्य: < 140',
      targetSpo2: 'स्वस्थ: ≥ 95%',
      bpDetailTitle: 'हृदय व रक्तचाप स्थिति',
      bpDetailDesc: `रक्तचाप ${bpSystolic}/${bpDiastolic} mmHg सामान्य सीमा में है। नाड़ी गति ${pulse} BPM नियमित है।`,
      sugarDetailTitle: 'ग्लाइसेमिक व शुगर स्थिति',
      sugarDetailDesc: `भोजन के बाद ब्लड शुगर ${bloodSugar} mg/dL लक्ष्य (< 140) से हल्का अधिक है। मेटफॉर्मिन 500mg सक्रिय है।`,
      spo2DetailTitle: 'फेफड़े व ऑक्सीजन स्थिति',
      spo2DetailDesc: `ऑक्सीजन स्तर ${oxygenSaturation}% उत्कृष्ट फेफड़े की कार्यक्षमता व श्वसन स्वास्थ्य दर्शाता है।`,
      nurseStation: 'ओपीडी नर्स काउंटर 2 द्वारा सत्यापित',
    },
  }[language] || {
    title: 'My Health Overview',
    subtitle: 'Recorded at District Hospital, Kendrapara',
    logReading: '+ Log Reading',
    bp: 'Blood Pressure',
    sugar: 'Blood Sugar',
    spo2: 'Oxygen Saturation',
    pulseLabel: 'Pulse',
    bpm: 'BPM',
    normal: 'Normal',
    optimal: 'Optimal',
    borderline: 'Borderline',
    postMeal: 'Post-Meal',
    roomAir: 'Room Air',
    targetBp: 'Goal: < 130/80',
    targetSugar: 'Goal: < 140',
    targetSpo2: 'Healthy: ≥ 95%',
    bpDetailTitle: 'Cardiovascular & Pulse Status',
    bpDetailDesc: `Blood pressure ${bpSystolic}/${bpDiastolic} mmHg is in the optimal range. Resting pulse is regular at ${pulse} BPM.`,
    sugarDetailTitle: 'Metabolic & Glycemic Status',
    sugarDetailDesc: `Blood glucose ${bloodSugar} mg/dL is slightly above the post-meal goal (< 140 mg/dL). Morning Metformin 500mg active.`,
    spo2DetailTitle: 'Pulmonary & Respiratory Saturation',
    spo2DetailDesc: `SpO₂ at ${oxygenSaturation}% on room air indicates excellent lung oxygen transfer and normal breathing mechanics.`,
    nurseStation: 'Verified by Kendrapara OPD Nurse Counter 2',
  };

  return (
    <div className="w-full bg-white rounded-3xl p-5 border border-[#E4EAF2] shadow-xs space-y-4 transition-all">
      {/* Header Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center">
            <Activity size={16} />
          </div>
          <div>
            <h3 className="text-[17px] font-bold text-[#172B45] tracking-tight leading-tight">
              {t.title}
            </h3>
            <p className="text-[10px] text-[#64748B] font-medium hidden sm:block">
              {t.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-[#64748B] hidden xs:inline">
            {lastUpdated}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onLogClick) onLogClick();
              else if (onCardClick) onCardClick();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EAF3FF] text-[#2878C7] hover:bg-blue-100/80 text-[11px] font-bold transition-all border border-[#BFDBFE]"
          >
            <Plus size={12} strokeWidth={2.5} />
            <span>{t.logReading}</span>
          </button>
        </div>
      </div>

      {/* 3 Domain-Specific Creative Vital Cards in Responsive Grid */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {/* ================================================================== */}
        {/* SECTION 1: CARDIOVASCULAR (BLOOD PRESSURE + PULSE 74 BPM)          */}
        {/* ================================================================== */}
        <div
          onClick={() => setSelectedVital('BP')}
          className={`rounded-2xl p-3 flex flex-col justify-between cursor-pointer transition-all relative ${
            selectedVital === 'BP'
              ? 'bg-[#F0F7FF] border-2 border-[#2878C7] shadow-xs ring-2 ring-[#2878C7]/15'
              : 'bg-[#F0F7FF]/60 border border-[#BFDBFE]/60 hover:bg-[#F0F7FF] hover:border-[#2878C7]/40'
          }`}
        >
          {/* Header: Icon + Name + Normal Pill */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded-md bg-blue-100 text-[#2878C7] flex items-center justify-center">
                  <Heart size={12} className="fill-[#2878C7]" />
                </div>
                <span className="text-[11px] font-bold text-[#172B45] truncate">
                  {t.bp}
                </span>
              </div>
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0] text-[9px] font-bold">
                <CheckCircle2 size={9} />
                {t.normal}
              </span>
            </div>

            {/* Main Value Display */}
            <div className="pt-1">
              <span className="text-[19px] sm:text-[21px] font-black text-[#172B45] tracking-tight leading-none">
                {bpSystolic}/{bpDiastolic}
              </span>
              <span className="text-[10px] text-[#64748B] font-semibold ml-1">
                mmHg
              </span>
            </div>
          </div>

          {/* Differentiated Visual 1: Dual Systolic/Diastolic Ratio Bars */}
          <div className="mt-2.5 space-y-1">
            <div className="space-y-0.5">
              <div className="flex justify-between text-[9px] font-bold text-[#64748B]">
                <span>SYS {bpSystolic}</span>
                <span className="text-[#2878C7]">DIA {bpDiastolic}</span>
              </div>
              <div className="w-full bg-slate-200/70 h-1.5 rounded-full overflow-hidden flex">
                <div
                  className="bg-[#2878C7] h-full rounded-l-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (bpSystolic / 180) * 100)}%` }}
                />
                <div
                  className="bg-[#38BDF8] h-full rounded-r-full transition-all duration-500 opacity-80"
                  style={{ width: `${Math.min(100, (bpDiastolic / 120) * 100)}%` }}
                />
              </div>
            </div>

            {/* Companion Vitals Metric: Resting Pulse (74 BPM) */}
            <div className="flex items-center justify-between text-[10px] pt-1 text-[#172B45] font-semibold border-t border-blue-200/50">
              <span className="flex items-center gap-1 text-[#64748B]">
                <Activity size={10} className="text-[#E11D48]" />
                {t.pulseLabel}:
              </span>
              <span className="font-extrabold text-[#172B45]">
                {pulse} <span className="text-[9px] font-normal text-[#64748B]">{t.bpm}</span>
              </span>
            </div>
          </div>
        </div>

        {/* ================================================================== */}
        {/* SECTION 2: METABOLIC (BLOOD SUGAR + ZONE METER)                   */}
        {/* ================================================================== */}
        <div
          onClick={() => setSelectedVital('SUGAR')}
          className={`rounded-2xl p-3 flex flex-col justify-between cursor-pointer transition-all relative ${
            selectedVital === 'SUGAR'
              ? 'bg-[#FFFBEB] border-2 border-[#F59E0B] shadow-xs ring-2 ring-[#F59E0B]/15'
              : 'bg-[#FFFBEB]/60 border border-[#FDE68A]/60 hover:bg-[#FFFBEB] hover:border-[#F59E0B]/40'
          }`}
        >
          {/* Header: Icon + Name + Borderline Pill */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded-md bg-amber-100 text-[#F59E0B] flex items-center justify-center">
                  <Droplet size={12} className="fill-[#F59E0B]" />
                </div>
                <span className="text-[11px] font-bold text-[#172B45] truncate">
                  {t.sugar}
                </span>
              </div>
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] text-[9px] font-bold">
                <AlertTriangle size={9} />
                {t.borderline}
              </span>
            </div>

            {/* Main Value Display */}
            <div className="pt-1">
              <span className="text-[19px] sm:text-[21px] font-black text-[#172B45] tracking-tight leading-none">
                {bloodSugar}
              </span>
              <span className="text-[10px] text-[#64748B] font-semibold ml-1">
                mg/dL
              </span>
            </div>
          </div>

          {/* Differentiated Visual 2: Metabolic Range Spectrum Meter with Indicator Pin */}
          <div className="mt-2.5 space-y-1">
            <div className="space-y-0.5">
              <div className="flex justify-between text-[9px] font-bold text-[#64748B]">
                <span>70</span>
                <span className="text-emerald-700">140 (Goal)</span>
                <span>200+</span>
              </div>
              {/* Spectrum bar: Low (blue) -> Normal (green) -> High (amber) */}
              <div className="w-full h-1.5 rounded-full bg-gradient-to-r from-blue-300 via-emerald-400 to-amber-400 relative">
                {/* Pointer Pin for 142 mg/dL */}
                <div
                  className="absolute -top-1 w-2 h-3.5 bg-amber-700 rounded-xs shadow-xs border border-white"
                  style={{ left: `${Math.min(92, Math.max(8, ((bloodSugar - 70) / 130) * 100))}%` }}
                />
              </div>
            </div>

            {/* Context Tag: Post-Meal */}
            <div className="flex items-center justify-between text-[10px] pt-1 text-[#172B45] font-semibold border-t border-amber-200/50">
              <span className="text-[#64748B]">{t.postMeal}:</span>
              <span className="text-amber-900 font-bold text-[9.5px]">
                {t.targetSugar}
              </span>
            </div>
          </div>
        </div>

        {/* ================================================================== */}
        {/* SECTION 3: PULMONARY (OXYGEN SPO2 + PLETHYSMOGRAPH / ROOM AIR)     */}
        {/* ================================================================== */}
        <div
          onClick={() => setSelectedVital('SPO2')}
          className={`rounded-2xl p-3 flex flex-col justify-between cursor-pointer transition-all relative ${
            selectedVital === 'SPO2'
              ? 'bg-[#ECFEFF] border-2 border-[#06B6D4] shadow-xs ring-2 ring-[#06B6D4]/15'
              : 'bg-[#ECFEFF]/60 border border-[#A5F3FC]/60 hover:bg-[#ECFEFF] hover:border-[#06B6D4]/40'
          }`}
        >
          {/* Header: Icon + Name + Optimal Pill */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded-md bg-cyan-100 text-[#06B6D4] flex items-center justify-center font-black text-[9px]">
                  O₂
                </div>
                <span className="text-[11px] font-bold text-[#172B45] truncate">
                  {t.spo2}
                </span>
              </div>
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0] text-[9px] font-bold">
                <CheckCircle2 size={9} />
                {t.optimal}
              </span>
            </div>

            {/* Main Value Display */}
            <div className="pt-1">
              <span className="text-[19px] sm:text-[21px] font-black text-[#172B45] tracking-tight leading-none">
                {oxygenSaturation}%
              </span>
              <span className="text-[10px] text-[#64748B] font-semibold ml-1">
                SpO₂
              </span>
            </div>
          </div>

          {/* Differentiated Visual 3: Authentic Pulse Oximeter Plethysmograph Wave */}
          <div className="mt-2.5 space-y-1">
            <div className="w-full h-4 relative overflow-hidden">
              <svg viewBox="0 0 100 24" className="w-full h-full" fill="none">
                <path
                  d="M 0 16 L 20 16 L 25 4 L 30 18 L 35 12 L 40 16 L 60 16 L 65 4 L 70 18 L 75 12 L 80 16 L 100 16"
                  stroke="#06B6D4"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Context Tag: Room Air */}
            <div className="flex items-center justify-between text-[10px] pt-1 text-[#172B45] font-semibold border-t border-cyan-200/50">
              <span className="flex items-center gap-1 text-[#64748B]">
                <Wind size={10} className="text-[#06B6D4]" />
                {t.roomAir}:
              </span>
              <span className="text-cyan-900 font-bold text-[9.5px]">
                {t.targetSpo2}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* CREATIVE INLINE INSIGHT STRIP: EXPANDS BASED ON SELECTED VITAL CARD  */}
      {/* ==================================================================== */}
      <div className="rounded-2xl p-3.5 bg-gradient-to-r from-slate-50 to-[#F5F7FB] border border-[#E4EAF2] space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            {/* Visual Icon Badge */}
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-2xs mt-0.5 ${
                selectedVital === 'BP'
                  ? 'bg-blue-100 text-[#2878C7]'
                  : selectedVital === 'SUGAR'
                  ? 'bg-amber-100 text-[#F59E0B]'
                  : 'bg-cyan-100 text-[#06B6D4]'
              }`}
            >
              {selectedVital === 'BP' && <Heart size={16} className="fill-current" />}
              {selectedVital === 'SUGAR' && <Droplet size={16} className="fill-current" />}
              {selectedVital === 'SPO2' && <Wind size={16} />}
            </div>

            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-bold text-[#172B45]">
                  {selectedVital === 'BP' && t.bpDetailTitle}
                  {selectedVital === 'SUGAR' && t.sugarDetailTitle}
                  {selectedVital === 'SPO2' && t.spo2DetailTitle}
                </h4>
                <span className="px-2 py-0.2 rounded-full bg-white border border-[#E4EAF2] text-[10px] font-semibold text-[#64748B]">
                  {selectedVital === 'BP' && `${t.targetBp} mmHg`}
                  {selectedVital === 'SUGAR' && `${t.targetSugar} mg/dL`}
                  {selectedVital === 'SPO2' && t.targetSpo2}
                </span>
              </div>

              <p className="text-[11px] text-[#64748B] leading-relaxed">
                {selectedVital === 'BP' && t.bpDetailDesc}
                {selectedVital === 'SUGAR' && t.sugarDetailDesc}
                {selectedVital === 'SPO2' && t.spo2DetailDesc}
              </p>
            </div>
          </div>

          {/* Quick Action: Log Reading */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onLogClick) onLogClick();
              else if (onCardClick) onCardClick();
            }}
            className="px-2.5 py-1 rounded-xl bg-white border border-[#CBD5E1] hover:border-blue-400 text-xs font-bold text-[#172B45] hover:text-[#2878C7] transition-all active:scale-95 shadow-2xs shrink-0 flex items-center gap-1"
          >
            <span>Update</span>
            <ChevronRight size={13} />
          </button>
        </div>

        {/* Verification Footer Note */}
        <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-[#64748B]">
          <span className="flex items-center gap-1">
            <ShieldCheck size={12} className="text-emerald-600" />
            {t.nurseStation}
          </span>
          <span>{lastUpdated}</span>
        </div>
      </div>
    </div>
  );
};
