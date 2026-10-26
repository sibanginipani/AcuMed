import React, { useState } from 'react';
import { Language } from '../../types';
import { Wind, Hand, Check, HandHelping, Volume2 } from 'lucide-react';

interface ElderlyIntakeProps {
  language: Language;
  onComplete: () => void;
  onBack: () => void;
}

export const ElderlyIntake: React.FC<ElderlyIntakeProps> = ({
  language,
  onComplete,
}) => {
  const [currentIdx, setCurrentIdx] = useState<number>(0);

  const questions = {
    en: [
      'Are you having trouble breathing now?',
      'Do you have severe chest pain or pressure?',
      'Did you faint, collapse or feel unusually confused today?',
    ],
    hi: [
      'क्या आपको अभी सांस लेने में तकलीफ़ हो रही है?',
      'क्या आपको छाती में तेज़ दर्द या भारीपन महसूस हो रहा है?',
      'क्या आप आज बेहोश हुए या अचानक भ्रमित महसूस कर रहे हैं?',
    ],
    or: [
      'ଆପଣଙ୍କୁ ଏବେ ନିଶ୍ୱାସ ନେବାରେ କଷ୍ଟ ହେଉଛି କି?',
      'ଆପଣଙ୍କ ଛାତିରେ ଭୀଷଣ ଯନ୍ତ୍ରଣା ବା ଚାପ ଅନୁଭବ ହେଉଛି କି?',
      'ଆପଣ ଆଜି ହଠାତ୍ ମୁଣ୍ଡ ବୁଲାଇ ପଡ଼ିଯାଇଥିଲେ କି?',
    ],
  }[language];

  const currentQ = questions[currentIdx];

  const t = {
    en: {
      eyebrow: `SAFETY CHECK • ${currentIdx + 1} OF ${questions.length}`,
      largeTextBadge: 'AA Large text • no auto-advance',
      listenAgain: 'Listen again',
      speedLabel: '0.85×',
      yesBtn: 'Yes • get nurse',
      noBtn: 'No',
      askNurseBtn: 'Ask nurse to help answer',
    },
    hi: {
      eyebrow: `सुरक्षा जांच • ${currentIdx + 1} / ${questions.length}`,
      largeTextBadge: 'AA बड़े अक्षर • बिना जल्दबाज़ी',
      listenAgain: 'दोबारा सुनें',
      speedLabel: '0.85×',
      yesBtn: 'हाँ • नर्स को बुलाएं',
      noBtn: 'नहीं',
      askNurseBtn: 'उत्तर देने के लिए नर्स की मदद लें',
    },
    or: {
      eyebrow: `ସୁରକ୍ଷା ଯାଞ୍ଚ • ${currentIdx + 1} / ${questions.length}`,
      largeTextBadge: 'AA ବଡ଼ ଅକ୍ଷର • ଧୀରେ ଧୀରେ',
      listenAgain: 'ପୁଣି ଥରେ ଶୁଣନ୍ତୁ',
      speedLabel: '0.85×',
      yesBtn: 'ହଁ • ନର୍ସଙ୍କୁ ଡାକନ୍ତୁ',
      noBtn: 'ନାହିଁ',
      askNurseBtn: 'ଉତ୍ତର ଦେବା ପାଇଁ ନର୍ସଙ୍କ ସହାୟତା ନିଅନ୍ତୁ',
    },
  }[language];

  const handleSpeak = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(currentQ);
      utterance.rate = 0.85; // slower speed for senior citizens
      utterance.lang = language === 'or' ? 'or-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleAnswer = (isYes: boolean) => {
    if (isYes) {
      onComplete();
    } else {
      if (currentIdx < questions.length - 1) {
        setCurrentIdx((prev) => prev + 1);
      } else {
        onComplete();
      }
    }
  };

  return (
    <div className="flex flex-col space-y-5">
      {/* Header */}
      <div>
        <p className="text-[12px] font-bold tracking-wider text-[#657671] uppercase mb-1">
          {t.eyebrow}
        </p>
        <h2 className="text-[30px] font-bold text-[#203B38] leading-tight mb-2">
          {currentQ}
        </h2>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] text-[12px] font-semibold text-[#28665C]">
          <span>{t.largeTextBadge}</span>
        </div>
      </div>

      {/* Breathing Cue Icon & Visualizer */}
      <div className="py-2 flex justify-center">
        <div className="w-24 h-24 rounded-full bg-[#E7F0E9] flex items-center justify-center border border-[#DCE5DE] animate-pulse">
          <Wind size={44} className="text-[#28665C]" />
        </div>
      </div>

      {/* Slow Replay Audio Banner */}
      <div
        onClick={handleSpeak}
        className="p-3.5 rounded-2xl bg-[#E7F0E9] border border-[#DCE5DE] flex items-center justify-between cursor-pointer hover:bg-[#dce9df] transition-colors"
      >
        <div className="flex items-center gap-2.5 text-[#203B38] font-bold text-[14px]">
          <Volume2 size={18} className="text-[#28665C]" />
          <span>{t.listenAgain}</span>
        </div>
        <span className="font-mono text-[12px] font-bold text-[#28665C] px-2 py-0.5 rounded-lg bg-white border border-[#DCE5DE]">
          {t.speedLabel}
        </span>
      </div>

      {/* Two Large Tactile Buttons */}
      <div className="space-y-3 pt-2">
        {/* Red YES CTA */}
        <button
          type="button"
          onClick={() => handleAnswer(true)}
          className="w-full h-18 rounded-2xl bg-[#D92D20] hover:bg-[#b82418] active:scale-[0.99] text-white font-bold text-[18px] shadow-sm flex items-center justify-center gap-3 transition-all"
        >
          <Hand size={24} />
          <span>{t.yesBtn}</span>
        </button>

        {/* White NO CTA */}
        <button
          type="button"
          onClick={() => handleAnswer(false)}
          className="w-full h-18 rounded-2xl bg-white hover:bg-slate-50 border-2 border-[#DCE5DE] text-[#203B38] font-bold text-[18px] flex items-center justify-center gap-3 transition-all shadow-xs"
        >
          <Check size={24} className="text-[#28665C]" />
          <span>{t.noBtn}</span>
        </button>
      </div>

      {/* Ask Nurse Control */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onComplete}
          className="w-full py-3 text-center text-[13px] font-semibold text-[#657671] hover:text-[#203B38] flex items-center justify-center gap-2"
        >
          <HandHelping size={16} />
          <span>{t.askNurseBtn}</span>
        </button>
      </div>
    </div>
  );
};

export default ElderlyIntake;
