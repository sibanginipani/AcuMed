import React, { useState } from 'react';
import { Pill, Sun, Moon, Sunrise, ChevronRight, Check, Clock, Volume2 } from 'lucide-react';
import { Language } from '../../../types';

interface MedicineScheduleItem {
  id: string;
  name: string;
  dosage: string;
  timing: 'MORNING' | 'AFTERNOON' | 'NIGHT';
  taken: boolean;
  instructions: {
    en: string;
    or: string;
    hi: string;
  };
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
  const [schedule, setSchedule] = useState<MedicineScheduleItem[]>([
    {
      id: 'med-1',
      name: 'Metformin 500mg',
      dosage: '1 tablet with breakfast',
      timing: 'MORNING',
      taken: true,
      instructions: {
        en: 'Metformin 500 milligram: 1 tablet in the morning with breakfast for blood sugar.',
        or: 'ମେଟଫର୍ମିନ୍ ୫୦୦ ମିଲିଗ୍ରାମ୍: ସକାଳେ ଜଳଖିଆ ସହିତ ଗୋଟିଏ ବଟିକା ରକ୍ତ ଶର୍କରା ନିୟନ୍ତ୍ରଣ ପାଇଁ।',
        hi: 'मेटफॉर्मिन 500 मिलीग्राम: सुबह नाश्ते के साथ 1 गोली शुगर नियंत्रण के लिए।',
      },
    },
    {
      id: 'med-2',
      name: 'Vitamin D3 & B12',
      dosage: '1 capsule after lunch',
      timing: 'AFTERNOON',
      taken: false,
      instructions: {
        en: 'Vitamin D3 and B12: 1 capsule in the afternoon after lunch.',
        or: 'ଭିଟାମିନ୍ ଡି୩ ଓ ବି୧୨: ମଧ୍ୟାହ୍ନ ଭୋଜନ ପରେ ଗୋଟିଏ କ୍ୟାପସୁଲ୍।',
        hi: 'विटामिन डी3 और बी12: दोपहर के भोजन के बाद 1 कैप्सूल।',
      },
    },
    {
      id: 'med-3',
      name: 'Telmisartan 40mg',
      dosage: '1 tablet after dinner',
      timing: 'NIGHT',
      taken: false,
      instructions: {
        en: 'Telmisartan 40 milligram: 1 tablet at night after dinner for blood pressure.',
        or: 'ଟେଲମିସାର୍ଟାନ୍ ୪୦ ମିଲିଗ୍ରାମ୍: ରାତ୍ରିଭୋଜନ ପରେ ଗୋଟିଏ ବଟିକା ରକ୍ତଚାପ ନିୟନ୍ତ୍ରଣ ପାଇଁ।',
        hi: 'टेल्मीसार्टन 40 मिलीग्राम: रात के भोजन के बाद 1 गोली बीपी नियंत्रण के लिए।',
      },
    },
  ]);

  const [playingId, setPlayingId] = useState<string | null>(null);

  const t = {
    en: {
      title: "Today's Medicines",
      viewPrescription: 'View Prescription',
      morning: 'Morning',
      afternoon: 'Afternoon',
      night: 'Night',
      medCount: '1 Medicine',
      taken: 'Taken',
      upcoming: 'Upcoming',
    },
    or: {
      title: 'ଆଜିର ଔଷଧ ସାରଣୀ',
      viewPrescription: 'ପ୍ରେସକ୍ରିପସନ୍ ଦେଖନ୍ତୁ',
      morning: 'ସକାଳ',
      afternoon: 'ମଧ୍ୟାହ୍ନ',
      night: 'ରାତି',
      medCount: '୧ଟି ଔଷଧ',
      taken: 'ଖିଆସରିଛି',
      upcoming: 'ବାକି ଅଛି',
    },
    hi: {
      title: 'आज की दवाइयां',
      viewPrescription: 'पर्चा देखें',
      morning: 'सुबह',
      afternoon: 'दोपहर',
      night: 'रात',
      medCount: '1 दवाई',
      taken: 'ली गई',
      upcoming: 'आगामी',
    },
  }[language] || {
    title: "Today's Medicines",
    viewPrescription: 'View Prescription',
    morning: 'Morning',
    afternoon: 'Afternoon',
    night: 'Night',
    medCount: '1 Medicine',
    taken: 'Taken',
    upcoming: 'Upcoming',
  };

