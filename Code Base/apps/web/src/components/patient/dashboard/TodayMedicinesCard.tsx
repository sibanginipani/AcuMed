import React, { useState } from 'react';
import { Pill, Sun, Moon, Sunrise, ChevronRight, Check, Clock, Volume2, CheckCircle2, Sparkles, AlertCircle, Info } from 'lucide-react';
import { Language } from '../../../types';

export interface MedicineItem {
  id: string;
  name: string;
  brandName?: string;
  genericName?: string;
  dosage: string;
  form: 'TABLET' | 'CAPSULE' | 'SYRUP';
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
  onSelectPeriod?: (period: 'MORNING' | 'AFTERNOON' | 'NIGHT') => void;
}

export const TodayMedicinesCard: React.FC<TodayMedicinesCardProps> = ({
  language = 'en',
  onViewPrescription,
  onSelectPeriod,
}) => {
  // Selected period focus on front screen (Morning, Afternoon, Night)
  const [selectedPeriod, setSelectedPeriod] = useState<'MORNING' | 'AFTERNOON' | 'NIGHT'>('MORNING');
  const [playingId, setPlayingId] = useState<string | null>(null);

  // Live interactive medicines schedule state
  const [medicines, setMedicines] = useState<MedicineItem[]>([
    {
      id: 'med-morning',
      name: 'Metformin',
      brandName: 'Glycomet 500',
      genericName: 'Metformin Hydrochloride',
      dosage: '500mg • 1 Tab',
      form: 'TABLET',
      timing: 'MORNING',
      timeLabel: '08:00 AM',
      foodRelation: 'With breakfast',
      indication: {
        en: 'Blood sugar regulation',
        or: 'ରକ୍ତ ଶର୍କରା ନିୟନ୍ତ୍ରଣ',
        hi: 'ब्लड शुगर नियंत्रण',
      },
      instructions: {
        en: 'Metformin 500mg: Take 1 tablet in the morning with breakfast to control blood glucose.',
        or: 'ମେଟଫର୍ମିନ୍ ୫୦୦ମିଗ୍ରା: ସକାଳେ ଜଳଖିଆ ଖାଇବା ସହିତ ଗୋଟିଏ ବଟିକା ରକ୍ତ ଶର୍କରା ନିୟନ୍ତ୍ରଣ ପାଇଁ ଖାଆନ୍ତୁ।',
        hi: 'मेटफॉर्मिन 500mg: सुबह नाश्ते के साथ 1 गोली ब्लड शुगर नियंत्रण के लिए लें।',
      },
      taken: true,
      takenTime: '08:15 AM',
    },
    {
      id: 'med-afternoon',
      name: 'Vit D3 & B12',
      brandName: 'Calcirol 60K',
      genericName: 'Cholecalciferol & Cobalamin',
      dosage: '60,000 IU • 1 Cap',
      form: 'CAPSULE',
      timing: 'AFTERNOON',
      timeLabel: '01:30 PM',
      foodRelation: 'After lunch with water',
      indication: {
        en: 'Bone health & nerve energy',
        or: 'ହାଡ଼ ମଜବୁତ ଓ ସ୍ନାୟୁ ଶକ୍ତି',
        hi: 'हड्डी स्वास्थ्य व नसों की ऊर्जा',
      },
      instructions: {
        en: 'Vitamin D3 and B12: Take 1 capsule after lunch with a full glass of water.',
        or: 'ଭିଟାମିନ୍ ଡି୩ ଓ ବି୧୨: ମଧ୍ୟାହ୍ନ ଭୋଜନ ପରେ ଏକ ଗ୍ଲାସ୍ ପାଣି ସହିତ ଗୋଟିଏ କ୍ୟାପସୁଲ୍ ଖାଆନ୍ତୁ।',
        hi: 'विटामिन डी3 और बी12: दोपहर भोजन के बाद 1 कैप्सूल एक गिलास पानी के साथ लें।',
      },
      taken: false,
    },
    {
      id: 'med-night',
      name: 'Telmisartan',
      brandName: 'Telma 40',
      genericName: 'Telmisartan Tablets IP',
      dosage: '40mg • 1 Tab',
      form: 'TABLET',
      timing: 'NIGHT',
      timeLabel: '08:30 PM',
      foodRelation: 'After dinner',
      indication: {
        en: 'Blood pressure control',
        or: 'ରକ୍ତଚାପ (BP) ନିୟନ୍ତ୍ରଣ',
        hi: 'रक्तचाप (BP) नियंत्रण',
      },
      instructions: {
        en: 'Telmisartan 40mg: Take 1 tablet at night after dinner for blood pressure control.',
        or: 'ଟେଲମିସାର୍ଟାନ୍ ୪୦ମିଗ୍ରା: ରାତ୍ରିଭୋଜନ ପରେ ଗୋଟିଏ ବଟିକା ରକ୍ତଚାପ ନିୟନ୍ତ୍ରଣ ପାଇଁ ଖାଆନ୍ତୁ।',
        hi: 'टेल्मीसार्टन 40mg: रात के भोजन के बाद 1 गोली बीपी नियंत्रण के लिए लें।',
      },
      taken: false,
    },
  ]);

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
      undo: 'Undo',
      takeWithFood: 'Take with food',
      tapToExpand: 'Tap to view medicine details',
      purpose: 'Clinical Purpose',
      activeDose: 'Selected Dose Details',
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
      undo: 'ପୂର୍ବାବସ୍ଥା',
      takeWithFood: 'ଖାଦ୍ୟ ସହିତ ଖାଆନ୍ତୁ',
      tapToExpand: 'ଔଷଧ ବିବରଣୀ ପାଇଁ ଟ୍ୟାପ୍ କରନ୍ତୁ',
      purpose: 'ରୋଗ ନିରାକରଣ ଉଦ୍ଦେଶ୍ୟ',
      activeDose: 'ନିର୍ଦ୍ଦିଷ୍ଟ ଔଷଧ ବିବରଣୀ',
    },
    hi: {
      title: 'आज की दवाइयां',
      viewPrescription: 'पर्चा देखें',
      morning: 'सुबह',
      afternoon: 'दोपहर',
      night: 'रात',
      taken: 'ली गई',
      upcoming: 'आगामी',
      markTaken: 'दवा ले ली',
      undo: 'वापस लें',
      takeWithFood: 'भोजन के साथ लें',
      tapToExpand: 'दवा विवरण देखने के लिए टैप करें',
      purpose: 'चिकित्सीय उद्देश्य',
      activeDose: 'विशिष्ट खुराक विवरण',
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
    undo: 'Undo',
    takeWithFood: 'Take with food',
    tapToExpand: 'Tap to view medicine details',
    purpose: 'Clinical Purpose',
    activeDose: 'Selected Dose Details',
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

  // Speak speech synthesis audio instructions
  const handleSpeak = (e: React.MouseEvent, item: MedicineItem) => {
    e.stopPropagation();
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    setPlayingId(item.id);

    const utterance = new SpeechSynthesisUtterance(item.instructions[language]);
    utterance.lang = language === 'hi' ? 'hi-IN' : language === 'or' ? 'en-IN' : 'en-IN';
    utterance.rate = 0.9;
    utterance.onend = () => setPlayingId(null);
    utterance.onerror = () => setPlayingId(null);
    window.speechSynthesis.speak(utterance);
  };

  const selectedMed = medicines.find((m) => m.timing === selectedPeriod) || medicines[0];

  return (
    <div className="w-full bg-white rounded-3xl p-5 border border-[#E4EAF2] shadow-xs space-y-3.5 transition-all">
      {/* Header Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center">
            <Pill size={16} />
          </div>
          <h3 className="text-[17px] font-bold text-[#172B45] tracking-tight">
            {t.title}
          </h3>
        </div>

        <button
          type="button"
          onClick={onViewPrescription}
          className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2878C7] hover:text-[#1F67B5] transition-colors group cursor-pointer"
        >
          <span>{t.viewPrescription}</span>
          <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* 3 Period Cards in Grid with Medicine Names Front & Center */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {/* ================================================================ */}
        {/* 1. MORNING CARD (METFORMIN 500mg)                                */}
        {/* ================================================================ */}
        {(() => {
          const m = medicines[0];
          const isSelected = selectedPeriod === 'MORNING';
          return (
            <div
              onClick={() => {
                setSelectedPeriod('MORNING');
                onSelectPeriod?.('MORNING');
              }}
              className={`rounded-2xl p-3 flex flex-col justify-between cursor-pointer transition-all relative group ${
                isSelected
                  ? 'bg-[#FFF9EB] border-2 border-[#F59E0B] shadow-xs ring-2 ring-[#F59E0B]/15'
                  : 'bg-[#FFF9EB]/70 border border-[#FDE68A]/70 hover:bg-[#FFF9EB] hover:border-[#F59E0B]/60'
              }`}
            >
              {/* Top Row: Icon + Time Label + Speaker */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center text-[#F59E0B]">
                    <Sunrise size={14} />
                  </div>
                  <span className="text-[10px] font-bold text-amber-900/80 uppercase tracking-wider">
                    {t.morning}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => handleSpeak(e, m)}
                  className={`p-1 rounded-full text-amber-700/70 hover:text-amber-900 transition-colors ${
                    playingId === m.id ? 'animate-pulse text-amber-900 bg-amber-200' : ''
                  }`}
                  title="Listen to medicine instructions"
                >
                  <Volume2 size={13} />
                </button>
              </div>

              {/* Middle: Prominent Medicine Name & Dosage */}
              <div className="mt-2.5 space-y-0.5">
                <div className="flex items-center gap-1 text-[#172B45]">
                  <Pill size={11} className="text-[#F59E0B] shrink-0" />
                  <h4 className="text-[13px] sm:text-[14px] font-extrabold text-[#172B45] leading-tight truncate">
                    {m.name}
                  </h4>
                </div>
                <p className="text-[10px] font-semibold text-amber-900/70 truncate pl-3.5">
                  {m.dosage}
                </p>
                <p className="text-[9px] text-[#64748B] truncate pl-3.5">
                  {m.timeLabel}
                </p>
              </div>

              {/* Bottom: Interactive Status Pill */}
              <div className="mt-2.5 pt-1 border-t border-amber-200/50">
                <button
                  type="button"
                  onClick={(e) => toggleTaken(e, m.id)}
                  className={`w-full py-0.5 px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center gap-1 transition-all ${
                    m.taken
                      ? 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0] shadow-2xs hover:bg-emerald-100'
                      : 'bg-white text-amber-800 border border-amber-300 hover:bg-amber-50'
                  }`}
                >
                  {m.taken ? (
                    <>
                      <Check size={10} strokeWidth={3} />
                      <span>{t.taken}</span>
                    </>
                  ) : (
                    <>
                      <Clock size={10} />
                      <span>{t.upcoming}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })()}

        {/* ================================================================ */}
        {/* 2. AFTERNOON CARD (VITAMIN D3 & B12)                             */}
        {/* ================================================================ */}
        {(() => {
          const m = medicines[1];
          const isSelected = selectedPeriod === 'AFTERNOON';
          return (
            <div
              onClick={() => {
                setSelectedPeriod('AFTERNOON');
                onSelectPeriod?.('AFTERNOON');
              }}
              className={`rounded-2xl p-3 flex flex-col justify-between cursor-pointer transition-all relative group ${
                isSelected
                  ? 'bg-[#F0F7FF] border-2 border-[#2878C7] shadow-xs ring-2 ring-[#2878C7]/15'
                  : 'bg-[#F0F7FF]/70 border border-[#BFDBFE]/70 hover:bg-[#F0F7FF] hover:border-[#2878C7]/60'
              }`}
            >
              {/* Top Row: Icon + Time Label + Speaker */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-[#2878C7]">
                    <Sun size={14} />
                  </div>
                  <span className="text-[10px] font-bold text-blue-900/80 uppercase tracking-wider">
                    {t.afternoon}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => handleSpeak(e, m)}
                  className={`p-1 rounded-full text-blue-700/70 hover:text-blue-900 transition-colors ${
                    playingId === m.id ? 'animate-pulse text-blue-900 bg-blue-200' : ''
                  }`}
                  title="Listen to medicine instructions"
                >
                  <Volume2 size={13} />
                </button>
              </div>

              {/* Middle: Prominent Medicine Name & Dosage */}
              <div className="mt-2.5 space-y-0.5">
                <div className="flex items-center gap-1 text-[#172B45]">
                  <Pill size={11} className="text-[#2878C7] shrink-0" />
                  <h4 className="text-[13px] sm:text-[14px] font-extrabold text-[#172B45] leading-tight truncate">
                    {m.name}
                  </h4>
                </div>
                <p className="text-[10px] font-semibold text-blue-900/70 truncate pl-3.5">
                  {m.dosage}
                </p>
                <p className="text-[9px] text-[#64748B] truncate pl-3.5">
                  {m.timeLabel}
                </p>
              </div>

              {/* Bottom: Interactive Status Pill */}
              <div className="mt-2.5 pt-1 border-t border-blue-200/50">
                <button
                  type="button"
                  onClick={(e) => toggleTaken(e, m.id)}
                  className={`w-full py-0.5 px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center gap-1 transition-all ${
                    m.taken
                      ? 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0] shadow-2xs hover:bg-emerald-100'
                      : 'bg-white text-blue-800 border border-blue-300 hover:bg-blue-50'
                  }`}
                >
                  {m.taken ? (
                    <>
                      <Check size={10} strokeWidth={3} />
                      <span>{t.taken}</span>
                    </>
                  ) : (
                    <>
                      <Clock size={10} />
                      <span>{t.upcoming}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })()}

        {/* ================================================================ */}
        {/* 3. NIGHT CARD (TELMISARTAN 40mg)                                 */}
        {/* ================================================================ */}
        {(() => {
          const m = medicines[2];
          const isSelected = selectedPeriod === 'NIGHT';
          return (
            <div
              onClick={() => {
                setSelectedPeriod('NIGHT');
                onSelectPeriod?.('NIGHT');
              }}
              className={`rounded-2xl p-3 flex flex-col justify-between cursor-pointer transition-all relative group ${
                isSelected
                  ? 'bg-[#F6F3FF] border-2 border-[#8B5CF6] shadow-xs ring-2 ring-[#8B5CF6]/15'
                  : 'bg-[#F6F3FF]/70 border border-[#DDD6FE]/70 hover:bg-[#F6F3FF] hover:border-[#8B5CF6]/60'
              }`}
            >
              {/* Top Row: Icon + Time Label + Speaker */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center text-[#8B5CF6]">
                    <Moon size={14} />
                  </div>
                  <span className="text-[10px] font-bold text-purple-900/80 uppercase tracking-wider">
                    {t.night}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => handleSpeak(e, m)}
                  className={`p-1 rounded-full text-purple-700/70 hover:text-purple-900 transition-colors ${
                    playingId === m.id ? 'animate-pulse text-purple-900 bg-purple-200' : ''
                  }`}
                  title="Listen to medicine instructions"
                >
                  <Volume2 size={13} />
                </button>
              </div>

              {/* Middle: Prominent Medicine Name & Dosage */}
              <div className="mt-2.5 space-y-0.5">
                <div className="flex items-center gap-1 text-[#172B45]">
                  <Pill size={11} className="text-[#8B5CF6] shrink-0" />
                  <h4 className="text-[13px] sm:text-[14px] font-extrabold text-[#172B45] leading-tight truncate">
                    {m.name}
                  </h4>
                </div>
                <p className="text-[10px] font-semibold text-purple-900/70 truncate pl-3.5">
                  {m.dosage}
                </p>
                <p className="text-[9px] text-[#64748B] truncate pl-3.5">
                  {m.timeLabel}
                </p>
              </div>

              {/* Bottom: Interactive Status Pill */}
              <div className="mt-2.5 pt-1 border-t border-purple-200/50">
                <button
                  type="button"
                  onClick={(e) => toggleTaken(e, m.id)}
                  className={`w-full py-0.5 px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center gap-1 transition-all ${
                    m.taken
                      ? 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0] shadow-2xs hover:bg-emerald-100'
                      : 'bg-white text-purple-800 border border-purple-300 hover:bg-purple-50'
                  }`}
                >
                  {m.taken ? (
                    <>
                      <Check size={10} strokeWidth={3} />
                      <span>{t.taken}</span>
                    </>
                  ) : (
                    <>
                      <Clock size={10} />
                      <span>{t.upcoming}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })()}
      </div>

      {/* ==================================================================== */}
      {/* CREATIVE SPOTLIGHT TRAY: EXPANDED ACTIVE DOSE DETAILS ON FRONT SCREEN */}
      {/* ==================================================================== */}
      <div className="rounded-2xl p-3.5 bg-gradient-to-r from-slate-50 to-[#F5F7FB] border border-[#E4EAF2] space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* Pill Capsule Graphical Badge */}
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-2xs ${
                selectedMed.timing === 'MORNING'
                  ? 'bg-amber-100 text-amber-700'
                  : selectedMed.timing === 'AFTERNOON'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-purple-100 text-purple-700'
              }`}
            >
              <Pill size={18} />
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-[#172B45]">
                  {selectedMed.genericName}
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-white border border-[#E4EAF2] text-[#64748B]">
                  {selectedMed.brandName}
                </span>
              </div>
              <p className="text-[11px] text-[#2878C7] font-medium">
                {selectedMed.foodRelation} • {selectedMed.timeLabel}
              </p>
            </div>
          </div>

          {/* Quick Voice Playback for Selected Medicine */}
          <button
            type="button"
            onClick={(e) => handleSpeak(e, selectedMed)}
            className={`p-2 rounded-xl border border-slate-200 bg-white hover:border-blue-300 text-slate-600 transition-all ${
              playingId === selectedMed.id ? 'bg-[#2878C7] text-white border-[#2878C7] animate-pulse' : ''
            }`}
            title="Listen to medicine instructions in audio"
          >
            <Volume2 size={16} />
          </button>
        </div>

        {/* Clinical Indication & Instruction Banner */}
        <div className="flex items-start justify-between gap-3 text-xs pt-1 border-t border-slate-200/60">
          <div className="space-y-0.5">
            <span className="text-[10px] text-[#64748B] font-bold uppercase tracking-wider block">
              {t.purpose}: {selectedMed.indication[language]}
            </span>
            <p className="text-[11px] text-[#172B45] font-medium leading-relaxed italic">
              "{selectedMed.instructions[language]}"
            </p>
          </div>

          {/* Direct Mark as Taken / Undo Toggle */}
          <button
            type="button"
            onClick={(e) => toggleTaken(e, selectedMed.id)}
            className={`px-3 py-1.5 rounded-xl font-bold text-xs shrink-0 transition-all active:scale-95 shadow-2xs ${
              selectedMed.taken
                ? 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0] hover:bg-emerald-100'
                : 'bg-[#2878C7] hover:bg-[#1F67B5] text-white'
            }`}
          >
            {selectedMed.taken ? (
              <span className="flex items-center gap-1">
                <CheckCircle2 size={13} />
                {t.taken} ({selectedMed.takenTime || 'Logged'})
              </span>
            ) : (
              <span>{t.markTaken}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
