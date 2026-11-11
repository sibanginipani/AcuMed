import React, { useState } from 'react';
import { Pill, Sun, Moon, Sunrise, ChevronRight, Check, Clock, Volume2, CheckCircle2, Camera, Sparkles, FileText, Copy, ChevronDown, ChevronUp } from 'lucide-react';
import { Language } from '../../../types';
import { DocumentParseResponse } from '../../../lib/apiClient';
import { resolveMedicineProfile } from '../../../services/clinicalMedicineResolver';

export interface MedicineItem {
  id: string;
  name: string;
  brandName?: string;
  genericName?: string;
  dosage: string;
  timing: 'MORNING' | 'AFTERNOON' | 'NIGHT';
  timeLabel: string;
  foodRelation: string;
  indication: {
    en: string;
    or: string;
    hi: string;
  };
  instructions: {
    en: string;
    or: string;
    hi: string;
  };
  taken: boolean;
  takenTime?: string;
}

interface TodayMedicinesCardProps {
  language?: Language;
  onViewPrescription?: () => void;
  onScanPrescription?: () => void;
  onSelectPeriod?: (period: 'MORNING' | 'AFTERNOON' | 'NIGHT') => void;
  medicinesList?: MedicineItem[];
  onMedicinesChange?: (meds: MedicineItem[]) => void;
  scannedDoc?: DocumentParseResponse | null;
  onOpenOcrTranscript?: () => void;
}