  const handleSpeak = (e: React.MouseEvent, item: MedicineScheduleItem) => {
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

  return (
    <div className="w-full bg-white rounded-3xl p-5 border border-[#E4EAF2] shadow-xs space-y-3.5">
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

      {/* 3 Horizontal Cards in Grid */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {/* 1. Morning Card */}
        <div
          onClick={() => onSelectPeriod?.('MORNING')}
          className="rounded-2xl p-3 bg-[#FFF9EB] border border-[#FDE68A]/60 flex flex-col justify-between cursor-pointer hover:shadow-xs transition-all relative group"
        >
          <div className="flex items-center justify-between">
            <div className="w-7 h-7 rounded-full bg-amber-100 flex items-center justify-center text-[#F59E0B]">
              <Sunrise size={16} />
            </div>
            {/* Audio speaker button */}
            <button
              type="button"
              onClick={(e) => handleSpeak(e, schedule[0])}
              className={`p-1 rounded-full text-amber-700/70 hover:text-amber-800 transition-colors ${
                playingId === schedule[0].id ? 'animate-pulse text-amber-900 bg-amber-200' : ''
              }`}
              title="Listen to medicine instructions"
            >
              <Volume2 size={13} />
            </button>
          </div>

          <div className="mt-2">
            <h4 className="text-[14px] font-bold text-[#172B45] leading-tight">
              {t.morning}
            </h4>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              {t.medCount}
            </p>
          </div>

          <div className="mt-2.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0] text-[10px] font-bold">
              <Check size={10} strokeWidth={3} />
              {t.taken}
            </span>
          </div>
        </div>

        {/* 2. Afternoon Card */}
        <div
          onClick={() => onSelectPeriod?.('AFTERNOON')}
          className="rounded-2xl p-3 bg-[#F0F7FF] border border-[#BFDBFE]/70 flex flex-col justify-between cursor-pointer hover:shadow-xs transition-all relative group"
        >
          <div className="flex items-center justify-between">
            <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-[#2878C7]">
              <Sun size={16} />
            </div>
            {/* Audio speaker button */}
            <button
              type="button"
              onClick={(e) => handleSpeak(e, schedule[1])}
              className={`p-1 rounded-full text-blue-700/70 hover:text-blue-800 transition-colors ${
                playingId === schedule[1].id ? 'animate-pulse text-blue-900 bg-blue-200' : ''
              }`}
              title="Listen to medicine instructions"
            >
              <Volume2 size={13} />
            </button>
          </div>

          <div className="mt-2">
            <h4 className="text-[14px] font-bold text-[#172B45] leading-tight">
              {t.afternoon}
            </h4>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              {t.medCount}
            </p>
          </div>

          <div className="mt-2.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] text-[10px] font-bold">
              <Clock size={10} />
              {t.upcoming}
            </span>
          </div>
        </div>

        {/* 3. Night Card */}
        <div
          onClick={() => onSelectPeriod?.('NIGHT')}
          className="rounded-2xl p-3 bg-[#F6F3FF] border border-[#DDD6FE]/70 flex flex-col justify-between cursor-pointer hover:shadow-xs transition-all relative group"
        >
          <div className="flex items-center justify-between">
            <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center text-[#8B5CF6]">
              <Moon size={16} />
            </div>
            {/* Audio speaker button */}
            <button
              type="button"
              onClick={(e) => handleSpeak(e, schedule[2])}
              className={`p-1 rounded-full text-purple-700/70 hover:text-purple-800 transition-colors ${
                playingId === schedule[2].id ? 'animate-pulse text-purple-900 bg-purple-200' : ''
              }`}
              title="Listen to medicine instructions"
            >
              <Volume2 size={13} />
            </button>
          </div>

          <div className="mt-2">
            <h4 className="text-[14px] font-bold text-[#172B45] leading-tight">
              {t.night}
            </h4>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              {t.medCount}
            </p>
          </div>

          <div className="mt-2.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#64748B] border border-[#CBD5E1] text-[10px] font-bold">
              <Clock size={10} />
              {t.upcoming}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
