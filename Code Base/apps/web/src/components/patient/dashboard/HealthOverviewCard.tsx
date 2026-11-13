import React, { useState } from 'react';
import { 
  Activity, 
  Heart, 
  Droplet, 
  Wind, 
  ChevronRight, 
  CheckCircle2, 
  AlertTriangle, 
  AlertCircle,
  Plus, 
  ShieldCheck 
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
  // Selected vital card for inline clinical insight expansion
  const [selectedVital, setSelectedVital] = useState<SelectedVitalType>('SUGAR');

  const t = {
    en: {
      title: 'My Health Overview',
      subtitle: 'District Hospital Kendrapara',
      logReading: 'Log Reading',
      bp: 'Blood Pressure',
      bpShort: 'BP',
      sugar: 'Blood Sugar',
      sugarShort: 'Sugar',
      spo2: 'Oxygen',
      spo2Short: 'SpO₂',
      pulseLabel: 'Pulse',
      bpm: 'BPM',
      normal: 'Normal',
      optimal: 'Optimal',
      borderline: 'Borderline',
      low: 'Low',
      high: 'High',
      critical: 'Critical',
      hypoAlert: 'Low (Hypo)',
      postMeal: 'Post-Meal',
      roomAir: 'Room Air',
      targetBp: 'Goal: < 130/80',
      targetSugar: 'Goal: < 140',
      targetSugarShort: 'Target < 140',
      targetSpo2: 'Goal: ≥ 95%',
      // Detailed insights
      bpDetailTitle: 'Cardiovascular & Pulse Status',
      bpDetailTitleCrisis: 'Hypertensive Emergency Alert',
      bpDetailTitleHigh: 'Elevated Blood Pressure Alert',
      sugarDetailTitle: 'Metabolic & Glycemic Status',
      sugarDetailTitleHigh: 'Hyperglycemia / High Sugar Alert',
      sugarDetailTitleHypo: 'Acute Hypoglycemia Alert',
      spo2DetailTitle: 'Pulmonary & Oxygen Saturation',
      spo2DetailTitleLow: 'Mild Hypoxemia / Oxygen Alert',
      spo2DetailTitleCritical: 'Pulmonary Oxygen Emergency',
      nurseStation: 'Verified • Kendrapara OPD Counter 2',
      updateBtn: 'Update',
    },
    or: {
      title: 'ମୋର ସ୍ୱାସ୍ଥ୍ୟ ସମୀକ୍ଷା',
      subtitle: 'କେନ୍ଦ୍ରାପଡ଼ା ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ',
      logReading: 'ରିଡିଙ୍ଗ୍ ଲେଖନ୍ତୁ',
      bp: 'ରକ୍ତଚାପ (BP)',
      bpShort: 'BP',
      sugar: 'ରକ୍ତ ଶର୍କରା',
      sugarShort: 'ଶର୍କରା',
      spo2: 'ଅମ୍ଳଜାନ (SpO₂)',
      spo2Short: 'SpO₂',
      pulseLabel: 'ନାଡ଼ି',
      bpm: 'BPM',
      normal: 'ସ୍ୱାଭାବିକ',
      optimal: 'ଉତ୍ତମ',
      borderline: 'ସାମାନ୍ୟ',
      low: 'କମ୍',
      high: 'ଅଧିକ',
      critical: 'ସଙ୍କଟାପନ୍ନ',
      hypoAlert: 'ଖୁବ୍ କମ୍',
      postMeal: 'ଖାଇବା ପରେ',
      roomAir: 'ବାୟୁମଣ୍ଡଳ',
      targetBp: 'ଲକ୍ଷ୍ୟ: < ୧୩୦/୮୦',
      targetSugar: 'ଲକ୍ଷ୍ୟ: < ୧୪୦',
      targetSugarShort: 'ଲକ୍ଷ୍ୟ < ୧୪୦',
      targetSpo2: 'ଲକ୍ଷ୍ୟ: ≥ ୯୫%',
      bpDetailTitle: 'ହୃଦୟ ଓ ରକ୍ତଚାପ ସ୍ଥିତି',
      bpDetailTitleCrisis: 'ରକ୍ତଚାପ ଜରୁରୀକାଳୀନ ସତର୍କତା',
      bpDetailTitleHigh: 'ଉଚ୍ଚ ରକ୍ତଚାପ ସତର୍କତା',
      sugarDetailTitle: 'ରକ୍ତ ଶର୍କରା ଓ ମଧୁମେହ ସ୍ଥିତି',
      sugarDetailTitleHigh: 'ଅତ୍ୟଧିକ ଶର୍କରା ସତର୍କତା',
      sugarDetailTitleHypo: 'ଅତ୍ୟନ୍ତ କମ୍ ଶର୍କରା ସତର୍କତା',
      spo2DetailTitle: 'ଫୁସଫୁସ୍ ଓ ଅମ୍ଳଜାନ ସ୍ଥିତି',
      spo2DetailTitleLow: 'ଅମ୍ଳଜାନ ସାମାନ୍ୟ କମ୍',
      spo2DetailTitleCritical: 'ଅମ୍ଳଜାନ ସଙ୍କଟାପନ୍ନ ସ୍ଥିତି',
      nurseStation: 'ପ୍ରମାଣିତ • କେନ୍ଦ୍ରାପଡ଼ା OPD କାଉଣ୍ଟର ୨',
      updateBtn: 'ଅଦ୍ୟତନ',
    },
    hi: {
      title: 'माई हेल्थ ओवरव्यू',
      subtitle: 'जिला अस्पताल, केंद्रपाड़ा रिकॉर्ड',
      logReading: 'रीडिंग दर्ज करें',
      bp: 'रक्तचाप (BP)',
      bpShort: 'BP',
      sugar: 'ब्लड शुगर',
      sugarShort: 'शुगर',
      spo2: 'ऑक्सीजन (SpO₂)',
      spo2Short: 'SpO₂',
      pulseLabel: 'पल्स',
      bpm: 'BPM',
      normal: 'सामान्य',
      optimal: 'उत्कृष्ट',
      borderline: 'मध्यम',
      low: 'कम',
      high: 'अधिक',
      critical: 'गंभीर',
      hypoAlert: 'अति न्यून',
      postMeal: 'भोजन पश्चात',
      roomAir: 'सामान्य वायु',
      targetBp: 'लक्ष्य: < 130/80',
      targetSugar: 'लक्ष्य: < 140',
      targetSugarShort: 'लक्ष्य < 140',
      targetSpo2: 'लक्ष्य: ≥ 95%',
      bpDetailTitle: 'हृदय व रक्तचाप स्थिति',
      bpDetailTitleCrisis: 'रक्तचाप आपातकालीन चेतावनी',
      bpDetailTitleHigh: 'उच्च रक्तचाप चेतावनी',
      sugarDetailTitle: 'ग्लाइसेमिक व शुगर स्थिति',
      sugarDetailTitleHigh: 'उच्च रक्त शर्करा चेतावनी',
      sugarDetailTitleHypo: 'अति न्यून शर्करा चेतावनी',
      spo2DetailTitle: 'फेफड़े व ऑक्सीजन स्थिति',
      spo2DetailTitleLow: 'ऑक्सीजन सामान्य से कम',
      spo2DetailTitleCritical: 'श्वसन व ऑक्सीजन आपात स्थिति',
      nurseStation: 'सत्यापित • केंद्रपाड़ा ओपीडी काउंटर 2',
      updateBtn: 'बदलें',
    },
  }[language] || {
    title: 'My Health Overview',
    subtitle: 'District Hospital Kendrapara',
    logReading: 'Log Reading',
    bp: 'Blood Pressure',
    bpShort: 'BP',
    sugar: 'Blood Sugar',
    sugarShort: 'Sugar',
    spo2: 'Oxygen',
    spo2Short: 'SpO₂',
    pulseLabel: 'Pulse',
    bpm: 'BPM',
    normal: 'Normal',
    optimal: 'Optimal',
    borderline: 'Borderline',
    low: 'Low',
    high: 'High',
    critical: 'Critical',
    hypoAlert: 'Low (Hypo)',
    postMeal: 'Post-Meal',
    roomAir: 'Room Air',
    targetBp: 'Goal: < 130/80',
    targetSugar: 'Goal: < 140',
    targetSugarShort: 'Target < 140',
    targetSpo2: 'Goal: ≥ 95%',
    bpDetailTitle: 'Cardiovascular & Pulse Status',
    bpDetailTitleCrisis: 'Hypertensive Emergency Alert',
    bpDetailTitleHigh: 'Elevated Blood Pressure Alert',
    sugarDetailTitle: 'Metabolic & Glycemic Status',
    sugarDetailTitleHigh: 'Hyperglycemia / High Sugar Alert',
    sugarDetailTitleHypo: 'Acute Hypoglycemia Alert',
    spo2DetailTitle: 'Pulmonary & Oxygen Saturation',
    spo2DetailTitleLow: 'Mild Hypoxemia / Oxygen Alert',
    spo2DetailTitleCritical: 'Pulmonary Oxygen Emergency',
    nurseStation: 'Verified • Kendrapara OPD Counter 2',
    updateBtn: 'Update',
  };

  // Safe percentage calculation for sugar indicator (scale 70 - 200)
  const sugarPercent = Math.min(92, Math.max(8, ((bloodSugar - 70) / 130) * 100));

  // SpO2 clinical classification
  const getSpo2Status = (val: number): 'OPTIMAL' | 'LOW' | 'CRITICAL' => {
    if (val >= 95) return 'OPTIMAL';
    if (val >= 90) return 'LOW';
    return 'CRITICAL';
  };
  const spo2Status = getSpo2Status(oxygenSaturation);

  // Blood Pressure clinical classification
  const getBpStatus = (sys: number, dia: number): 'NORMAL' | 'BORDERLINE' | 'HIGH' | 'CRITICAL' | 'LOW' => {
    if (sys >= 180 || dia >= 110) return 'CRITICAL';
    if (sys >= 140 || dia >= 90) return 'HIGH';
    if (sys >= 130 || dia >= 85) return 'BORDERLINE';
    if (sys < 90 || dia < 60) return 'LOW';
    return 'NORMAL';
  };
  const bpStatus = getBpStatus(bpSystolic, bpDiastolic);

  // Blood Sugar clinical classification (Post-Meal / Random)
  const getSugarStatus = (val: number): 'NORMAL' | 'BORDERLINE' | 'HIGH' | 'LOW' => {
    if (val < 70) return 'LOW';
    if (val <= 140) return 'NORMAL';
    if (val <= 199) return 'BORDERLINE';
    return 'HIGH';
  };
  const sugarStatus = getSugarStatus(bloodSugar);

  // Dynamic descriptions
  const getSpo2Desc = () => {
    if (spo2Status === 'CRITICAL') {
      if (language === 'or') return `ଜରୁରୀ ସୂଚନା: ଅମ୍ଳଜାନ ସ୍ତର ${oxygenSaturation}% ଅତି ସଙ୍କଟଜନକ ଅଟେ। ତୁରନ୍ତ ଡାକ୍ତରଖାନା (ଜରୁରୀକାଳୀନ କକ୍ଷ) ଯାଇ ଅକ୍ସିଜେନ୍ ନେବା ନିତାନ୍ତ ଆବଶ୍ୟକ।`;
      if (language === 'hi') return `गंभीर आपात चेतावनी: ऑक्सीजन स्तर ${oxygenSaturation}% अति गंभीर है। तुरंत आपातकालीन कक्ष में ऑक्सीजन व चिकित्सीय सहायता लें।`;
      return `CRITICAL EMERGENCY ALERT: SpO₂ of ${oxygenSaturation}% indicates severe hypoxia. Immediate supplemental oxygen therapy and emergency room evaluation is urgently required.`;
    }
    if (spo2Status === 'LOW') {
      if (language === 'or') return `ଅମ୍ଳଜାନ ସ୍ତର ${oxygenSaturation}% ସ୍ୱାଭାବିକ ଲକ୍ଷ୍ୟ (≥ ୯୫%) ଠାରୁ କମ୍ ଅଛି। ଶ୍ୱାସକ୍ରିୟା ଉପରେ ନଜର ରଖନ୍ତୁ ଓ ଡାକ୍ତରଙ୍କ ପରାମର୍ଶ ନିଅନ୍ତୁ।`;
      if (language === 'hi') return `ऑक्सीजन स्तर ${oxygenSaturation}% सामान्य लक्ष्य (≥ 95%) से कम है। सांस लेने में तकलीफ होने पर तुरंत चिकित्सीय परामर्श लें।`;
      return `Oxygen saturation ${oxygenSaturation}% on room air is below optimal threshold (≥ 95%). Patient may require supplemental oxygen or clinical evaluation if dyspnea occurs.`;
    }
    if (language === 'or') return `ଅମ୍ଳଜାନ ସ୍ତର ${oxygenSaturation}% ଉତ୍ତମ ଶ୍ୱାସକ୍ରିୟା ଓ ସୁସ୍ଥ ଫୁସଫୁସ୍ କାର୍ଯ୍ୟକଳାପ ସୂଚାଉଛି।`;
    if (language === 'hi') return `ऑक्सीजन स्तर ${oxygenSaturation}% उत्कृष्ट फेफड़े की कार्यक्षमता व श्वसन स्वास्थ्य दर्शाता है।`;
    return `SpO₂ at ${oxygenSaturation}% on room air indicates excellent lung oxygen transfer and normal breathing mechanics.`;
  };

  const getBpDesc = () => {
    if (bpStatus === 'CRITICAL') {
      if (language === 'or') return `ସଙ୍କଟାପନ୍ନ ସୂଚନା: ରକ୍ତଚାପ ${bpSystolic}/${bpDiastolic} mmHg ଅତ୍ୟଧିକ ବିପଜ୍ଜନକ ସ୍ତରରେ ଅଛି। ତୁରନ୍ତ ଜରୁରୀକାଳୀନ ଚିକିତ୍ସା ନିଅନ୍ତୁ।`;
      if (language === 'hi') return `गंभीर चेतावनी: रक्तचाप ${bpSystolic}/${bpDiastolic} mmHg अति गंभीर स्तर पर है। तुरंत आपातकालीन उपचार लें।`;
      return `CRITICAL ALERT: Blood pressure ${bpSystolic}/${bpDiastolic} mmHg is in hypertensive crisis range (>180/>110). Immediate emergency medical evaluation required.`;
    }
    if (bpStatus === 'HIGH') {
      if (language === 'or') return `ରକ୍ତଚାପ ${bpSystolic}/${bpDiastolic} mmHg ଉଚ୍ଚ ପରିସରରେ ଅଛି। ଔଷଧ ସେବନ ଓ ଡାକ୍ତରଙ୍କ ପରାମର୍ଶ ନିଅନ୍ତୁ।`;
      if (language === 'hi') return `रक्तचाप ${bpSystolic}/${bpDiastolic} mmHg उच्च स्तर पर है। नियमित दवा व डॉक्टर से जांच कराएं।`;
      return `Blood pressure ${bpSystolic}/${bpDiastolic} mmHg indicates Stage 2 Hypertension. Prompt doctor review and medication adjustment advised.`;
    }
    if (bpStatus === 'BORDERLINE') {
      if (language === 'or') return `ରକ୍ତଚାପ ${bpSystolic}/${bpDiastolic} mmHg ସାମାନ୍ୟ ଅଧିକ ଅଛି। ଲୁଣ କମ୍ ଖାଆନ୍ତୁ ଓ ନିୟମିତ ମାପ କରନ୍ତୁ।`;
      if (language === 'hi') return `रक्तचाप ${bpSystolic}/${bpDiastolic} mmHg सामान्य से हल्का अधिक है। नमक कम करें और निगरानी रखें।`;
      return `Blood pressure ${bpSystolic}/${bpDiastolic} mmHg is elevated above normal target (< 130/80 mmHg). Monitor salt intake and rest.`;
    }
    if (bpStatus === 'LOW') {
      if (language === 'or') return `ରକ୍ତଚାପ ${bpSystolic}/${bpDiastolic} mmHg ସାମାନ୍ୟ କମ୍ ଅଛି। ପର୍ଯ୍ୟାପ୍ତ ପାଣି ଓ ଓଆରଏସ୍ ପିଅନ୍ତୁ।`;
      if (language === 'hi') return `रक्तचाप ${bpSystolic}/${bpDiastolic} mmHg सामान्य से कम है। पर्याप्त जल व ओआरएस लें।`;
      return `Blood pressure ${bpSystolic}/${bpDiastolic} mmHg is lower than standard range. Ensure adequate hydration and rest.`;
    }
    if (language === 'or') return `ରକ୍ତଚାପ ${bpSystolic}/${bpDiastolic} mmHg ସ୍ୱାଭାବିକ ପରିସରରେ ଅଛି। ନାଡ଼ି ସ୍ପନ୍ଦନ ନିୟମିତ ${pulse} BPM ଅଛି।`;
    if (language === 'hi') return `रक्तचाप ${bpSystolic}/${bpDiastolic} mmHg सामान्य सीमा में है। नाड़ी गति ${pulse} BPM नियमित है।`;
    return `Blood pressure ${bpSystolic}/${bpDiastolic} mmHg is in the optimal range. Resting pulse is regular at ${pulse} BPM.`;
  };

  const getSugarDesc = () => {
    if (sugarStatus === 'HIGH') {
      if (language === 'or') return `ରକ୍ତ ଶର୍କରା ${bloodSugar} mg/dL ଅତ୍ୟଧିକ ଅଛି। ମଧୁମେହ ଔଷଧ ଓ ଡାକ୍ତରୀ ପରାମର୍ଶ ତୁରନ୍ତ ନିଅନ୍ତୁ।`;
      if (language === 'hi') return `ब्लड शुगर ${bloodSugar} mg/dL काफी अधिक है। डॉक्टर से परामर्श व दवा की समीक्षा कराएं।`;
      return `Post-meal glucose ${bloodSugar} mg/dL is high (above 200 mg/dL). Adherence to prescribed antidiabetic therapy and clinical review recommended.`;
    }
    if (sugarStatus === 'LOW') {
      if (language === 'or') return `ଜରୁରୀ ସୂଚନା: ରକ୍ତ ଶର୍କରା ${bloodSugar} mg/dL ଖୁବ୍ କମ୍ (ହାଇପୋଗ୍ଲାଇସେମିଆ)। ତୁରନ୍ତ ମିଠା ବା ଗ୍ଲୁକୋଜ୍ ପାଣି ପିଅନ୍ତୁ।`;
      if (language === 'hi') return `आपात चेतावनी: ब्लड शुगर ${bloodSugar} mg/dL अति न्यून (हाइपोग्लाइसीमिया) है। तुरंत मीठा या ग्लूकोज लें।`;
      return `ACUTE ALERT: Blood glucose ${bloodSugar} mg/dL indicates hypoglycemia (< 70 mg/dL). Consume fast-acting sugar or fruit juice immediately.`;
    }
    if (sugarStatus === 'BORDERLINE') {
      if (language === 'or') return `ଖାଇବା ପରେ ରକ୍ତ ଶର୍କରା ${bloodSugar} mg/dL ସାମାନ୍ୟ ଅଧିକ ଅଛି (< ୧୪୦)। ମେଟଫର୍ମିନ୍ ସକ୍ରିୟ।`;
      if (language === 'hi') return `भोजन उपरांत ब्लड शुगर ${bloodSugar} mg/dL लक्ष्य (< 140) से हल्का अधिक है। मेटफॉर्मिन सक्रिय है।`;
      return `Post-meal glucose ${bloodSugar} mg/dL is slightly above post-meal target (< 140 mg/dL). Morning Metformin active.`;
    }
    if (language === 'or') return `ଖାଇବା ପରେ ରକ୍ତ ଶର୍କରା ${bloodSugar} mg/dL ସୁସ୍ଥ ପରିସରରେ ଅଛି (< ୧୪୦)। ମେଟଫର୍ମିନ୍ ସକ୍ରିୟ।`;
    if (language === 'hi') return `भोजन उपरांत ब्लड शुगर ${bloodSugar} mg/dL सामान्य लक्ष्य (< 140) के भीतर है। मेटफॉर्मिन सक्रिय है।`;
    return `Post-meal glucose ${bloodSugar} mg/dL is within healthy target (< 140 mg/dL). Morning Metformin active.`;
  };

  const getSelectedTitle = () => {
    if (selectedVital === 'BP') {
      if (bpStatus === 'CRITICAL') return t.bpDetailTitleCrisis;
      if (bpStatus === 'HIGH') return t.bpDetailTitleHigh;
      return t.bpDetailTitle;
    }
    if (selectedVital === 'SUGAR') {
      if (sugarStatus === 'HIGH') return t.sugarDetailTitleHigh;
      if (sugarStatus === 'LOW') return t.sugarDetailTitleHypo;
      return t.sugarDetailTitle;
    }
    if (spo2Status === 'CRITICAL') return t.spo2DetailTitleCritical;
    if (spo2Status === 'LOW') return t.spo2DetailTitleLow;
    return t.spo2DetailTitle;
  };

  return (
    <div className="w-full bg-white rounded-3xl p-3.5 sm:p-5 border border-[#E4EAF2] shadow-xs space-y-3.5 transition-all overflow-hidden">
      {/* ==================================================================== */}
      {/* 1. HEADER ROW: PROPORTIONATE & CLEAN                                 */}
      {/* ==================================================================== */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center shrink-0 shadow-2xs">
            <Activity size={16} />
          </div>
          <div className="min-w-0">
            <h3 className="text-[16px] sm:text-[17px] font-bold text-[#172B45] tracking-tight leading-tight truncate">
              {t.title}
            </h3>
            <p className="text-[10px] sm:text-[11px] text-[#64748B] font-medium leading-none mt-0.5 truncate hidden sm:block">
              {t.subtitle}
            </p>
          </div>
        </div>

        {/* Clean "+ Log Reading" Pill Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (onLogClick) onLogClick();
            else if (onCardClick) onCardClick();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF3FF] hover:bg-blue-100 text-[#2878C7] text-xs font-bold border border-[#BFDBFE] transition-all active:scale-95 shadow-2xs shrink-0 cursor-pointer"
        >
          <Plus size={13} strokeWidth={2.8} />
          <span className="whitespace-nowrap">{t.logReading}</span>
        </button>
      </div>

      {/* ==================================================================== */}
      {/* 2. THE 3 BALANCED METRIC CARDS (ZERO TRUNCATION, ZERO COLLISION)     */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5 items-stretch">
        {/* ================================================================== */}
        {/* CARD 1: BLOOD PRESSURE & PULSE                                      */}
        {/* ================================================================== */}
        <div
          onClick={() => setSelectedVital('BP')}
          className={`rounded-2xl p-2 sm:p-2.5 flex flex-col justify-between overflow-hidden cursor-pointer transition-all relative select-none min-h-[156px] sm:min-h-[162px] ${
            selectedVital === 'BP'
              ? bpStatus === 'CRITICAL'
                ? 'bg-red-50/90 border-2 border-red-500 shadow-xs ring-2 ring-red-500/15'
                : bpStatus === 'HIGH' || bpStatus === 'BORDERLINE' || bpStatus === 'LOW'
                ? 'bg-amber-50/90 border-2 border-amber-500 shadow-xs ring-2 ring-amber-500/15'
                : 'bg-[#F0F7FF] border-2 border-[#2878C7] shadow-xs ring-2 ring-[#2878C7]/15'
              : bpStatus === 'CRITICAL'
              ? 'bg-red-50/40 border border-red-200 hover:bg-red-50/70 hover:border-red-400'
              : bpStatus === 'HIGH' || bpStatus === 'BORDERLINE' || bpStatus === 'LOW'
              ? 'bg-amber-50/40 border border-amber-200 hover:bg-amber-50/70 hover:border-amber-400'
              : 'bg-[#F0F7FF]/70 border border-[#BFDBFE]/70 hover:bg-[#F0F7FF] hover:border-[#2878C7]/50'
          }`}
        >
          {/* Top Section: Header, Value, and Dedicated Status Pill */}
          <div className="space-y-1">
            {/* Slot 1: Header Row (Icon + Metric Title + Active Beacon Dot) */}
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <div
                  className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                    bpStatus === 'CRITICAL'
                      ? 'bg-red-100 text-red-600'
                      : bpStatus === 'HIGH' || bpStatus === 'BORDERLINE' || bpStatus === 'LOW'
                      ? 'bg-amber-100 text-amber-600'
                      : 'bg-blue-100 text-[#2878C7]'
                  }`}
                >
                  <Heart size={11} className={bpStatus === 'NORMAL' ? 'fill-[#2878C7]' : ''} />
                </div>
                <span className="text-[12px] font-black text-[#172B45] tracking-tight truncate" title={t.bp}>
                  {t.bpShort}
                </span>
              </div>
              <span className="flex h-2 w-2 relative shrink-0">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    bpStatus === 'CRITICAL'
                      ? 'bg-red-400'
                      : bpStatus === 'HIGH' || bpStatus === 'BORDERLINE' || bpStatus === 'LOW'
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    bpStatus === 'CRITICAL'
                      ? 'bg-red-500'
                      : bpStatus === 'HIGH' || bpStatus === 'BORDERLINE' || bpStatus === 'LOW'
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                />
              </span>
            </div>

            {/* Slot 2: Numerical Value & Unit */}
            <div className="pt-0.5">
              <div className="flex items-baseline gap-1">
                <span
                  className={`text-[19px] sm:text-[21px] font-black tracking-tight leading-none ${
                    bpStatus === 'CRITICAL'
                      ? 'text-red-600'
                      : bpStatus === 'HIGH'
                      ? 'text-orange-700'
                      : 'text-[#172B45]'
                  }`}
                >
                  {bpSystolic}/{bpDiastolic}
                </span>
                <span className="text-[9.5px] font-bold text-[#64748B] lowercase leading-none">
                  mmHg
                </span>
              </div>
            </div>

            {/* Slot 3: Dedicated Clinical Status Pill (Full Width, Zero Collision) */}
            <div>
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[8.5px] font-extrabold leading-none ${
                  bpStatus === 'CRITICAL'
                    ? 'bg-red-100 text-red-700 border border-red-300'
                    : bpStatus === 'HIGH'
                    ? 'bg-orange-100 text-orange-800 border border-orange-300'
                    : bpStatus === 'BORDERLINE' || bpStatus === 'LOW'
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0]'
                }`}
              >
                {bpStatus === 'CRITICAL' ? (
                  <AlertCircle size={8} className="text-red-600" />
                ) : bpStatus === 'HIGH' || bpStatus === 'BORDERLINE' || bpStatus === 'LOW' ? (
                  <AlertTriangle size={8} className="text-amber-600" />
                ) : (
                  <CheckCircle2 size={8} />
                )}
                <span>
                  {bpStatus === 'CRITICAL'
                    ? t.critical
                    : bpStatus === 'HIGH'
                    ? t.high
                    : bpStatus === 'BORDERLINE'
                    ? t.borderline
                    : bpStatus === 'LOW'
                    ? t.low
                    : t.normal}
                </span>
              </span>
            </div>
          </div>

          {/* Slot 4: Domain-Specific Visualization (Systolic/Diastolic Ratio Bar) */}
          <div className="space-y-1 py-1">
            <div className="flex justify-between items-center text-[8.5px] font-bold text-[#64748B] leading-none">
              <span className={bpSystolic >= 140 ? 'text-red-600 font-extrabold' : ''}>SYS {bpSystolic}</span>
              <span className={bpDiastolic >= 90 ? 'text-red-600 font-extrabold' : 'text-[#2878C7]'}>DIA {bpDiastolic}</span>
            </div>
            <div className="w-full bg-slate-200/80 h-1.5 rounded-full overflow-hidden flex shadow-2xs">
              <div
                className={`h-full rounded-l-full transition-all duration-500 ${
                  bpSystolic >= 140 ? 'bg-red-500' : 'bg-[#2878C7]'
                }`}
                style={{ width: `${Math.min(100, (bpSystolic / 180) * 100)}%` }}
              />
              <div
                className={`h-full rounded-r-full transition-all duration-500 ${
                  bpDiastolic >= 90 ? 'bg-red-400' : 'bg-[#38BDF8]'
                }`}
                style={{ width: `${Math.min(100, (bpDiastolic / 120) * 100)}%` }}
              />
            </div>
          </div>

          {/* Slot 5: Bottom Metadata Row (Single Line, Never Wraps) */}
          <div className="flex items-center justify-between text-[9px] pt-1.5 border-t border-blue-200/60 leading-none">
            <span className="flex items-center gap-1 text-[#64748B] font-medium truncate">
              <Heart size={8.5} className="text-[#E11D48] fill-[#E11D48] shrink-0" />
              <span>{t.pulseLabel}:</span>
              <span className="font-extrabold text-[#172B45]">{pulse}</span>
            </span>
            <span className="text-[8px] font-bold text-[#64748B]">{t.bpm}</span>
          </div>
        </div>

        {/* ================================================================== */}
        {/* CARD 2: BLOOD SUGAR (CLEAN GLYCEMIC TARGET TRACK)                  */}
        {/* ================================================================== */}
        <div
          onClick={() => setSelectedVital('SUGAR')}
          className={`rounded-2xl p-2 sm:p-2.5 flex flex-col justify-between overflow-hidden cursor-pointer transition-all relative select-none min-h-[156px] sm:min-h-[162px] ${
            selectedVital === 'SUGAR'
              ? sugarStatus === 'HIGH' || sugarStatus === 'LOW'
                ? 'bg-red-50/90 border-2 border-red-500 shadow-xs ring-2 ring-red-500/15'
                : sugarStatus === 'BORDERLINE'
                ? 'bg-[#FFFBEB] border-2 border-[#F59E0B] shadow-xs ring-2 ring-[#F59E0B]/15'
                : 'bg-[#ECFDF5] border-2 border-emerald-500 shadow-xs ring-2 ring-emerald-500/15'
              : sugarStatus === 'HIGH' || sugarStatus === 'LOW'
              ? 'bg-red-50/40 border border-red-200 hover:bg-red-50/70 hover:border-red-400'
              : sugarStatus === 'BORDERLINE'
              ? 'bg-[#FFFBEB]/70 border border-[#FDE68A]/70 hover:bg-[#FFFBEB] hover:border-[#F59E0B]/50'
              : 'bg-[#ECFDF5]/70 border border-[#A7F3D0]/70 hover:bg-[#ECFDF5] hover:border-emerald-500/50'
          }`}
        >
          {/* Top Section: Header, Value, and Dedicated Status Pill */}
          <div className="space-y-1">
            {/* Slot 1: Header Row (Icon + Metric Title + Active Beacon Dot) */}
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <div
                  className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                    sugarStatus === 'HIGH' || sugarStatus === 'LOW'
                      ? 'bg-red-100 text-red-600'
                      : sugarStatus === 'BORDERLINE'
                      ? 'bg-amber-100 text-[#F59E0B]'
                      : 'bg-emerald-100 text-emerald-600'
                  }`}
                >
                  <Droplet size={11} className="fill-current" />
                </div>
                <span className="text-[12px] font-black text-[#172B45] tracking-tight truncate" title={t.sugar}>
                  {t.sugarShort}
                </span>
              </div>
              <span className="flex h-2 w-2 relative shrink-0">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    sugarStatus === 'HIGH' || sugarStatus === 'LOW'
                      ? 'bg-red-400'
                      : sugarStatus === 'BORDERLINE'
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    sugarStatus === 'HIGH' || sugarStatus === 'LOW'
                      ? 'bg-red-500'
                      : sugarStatus === 'BORDERLINE'
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                />
              </span>
            </div>

            {/* Slot 2: Numerical Value & Unit */}
            <div className="pt-0.5">
              <div className="flex items-baseline gap-1">
                <span
                  className={`text-[19px] sm:text-[21px] font-black tracking-tight leading-none ${
                    sugarStatus === 'HIGH' || sugarStatus === 'LOW'
                      ? 'text-red-600'
                      : sugarStatus === 'BORDERLINE'
                      ? 'text-amber-800'
                      : 'text-[#172B45]'
                  }`}
                >
                  {bloodSugar}
                </span>
                <span className="text-[9.5px] font-bold text-[#64748B] leading-none">
                  mg/dL
                </span>
              </div>
            </div>

            {/* Slot 3: Dedicated Clinical Status Pill (Full Width, Zero Collision) */}
            <div>
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[8.5px] font-extrabold leading-none ${
                  sugarStatus === 'HIGH' || sugarStatus === 'LOW'
                    ? 'bg-red-100 text-red-700 border border-red-300'
                    : sugarStatus === 'BORDERLINE'
                    ? 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]'
                    : 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0]'
                }`}
              >
                {sugarStatus === 'HIGH' || sugarStatus === 'LOW' ? (
                  <AlertCircle size={8} className="text-red-600" />
                ) : sugarStatus === 'BORDERLINE' ? (
                  <AlertTriangle size={8} className="text-amber-600" />
                ) : (
                  <CheckCircle2 size={8} />
                )}
                <span>
                  {sugarStatus === 'HIGH'
                    ? t.high
                    : sugarStatus === 'LOW'
                    ? t.hypoAlert
                    : sugarStatus === 'BORDERLINE'
                    ? t.borderline
                    : t.normal}
                </span>
              </span>
            </div>
          </div>

          {/* Slot 4: Domain-Specific Visualization (Refined Range Slider, ZERO Overlap) */}
          <div className="space-y-1 py-1">
            <div className="flex justify-between items-center text-[8.5px] font-bold leading-none">
              <span className="text-[#64748B]">{t.targetSugarShort}</span>
              <span className={`font-extrabold ${sugarStatus === 'HIGH' ? 'text-red-600' : 'text-amber-800'}`}>{bloodSugar}</span>
            </div>
            {/* Range Track with Clean Embedded Reference Tick & Pointer */}
            <div className="w-full h-1.5 rounded-full bg-gradient-to-r from-emerald-300 via-amber-300 to-rose-400 relative shadow-2xs">
              {/* Reference target line at 140 mg/dL */}
              <div
                className="absolute -top-0.5 bottom-0 w-0.5 h-2.5 bg-slate-600/50 rounded-full"
                style={{ left: '54%' }}
                title="Target: 140 mg/dL"
              />
              {/* Current Value Pointer */}
              <div
                className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-white border-2 shadow-xs transition-all duration-300 pointer-events-none ${
                  sugarStatus === 'HIGH' ? 'border-red-600' : sugarStatus === 'NORMAL' ? 'border-emerald-600' : 'border-amber-600'
                }`}
                style={{ left: `${sugarPercent}%` }}
              />
            </div>
          </div>

          {/* Slot 5: Bottom Metadata Row (Single Line, Never Wraps) */}
          <div className="flex items-center justify-between text-[9px] pt-1.5 border-t border-amber-200/60 leading-none">
            <span className="text-[#64748B] font-medium truncate">{t.postMeal}</span>
            <span className="font-extrabold text-[#172B45] shrink-0">
              &lt; 140
            </span>
          </div>
        </div>

        {/* ================================================================== */}
        {/* CARD 3: OXYGEN SATURATION (SPO2)                                   */}
        {/* ================================================================== */}
        <div
          onClick={() => setSelectedVital('SPO2')}
          className={`rounded-2xl p-2 sm:p-2.5 flex flex-col justify-between overflow-hidden cursor-pointer transition-all relative select-none min-h-[156px] sm:min-h-[162px] ${
            selectedVital === 'SPO2'
              ? spo2Status === 'CRITICAL'
                ? 'bg-red-50/90 border-2 border-red-500 shadow-xs ring-2 ring-red-500/15'
                : spo2Status === 'LOW'
                ? 'bg-amber-50/90 border-2 border-amber-500 shadow-xs ring-2 ring-amber-500/15'
                : 'bg-[#ECFEFF] border-2 border-[#06B6D4] shadow-xs ring-2 ring-[#06B6D4]/15'
              : spo2Status === 'CRITICAL'
              ? 'bg-red-50/40 border border-red-200 hover:border-red-400 hover:bg-red-50/70'
              : spo2Status === 'LOW'
              ? 'bg-amber-50/40 border border-amber-200 hover:border-amber-400 hover:bg-amber-50/70'
              : 'bg-[#ECFEFF]/70 border border-[#A5F3FC]/70 hover:bg-[#ECFEFF] hover:border-[#06B6D4]/50'
          }`}
        >
          {/* Top Section: Header, Value, and Dedicated Status Pill */}
          <div className="space-y-1">
            {/* Slot 1: Header Row (Icon + Metric Title + Active Beacon Dot) */}
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <div
                  className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                    spo2Status === 'CRITICAL'
                      ? 'bg-red-100 text-red-600'
                      : spo2Status === 'LOW'
                      ? 'bg-amber-100 text-amber-600'
                      : 'bg-cyan-100 text-[#06B6D4]'
                  }`}
                >
                  <Wind size={11} />
                </div>
                <span className="text-[12px] font-black text-[#172B45] tracking-tight truncate" title={t.spo2}>
                  {t.spo2Short}
                </span>
              </div>
              <span className="flex h-2 w-2 relative shrink-0">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    spo2Status === 'CRITICAL'
                      ? 'bg-red-400'
                      : spo2Status === 'LOW'
                      ? 'bg-amber-400'
                      : 'bg-cyan-400'
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    spo2Status === 'CRITICAL'
                      ? 'bg-red-500'
                      : spo2Status === 'LOW'
                      ? 'bg-amber-500'
                      : 'bg-cyan-500'
                  }`}
                />
              </span>
            </div>

            {/* Slot 2: Numerical Value & Unit */}
            <div className="pt-0.5">
              <div className="flex items-baseline gap-0.5">
                <span
                  className={`text-[19px] sm:text-[21px] font-black tracking-tight leading-none ${
                    spo2Status === 'CRITICAL'
                      ? 'text-red-600'
                      : spo2Status === 'LOW'
                      ? 'text-amber-800'
                      : 'text-[#172B45]'
                  }`}
                >
                  {oxygenSaturation}
                </span>
                <span
                  className={`text-[12px] font-black leading-none ${
                    spo2Status === 'CRITICAL' ? 'text-red-500' : 'text-[#172B45]'
                  }`}
                >
                  %
                </span>
              </div>
            </div>

            {/* Slot 3: Dedicated Clinical Status Pill (Full Width, Zero Collision) */}
            <div>
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[8.5px] font-extrabold leading-none ${
                  spo2Status === 'CRITICAL'
                    ? 'bg-red-100 text-red-700 border border-red-300'
                    : spo2Status === 'LOW'
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0]'
                }`}
              >
                {spo2Status === 'CRITICAL' ? (
                  <AlertCircle size={8} className="text-red-600" />
                ) : spo2Status === 'LOW' ? (
                  <AlertTriangle size={8} className="text-amber-600" />
                ) : (
                  <CheckCircle2 size={8} />
                )}
                <span>
                  {spo2Status === 'CRITICAL'
                    ? t.critical
                    : spo2Status === 'LOW'
                    ? t.low
                    : t.optimal}
                </span>
              </span>
            </div>
          </div>

          {/* Slot 4: Domain-Specific Visualization (Refined Plethysmograph Wave) */}
          <div className="space-y-1 py-1">
            <div className="w-full h-3.5 sm:h-4 relative flex items-center overflow-hidden">
              <svg viewBox="0 0 100 20" className="w-full h-full" fill="none">
                <path
                  d="M 0 13 L 20 13 L 25 3 L 31 17 L 36 9 L 42 13 L 62 13 L 67 3 L 73 17 L 78 9 L 84 13 L 100 13"
                  stroke={
                    spo2Status === 'CRITICAL'
                      ? '#EF4444'
                      : spo2Status === 'LOW'
                      ? '#F59E0B'
                      : '#06B6D4'
                  }
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Slot 5: Bottom Metadata Row (Single Line, Never Wraps) */}
          <div className="flex items-center justify-between text-[9px] pt-1.5 border-t border-cyan-200/60 leading-none">
            <span className="text-[#64748B] font-medium truncate">{t.roomAir}</span>
            <span className="font-extrabold text-[#172B45] shrink-0">
              ≥ 95%
            </span>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 3. INLINE EXPANDED CLINICAL INSIGHT TRAY (PROFESSIONAL & CLEAN)       */}
      {/* ==================================================================== */}
      <div className="rounded-2xl p-3 sm:p-3.5 bg-gradient-to-r from-slate-50 via-blue-50/20 to-slate-50 border border-[#E4EAF2] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Visual Icon Badge */}
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-2xs ${
                selectedVital === 'BP'
                  ? bpStatus === 'CRITICAL'
                    ? 'bg-red-100 text-red-600'
                    : bpStatus === 'HIGH' || bpStatus === 'BORDERLINE' || bpStatus === 'LOW'
                    ? 'bg-amber-100 text-amber-600'
                    : 'bg-blue-100 text-[#2878C7]'
                  : selectedVital === 'SUGAR'
                  ? sugarStatus === 'HIGH' || sugarStatus === 'LOW'
                    ? 'bg-red-100 text-red-600'
                    : sugarStatus === 'BORDERLINE'
                    ? 'bg-amber-100 text-[#F59E0B]'
                    : 'bg-emerald-100 text-emerald-600'
                  : spo2Status === 'CRITICAL'
                  ? 'bg-red-100 text-red-600'
                  : spo2Status === 'LOW'
                  ? 'bg-amber-100 text-amber-600'
                  : 'bg-cyan-100 text-[#06B6D4]'
              }`}
            >
              {selectedVital === 'BP' && (
                bpStatus === 'CRITICAL' ? (
                  <AlertCircle size={15} />
                ) : bpStatus === 'HIGH' || bpStatus === 'BORDERLINE' ? (
                  <AlertTriangle size={15} />
                ) : (
                  <Heart size={15} className="fill-current" />
                )
              )}
              {selectedVital === 'SUGAR' && (
                sugarStatus === 'HIGH' || sugarStatus === 'LOW' ? (
                  <AlertCircle size={15} />
                ) : (
                  <Droplet size={15} className="fill-current" />
                )
              )}
              {selectedVital === 'SPO2' && (
                spo2Status === 'CRITICAL' ? (
                  <AlertCircle size={15} />
                ) : spo2Status === 'LOW' ? (
                  <AlertTriangle size={15} />
                ) : (
                  <Wind size={15} />
                )
              )}
            </div>

            <div className="min-w-0">
              <h4 className="text-[13px] font-bold text-[#172B45] leading-tight truncate">
                {getSelectedTitle()}
              </h4>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="px-1.5 py-0.5 rounded-md bg-white border border-[#E4EAF2] text-[9.5px] font-bold text-[#64748B] leading-none shrink-0 shadow-2xs">
                  {selectedVital === 'BP' && `${t.targetBp} mmHg`}
                  {selectedVital === 'SUGAR' && `${t.targetSugar} mg/dL`}
                  {selectedVital === 'SPO2' && `${t.targetSpo2} (${oxygenSaturation}%)`}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Action Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onLogClick) onLogClick();
              else if (onCardClick) onCardClick();
            }}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-[#CBD5E1] hover:border-blue-400 text-[11px] font-bold text-[#172B45] hover:text-[#2878C7] transition-all active:scale-95 shadow-2xs shrink-0 flex items-center gap-1 cursor-pointer"
          >
            <span>{t.updateBtn}</span>
            <ChevronRight size={12} strokeWidth={2.5} />
          </button>
        </div>

        {/* Narrative Description (Unconstrained, flows naturally across full width) */}
        <p className="text-[11.5px] text-[#526582] leading-relaxed">
          {selectedVital === 'BP' && getBpDesc()}
          {selectedVital === 'SUGAR' && getSugarDesc()}
          {selectedVital === 'SPO2' && getSpo2Desc()}
        </p>

        {/* Verification Footer Note (Single Line Guarantee) */}
        <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-[10px] text-[#64748B] gap-2">
          <span className="flex items-center gap-1.5 truncate font-medium">
            <ShieldCheck size={13} className="text-emerald-600 shrink-0" />
            <span className="truncate">{t.nurseStation}</span>
          </span>
          <span className="font-bold text-[#172B45] shrink-0">{lastUpdated}</span>
        </div>
      </div>
    </div>
  );
};