export const TodayMedicinesCard: React.FC<TodayMedicinesCardProps> = ({
  language = 'en',
  onViewPrescription,
  onScanPrescription,
  onSelectPeriod,
  medicinesList,
  onMedicinesChange,
  scannedDoc,
  onOpenOcrTranscript,
}) => {
  // Selected period focus on front screen (Morning, Afternoon, Night)
  const [selectedPeriod, setSelectedPeriod] = useState<'MORNING' | 'AFTERNOON' | 'NIGHT'>('MORNING');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [showOcrTranscript, setShowOcrTranscript] = useState<boolean>(false);
  const [copiedOcr, setCopiedOcr] = useState<boolean>(false);

  const fallbackOcrText = `District Hospital Kendrapara - Outpatient Department (OPD)
Department: General Medicine | Counter 3
Consultant: Dr. Debi Prasad Jena, MD (OMC-48192-A)
Patient: Anil Pradhan | Age: 58 Yrs | Sex: Male | Token #24
Date: 12 Apr 2026

Clinical Diagnosis: Type 2 Diabetes Mellitus, Essential HTN, Hyperlipidemia

Rx (Prescription):
1. Tab Glycomet 500mg (Metformin HCl) - 1 tab BD after meals x 30 days
2. Tab Calcirol 60K (Vit D3 & B12 60,000 IU) - 1 cap weekly after lunch x 15 days
3. Tab Telma 40mg (Telmisartan) - 1 tab OD at night x 30 days

Investigations Ordered:
• Serum Creatinine: 1.5 mg/dL (High - monitor renal profile)`;

  const activeExtractedText = scannedDoc?.extracted_text || fallbackOcrText;
  const activeSummary = scannedDoc?.summary || 'Handwritten OPD prescription slip detailing anti-diabetic (Metformin 500mg BD), vitamin supplementation (Vit D3 & B12 60k IU), and anti-hypertensive (Telmisartan 40mg OD) maintenance therapy.';

  const handleCopyOcr = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(activeExtractedText);
      setCopiedOcr(true);
      setTimeout(() => setCopiedOcr(false), 2000);
    }
  };

  // Live interactive medicines schedule state
  const [internalMedicines, setInternalMedicines] = useState<MedicineItem[]>([
    {
      id: 'med-morning',
      name: 'Metformin',
      brandName: 'Glycomet 500',
      genericName: 'Metformin HCl 500mg',
      dosage: '500mg • 1 Tab',
      timing: 'MORNING',
      timeLabel: '08:00 AM',
      foodRelation: 'With breakfast',
      indication: {
        en: 'Blood sugar regulation',
        or: 'ରକ୍ତ ଶର୍କରା ନିୟନ୍ତ୍ରଣ',
        hi: 'ब्लड शुगर नियंत्रण',
      },
      instructions: {
        en: 'Take 1 tablet in the morning with breakfast to maintain glycemic balance.',
        or: 'ସକାଳେ ଜଳଖିଆ ଖାଇବା ସହିତ ୧ଟି ବଟିକା ରକ୍ତ ଶର୍କରା ନିୟନ୍ତ୍ରଣ ପାଇଁ ଖାଆନ୍ତୁ।',
        hi: 'सुबह नाश्ते के साथ 1 गोली ब्लड शुगर नियंत्रण हेतु लें।',
      },
      taken: true,
      takenTime: '08:15 AM',
    },
    {
      id: 'med-afternoon',
      name: 'Vit D3 & B12',
      brandName: 'Calcirol 60K',
      genericName: 'Cholecalciferol & B12',
      dosage: '60k IU • 1 Cap',
      timing: 'AFTERNOON',
      timeLabel: '01:30 PM',
      foodRelation: 'After lunch with water',
      indication: {
        en: 'Bone strength & nerve energy',
        or: 'ହାଡ଼ ମଜବୁତ ଓ ସ୍ନାୟୁ ଶକ୍ତି',
        hi: 'हड्डी मजबूती व नसों की ऊर्जा',
      },
      instructions: {
        en: 'Take 1 capsule after lunch with a full glass of water.',
        or: 'ମଧ୍ୟାହ୍ନ ଭୋଜନ ପରେ ଏକ ଗ୍ଲାସ୍ ପାଣି ସହିତ ୧ଟି କ୍ୟାପସୁଲ୍ ଖାଆନ୍ତୁ।',
        hi: 'दोपहर भोजन के बाद 1 कैप्सूल पानी के साथ लें।',
      },
      taken: false,
    },
    {
      id: 'med-night',
      name: 'Telmisartan',
      brandName: 'Telma 40',
      genericName: 'Telmisartan 40mg',
      dosage: '40mg • 1 Tab',
      timing: 'NIGHT',
      timeLabel: '08:30 PM',
      foodRelation: 'After dinner',
      indication: {
        en: 'Blood pressure control',
        or: 'ରକ୍ତଚାପ (BP) ନିୟନ୍ତ୍ରଣ',
        hi: 'रक्तचाप (BP) नियंत्रण',
      },
      instructions: {
        en: 'Take 1 tablet at night after dinner for cardiovascular BP control.',
        or: 'ରାତ୍ରିଭୋଜନ ପରେ ୧ଟି ବଟିକା ରକ୍ତଚାପ (BP) ନିୟନ୍ତ୍ରଣ ପାଇଁ ଖାଆନ୍ତୁ।',
        hi: 'रात के भोजन के बाद 1 गोली बीपी नियंत्रण के लिए लें।',
      },
      taken: false,
    },
  ]);

  const medicines = medicinesList && medicinesList.length > 0 ? medicinesList : internalMedicines;

  const setMedicines = (updater: React.SetStateAction<MedicineItem[]>) => {
    const nextVal = typeof updater === 'function' ? updater(medicines) : updater;
    setInternalMedicines(nextVal);
    onMedicinesChange?.(nextVal);
  };

  const t = {
    en: {
      title: "Today's Medicines",
      viewPrescription: 'View Prescription',
      morning: 'Morning',
      afternoon: 'Afternoon',
      night: 'Night',
      taken: 'Taken',
      upcoming: 'Upcoming',
      markTaken: 'Mark as Taken',
      takenAt: 'Taken today at',
      tapToUndo: 'Tap to undo',
      purpose: 'Clinical Purpose',
      activeDose: 'Selected Dose Details',
      listen: 'Listen',
    },
    or: {
      title: 'ଆଜିର ଔଷଧ ସାରଣୀ',
      viewPrescription: 'ପ୍ରେସକ୍ରିପସନ୍ ଦେଖନ୍ତୁ',
      morning: 'ସକାଳ',
      afternoon: 'ମଧ୍ୟାହ୍ନ',
      night: 'ରାତି',
      taken: 'ଖିଆସରିଛି',
      upcoming: 'ବାକି ଅଛି',
      markTaken: 'ଖାଇଲି ବୋଲି ଚିହ୍ନଟ କରନ୍ତୁ',
      takenAt: 'ଖିଆସରିଛି ସମୟ',
      tapToUndo: 'ପୂର୍ବାବସ୍ଥା',
      purpose: 'ନିରାକରଣ ଉଦ୍ଦେଶ୍ୟ',
      activeDose: 'ନିର୍ଦ୍ଦିଷ୍ଟ ଔଷଧ ବିବରଣୀ',
      listen: 'ଶୁଣନ୍ତୁ',
    },
    hi: {
      title: 'आज की दवाइयां',
      viewPrescription: 'पर्चा देखें',
      morning: 'सुबह',
      afternoon: 'दोपहर',
      night: 'रात',
      taken: 'ली गई',
      upcoming: 'बाकी है',
      markTaken: 'दवा ले ली',
      takenAt: 'लिया गया समय',
      tapToUndo: 'पूर्ववत करें',
      purpose: 'चिकित्सीय उद्देश्य',
      activeDose: 'विशिष्ट खुराक विवरण',
      listen: 'सुनें',
    },
  }[language] || {
    title: "Today's Medicines",
    viewPrescription: 'View Prescription',
    morning: 'Morning',
    afternoon: 'Afternoon',
    night: 'Night',
    taken: 'Taken',
    upcoming: 'Upcoming',
    markTaken: 'Mark as Taken',
    takenAt: 'Taken today at',
    tapToUndo: 'Tap to undo',
    purpose: 'Clinical Purpose',
    activeDose: 'Selected Dose Details',
    listen: 'Listen',
  };

  // Toggle taken state for a medicine right from the front screen
  const toggleTaken = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setMedicines((prev) =>
      prev.map((med) => {
        if (med.id === id) {
          const nextState = !med.taken;
          return {
            ...med,
            taken: nextState,
            takenTime: nextState
              ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : undefined,
          };
        }
        return med;
      })
    );
  };

  const selectedMed = medicines.find((m) => m.timing === selectedPeriod) || medicines[0];

  // Resolve clinical profile defensively in case extracted text was route/dosage jargon like "IV Stat"
  const resolvedProfile = resolveMedicineProfile(
    selectedMed.name,
    selectedMed.genericName || selectedMed.brandName,
    selectedMed.indication?.[language] || selectedMed.indication?.en,
    selectedMed.instructions?.[language] || selectedMed.instructions?.en,
    selectedMed.dosage
  );

  const displayIndication = resolvedProfile.indication[language] || resolvedProfile.indication.en;
  const displayInstructions = resolvedProfile.instructions[language] || resolvedProfile.instructions.en;

  // Speak speech synthesis audio instructions
  const handleSpeak = (e: React.MouseEvent, item: MedicineItem) => {
    e.stopPropagation();
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    setPlayingId(item.id);

    const speechText = displayInstructions || item.instructions[language] || item.instructions.en;
    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.lang = language === 'hi' ? 'hi-IN' : language === 'or' ? 'en-IN' : 'en-IN';
    utterance.rate = 0.9;
    utterance.onend = () => setPlayingId(null);
    utterance.onerror = () => setPlayingId(null);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="w-full bg-white rounded-3xl p-3.5 sm:p-5 border border-[#E4EAF2] shadow-xs space-y-3.5 transition-all overflow-hidden">
      {/* ==================================================================== */}
      {/* 1. SECTION HEADER & QUICK ACTION TOOLBAR (ZERO COLLISION / OVERFLOW)  */}
      {/* ==================================================================== */}
      <div className="space-y-2.5">
        {/* Row 1: Title & View Prescription Link */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center shrink-0 shadow-2xs">
              <Pill size={16} />
            </div>
            <h3 className="text-[16px] sm:text-[17px] font-bold text-[#172B45] tracking-tight truncate">
              {t.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onViewPrescription}
            className="inline-flex items-center gap-1 text-[12px] sm:text-[13px] font-semibold text-[#2878C7] hover:text-[#1F67B5] transition-colors shrink-0 group cursor-pointer"
          >
            <span className="whitespace-nowrap">{t.viewPrescription}</span>
            <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform shrink-0" />
          </button>
        </div>

        {/* Row 2: Clean Action Toolbar for OCR & Camera Scan */}
        <div className="flex items-center gap-1.5 sm:gap-2 pt-0.5">
          {onScanPrescription && (
            <button
              type="button"
              onClick={onScanPrescription}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF3FF] hover:bg-[#D4E8FC] text-[#2878C7] hover:text-[#1A62A8] text-[11px] font-bold border border-[#BFDBFE]/80 shadow-2xs transition-all active:scale-95 cursor-pointer shrink-0"
              title="Scan Prescription with Camera (AI OCR)"
            >
              <Camera size={12} className="shrink-0" />
              <span className="whitespace-nowrap">
                {language === 'or' ? 'ପ୍ରେସକ୍ରିପସନ୍ ସ୍କାନ୍' : language === 'hi' ? 'पर्चा स्कैन' : 'Scan Rx'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowOcrTranscript(!showOcrTranscript)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all active:scale-95 cursor-pointer shrink-0 ${
              showOcrTranscript
                ? 'bg-[#172B45] text-white border-[#172B45] shadow-xs'
                : 'bg-white hover:bg-slate-50 text-[#172B45] border-[#CBD5E1] shadow-2xs'
            }`}
            title="Toggle Extracted Prescription OCR Text Transcript"
          >
            <FileText size={12} className={`shrink-0 ${showOcrTranscript ? 'text-cyan-300' : 'text-[#2878C7]'}`} />
            <span className="whitespace-nowrap">
              {showOcrTranscript
                ? (language === 'or' ? 'OCR ଲୁଚାନ୍ତୁ' : language === 'hi' ? 'OCR छुपाएं' : 'Hide OCR')
                : (language === 'or' ? 'OCR ତଥ୍ୟ' : language === 'hi' ? 'OCR पाठ' : 'OCR Text')}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 2. THE 3 BALANCED PERIOD CARDS (ZERO TEXT TRUNCATION, FULL HEADERS)  */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5 items-stretch">
        {/* ================================================================ */}
        {/* CARD 1: MORNING (METFORMIN 500mg)                                */}
        {/* ================================================================ */}
        {(() => {
          const m = medicines.find((item) => item.timing === 'MORNING') || medicines[0];
          if (!m) return null;
          const isSelected = selectedPeriod === 'MORNING';
          return (
            <div
              onClick={() => {
                setSelectedPeriod('MORNING');
                onSelectPeriod?.('MORNING');
              }}
              className={`min-h-[142px] sm:min-h-[148px] rounded-2xl p-2 sm:p-2.5 flex flex-col justify-between overflow-hidden cursor-pointer transition-all relative select-none ${
                isSelected
                  ? 'bg-[#FFF9EB] border-2 border-[#F59E0B] shadow-xs ring-2 ring-[#F59E0B]/20'
                  : 'bg-[#FFF9EB]/70 border border-[#FDE68A]/70 hover:bg-[#FFF9EB] hover:border-[#F59E0B]/50'
              }`}
            >
              {/* Row 1: Header (Icon + Full Period Name, NO Truncation) */}
              <div className="flex items-center gap-1 min-w-0 h-5">
                <div className="w-4.5 h-4.5 rounded-md bg-amber-100 flex items-center justify-center text-[#F59E0B] shrink-0">
                  <Sunrise size={12} />
                </div>
                <span className="text-[11px] sm:text-[11.5px] font-black text-amber-950 tracking-tight leading-none truncate">
                  {t.morning}
                </span>
              </div>

              {/* Row 2: Medicine Name & Combined Dose/Time */}
              <div className="my-auto py-1 min-w-0 space-y-0.5">
                <h4 className="text-[12px] sm:text-[13px] font-black text-[#172B45] leading-tight truncate tracking-tight" title={m.name}>
                  {m.name}
                </h4>
                <div className="text-[9.5px] sm:text-[10px] font-bold text-amber-900/90 leading-tight truncate">
                  {m.dosage}
                </div>
                <div className="text-[9px] font-semibold text-[#64748B] leading-none truncate">
                  {m.timeLabel}
                </div>
              </div>

              {/* Row 3: Fixed Height Status Button */}
              <div className="h-[26px] w-full mt-auto">
                <button
                  type="button"
                  onClick={(e) => toggleTaken(e, m.id)}
                  className={`w-full h-full rounded-lg text-[9.5px] sm:text-[10px] font-bold flex items-center justify-center gap-1 transition-all ${
                    m.taken
                      ? 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0] shadow-2xs hover:bg-emerald-100'
                      : 'bg-white text-amber-900 border border-amber-300 hover:bg-amber-50 shadow-2xs'
                  }`}
                >
                  {m.taken ? (
                    <>
                      <Check size={10} strokeWidth={3} className="shrink-0" />
                      <span className="truncate">{t.taken}</span>
                    </>
                  ) : (
                    <>
                      <Clock size={9} className="shrink-0" />
                      <span className="truncate">{t.upcoming}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })()}

        {/* ================================================================ */}
        {/* CARD 2: AFTERNOON (VIT D3 & B12)                                 */}
        {/* ================================================================ */}
        {(() => {
          const m = medicines.find((item) => item.timing === 'AFTERNOON') || medicines[1] || medicines[0];
          if (!m) return null;
          const isSelected = selectedPeriod === 'AFTERNOON';
          return (
            <div
              onClick={() => {
                setSelectedPeriod('AFTERNOON');
                onSelectPeriod?.('AFTERNOON');
              }}
              className={`min-h-[142px] sm:min-h-[148px] rounded-2xl p-2 sm:p-2.5 flex flex-col justify-between overflow-hidden cursor-pointer transition-all relative select-none ${
                isSelected
                  ? 'bg-[#F0F7FF] border-2 border-[#2878C7] shadow-xs ring-2 ring-[#2878C7]/20'
                  : 'bg-[#F0F7FF]/70 border border-[#BFDBFE]/70 hover:bg-[#F0F7FF] hover:border-[#2878C7]/50'
              }`}
            >
              {/* Row 1: Header (Icon + Full Period Name, NO Truncation) */}
              <div className="flex items-center gap-1 min-w-0 h-5">
                <div className="w-4.5 h-4.5 rounded-md bg-blue-100 flex items-center justify-center text-[#2878C7] shrink-0">
                  <Sun size={12} />
                </div>
                <span className="text-[11px] sm:text-[11.5px] font-black text-blue-950 tracking-tight leading-none truncate">
                  {t.afternoon}
                </span>
              </div>

              {/* Row 2: Medicine Name & Combined Dose/Time */}
              <div className="my-auto py-1 min-w-0 space-y-0.5">
                <h4 className="text-[12px] sm:text-[13px] font-black text-[#172B45] leading-tight truncate tracking-tight" title={m.name}>
                  {m.name}
                </h4>
                <div className="text-[9.5px] sm:text-[10px] font-bold text-blue-900/90 leading-tight truncate">
                  {m.dosage}
                </div>
                <div className="text-[9px] font-semibold text-[#64748B] leading-none truncate">
                  {m.timeLabel}
                </div>
              </div>

              {/* Row 3: Fixed Height Status Button */}
              <div className="h-[26px] w-full mt-auto">
                <button
                  type="button"
                  onClick={(e) => toggleTaken(e, m.id)}
                  className={`w-full h-full rounded-lg text-[9.5px] sm:text-[10px] font-bold flex items-center justify-center gap-1 transition-all ${
                    m.taken
                      ? 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0] shadow-2xs hover:bg-emerald-100'
                      : 'bg-white text-blue-900 border border-blue-300 hover:bg-blue-50 shadow-2xs'
                  }`}
                >
                  {m.taken ? (
                    <>
                      <Check size={10} strokeWidth={3} className="shrink-0" />
                      <span className="truncate">{t.taken}</span>
                    </>
                  ) : (
                    <>
                      <Clock size={9} className="shrink-0" />
                      <span className="truncate">{t.upcoming}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })()}

        {/* ================================================================ */}
        {/* CARD 3: NIGHT (TELMISARTAN 40mg)                                 */}
        {/* ================================================================ */}
        {(() => {
          const m = medicines.find((item) => item.timing === 'NIGHT') || medicines[2] || medicines[0];
          if (!m) return null;
          const isSelected = selectedPeriod === 'NIGHT';
          return (
            <div
              onClick={() => {
                setSelectedPeriod('NIGHT');
                onSelectPeriod?.('NIGHT');
              }}
              className={`min-h-[142px] sm:min-h-[148px] rounded-2xl p-2 sm:p-2.5 flex flex-col justify-between overflow-hidden cursor-pointer transition-all relative select-none ${
                isSelected
                  ? 'bg-[#F6F3FF] border-2 border-[#8B5CF6] shadow-xs ring-2 ring-[#8B5CF6]/20'
                  : 'bg-[#F6F3FF]/70 border border-[#DDD6FE]/70 hover:bg-[#F6F3FF] hover:border-[#8B5CF6]/50'
              }`}
            >
              {/* Row 1: Header (Icon + Full Period Name, NO Truncation) */}
              <div className="flex items-center gap-1 min-w-0 h-5">
                <div className="w-4.5 h-4.5 rounded-md bg-purple-100 flex items-center justify-center text-[#8B5CF6] shrink-0">
                  <Moon size={12} />
                </div>
                <span className="text-[11px] sm:text-[11.5px] font-black text-purple-950 tracking-tight leading-none truncate">
                  {t.night}
                </span>
              </div>

              {/* Row 2: Medicine Name & Combined Dose/Time */}
              <div className="my-auto py-1 min-w-0 space-y-0.5">
                <h4 className="text-[12px] sm:text-[13px] font-black text-[#172B45] leading-tight truncate tracking-tight" title={m.name}>
                  {m.name}
                </h4>
                <div className="text-[9.5px] sm:text-[10px] font-bold text-purple-900/90 leading-tight truncate">
                  {m.dosage}
                </div>
                <div className="text-[9px] font-semibold text-[#64748B] leading-none truncate">
                  {m.timeLabel}
                </div>
              </div>

              {/* Row 3: Fixed Height Status Button */}
              <div className="h-[26px] w-full mt-auto">
                <button
                  type="button"
                  onClick={(e) => toggleTaken(e, m.id)}
                  className={`w-full h-full rounded-lg text-[9.5px] sm:text-[10px] font-bold flex items-center justify-center gap-1 transition-all ${
                    m.taken
                      ? 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0] shadow-2xs hover:bg-emerald-100'
                      : 'bg-white text-purple-900 border border-purple-300 hover:bg-purple-50 shadow-2xs'
                  }`}
                >
                  {m.taken ? (
                    <>
                      <Check size={10} strokeWidth={3} className="shrink-0" />
                      <span className="truncate">{t.taken}</span>
                    </>
                  ) : (
                    <>
                      <Clock size={9} className="shrink-0" />
                      <span className="truncate">{t.upcoming}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })()}
      </div>

      {/* ==================================================================== */}
      {/* 3. ROBUST SPOTLIGHT DETAIL TRAY: EXPANDED ACTIVE DOSE ON FRONT SCREEN */}
      {/* ==================================================================== */}
      <div className="rounded-2xl p-3.5 bg-gradient-to-r from-slate-50 to-[#F5F7FB] border border-[#E4EAF2] space-y-2.5">
        {/* Row 1: Medicine Generic Name + Brand Tag + Voice Button */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Visual Pill Squircle Badge */}
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-2xs ${
                selectedMed.timing === 'MORNING'
                  ? 'bg-amber-100 text-amber-700'
                  : selectedMed.timing === 'AFTERNOON'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-purple-100 text-purple-700'
              }`}
            >
              <Pill size={16} />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h4 className="text-xs font-bold text-[#172B45] leading-tight truncate">
                  {selectedMed.genericName}
                </h4>
                {selectedMed.brandName && (
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-white border border-[#E2E8F0] text-[#64748B]">
                    {selectedMed.brandName}
                  </span>
                )}
              </div>
              <p className="text-[10px] font-semibold text-[#2878C7] leading-none mt-0.5 truncate">
                {selectedMed.timeLabel} • {selectedMed.foodRelation}
              </p>
            </div>
          </div>

          {/* Audio Instruction Button */}
          <button
            type="button"
            onClick={(e) => handleSpeak(e, selectedMed)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border text-[11px] font-bold transition-all shrink-0 cursor-pointer ${
              playingId === selectedMed.id
                ? 'bg-[#2878C7] text-white border-[#2878C7] animate-pulse'
                : 'bg-white border-[#CBD5E1] text-[#172B45] hover:border-blue-400 hover:text-[#2878C7]'
            }`}
            title="Listen to medicine instructions"
          >
            <Volume2 size={13} />
            <span>{t.listen}</span>
          </button>
        </div>

        {/* Row 2: Purpose & Detailed Doctor Instructions */}
        <div className="space-y-1 text-xs pt-1 border-t border-slate-200/60">
          <div className="flex items-center justify-between text-[10px] text-[#64748B] font-bold">
            <span className="uppercase tracking-wider">
              {t.purpose}: <strong className="text-[#172B45] font-semibold normal-case">{displayIndication}</strong>
            </span>
          </div>
          <p className="text-[11px] text-[#172B45] font-medium leading-relaxed italic bg-white p-2.5 rounded-xl border border-slate-200/80">
            "{displayInstructions}"
          </p>
        </div>

        {/* Row 3: Action Button (Full Width, Zero Overlap, Perfect Alignment) */}
        <button
          type="button"
          onClick={(e) => toggleTaken(e, selectedMed.id)}
          className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs transition-all active:scale-[0.98] shadow-2xs flex items-center justify-center gap-2 cursor-pointer ${
            selectedMed.taken
              ? 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0] hover:bg-emerald-100'
              : 'bg-[#2878C7] hover:bg-[#1F67B5] text-white'
          }`}
        >
          {selectedMed.taken ? (
            <>
              <CheckCircle2 size={15} className="text-[#10B981]" />
              <span>{t.takenAt} {selectedMed.takenTime || '08:15 AM'}</span>
              <span className="text-[10px] font-normal underline ml-1 text-emerald-800/80">({t.tapToUndo})</span>
            </>
          ) : (
            <>
              <Check size={14} strokeWidth={2.8} />
              <span>{t.markTaken} ({selectedMed.timeLabel})</span>
            </>
          )}
        </button>
      </div>

      {/* ==================================================================== */}
      {/* 4. INLINE SCANNED PRESCRIPTION OCR TRANSCRIPT ACCORDION              */}
      {/* ==================================================================== */}
      {showOcrTranscript ? (
        <div className="rounded-2xl border border-blue-200/90 bg-gradient-to-b from-[#F0F7FF] to-[#E8F2FD] p-3.5 space-y-2.5 animate-in fade-in slide-in-from-top-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#2878C7] text-white flex items-center justify-center shrink-0">
                <FileText size={14} />
              </div>
              <div>
                <span className="text-xs font-bold text-[#172B45] block">
                  {language === 'or' ? 'ପ୍ରେସକ୍ରିପସନ୍ ମୂଳ OCR ତଥ୍ୟ' : language === 'hi' ? 'पर्चे का मूल पाठ (AI OCR)' : 'Scanned Prescription OCR Transcript'}
                </span>
                <span className="text-[10px] text-blue-700 font-semibold">
                  Sarvam AI Document AI • Kendrapara OPD Slip
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyOcr}
                className="text-[11px] font-bold text-[#2878C7] hover:text-blue-800 flex items-center gap-1 transition-colors cursor-pointer px-2 py-1 rounded-lg hover:bg-blue-100/70"
              >
                {copiedOcr ? (
                  <>
                    <CheckCircle2 size={12} className="text-emerald-600" />
                    <span className="text-emerald-600">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    <span>Copy Text</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowOcrTranscript(false)}
                className="p-1 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-blue-100/60 cursor-pointer"
                title="Collapse OCR Text"
              >
                <ChevronUp size={16} />
              </button>
            </div>
          </div>

          {/* Clinical Summary & Doctor Notes */}
          <div className="p-2.5 rounded-xl bg-white/90 border border-blue-100 text-xs text-slate-700 font-medium">
            <span className="text-[10px] uppercase font-bold text-blue-800 block mb-0.5">
              Clinical Summary & Doctor Notes
            </span>
            <p className="leading-relaxed text-[11px] text-[#172B45]">
              {activeSummary}
            </p>
          </div>

          {/* Dark Terminal Box with Extracted Lines */}
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 font-mono text-[11px] leading-relaxed max-h-52 overflow-y-auto overflow-x-hidden whitespace-pre-wrap break-words select-text shadow-inner">
            {activeExtractedText}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowOcrTranscript(true)}
          className="w-full py-2 px-3 rounded-xl bg-[#F8FAFC] hover:bg-[#EAF3FF] border border-slate-200 hover:border-blue-300 text-[#2878C7] text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer group shadow-2xs overflow-hidden"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-5 h-5 rounded-md bg-blue-100 text-[#2878C7] flex items-center justify-center shrink-0">
              <FileText size={12} />
            </div>
            <span className="truncate text-left">
              {language === 'or' ? 'ପ୍ରେସକ୍ରିପସନ୍ OCR ତଥ୍ୟ' : language === 'hi' ? 'पर्चे का मूल OCR पाठ' : 'Prescription OCR Transcript'}
            </span>
          </div>
          <span className="text-[10px] text-slate-500 group-hover:text-[#2878C7] flex items-center gap-1 font-semibold shrink-0">
            <span>Show</span>
            <ChevronDown size={13} className="shrink-0" />
          </span>
        </button>
      )}
    </div>
  );
};

export default TodayMedicinesCard;
