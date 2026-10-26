/**
 * ==============================================================================
 * AcuMed Care Wallet (Apple iOS Health Style)
 * File: src/components/patient/PatientWallet.tsx
 * 
 * Design:
 * Beautiful, ultra-slick Apple Health style layout.
 * - Rounded-3xl squircle cards with subtle layered shadows
 * - Apple-style Day & Night schedule with vibrant gradient badges
 * - iOS-style alert banner with refined pastel tints
 * - Interactive 'Listen to visit summary' button with smooth gradient
 * ==============================================================================
 */

import React, { useState } from 'react';
import { Language } from '../../types';
import { Clock, Sun, Moon, AlertTriangle, FileText, ChevronRight, FolderOpen, Volume2, CheckCircle2, ShieldCheck, Stethoscope } from 'lucide-react';

interface PatientWalletProps {
  language: Language;
  onBack: () => void;
}

export const PatientWallet: React.FC<PatientWalletProps> = ({
  language,
}) => {
  const [morningTaken, setMorningTaken] = useState(true);
  const [nightTaken, setNightTaken] = useState(false);

  const t = {
    en: {
      eyebrow: 'CARE WALLET',
      title: 'Your care, in one place.',
      subtitle: '14 October • General medicine',
      card1Title: "Today's Visit",
      card1Badge: 'GM-032 • Active',
      doctorName: 'Dr. Debi Prasad Jena, MD',
      doctorDept: 'General Medicine OPD • Consultation Note Signed',
      prescriptionActive: '2 Prescribed Medicines • Schedule Active',
      card2Title: 'Medication Schedule',
      morningLabel: 'Morning • With Breakfast',
      morningMed: 'Metformin 500mg',
      morningDose: '1 tablet (Blood sugar control)',
      nightLabel: 'Night • After Dinner',
      nightMed: 'Telmisartan 40mg',
      nightDose: '1 tablet (Blood pressure control)',
      takenStatus: 'Taken',
      markTaken: 'Mark as taken',
      redAlert: 'Experiencing worsening breathlessness, chest discomfort, or severe weakness? Please alert staff immediately, or dial 108 / 112 in an emergency.',
      card3Title: 'Medical Records',
      doc1Title: 'OPD Consultation & Prescription',
      doc1Sub: 'Signed digital note • 2 pages',
      viewDocsBtn: 'Open Digital Records',
      listenSummaryBtn: 'Listen to Visit Summary',
    },
    hi: {
      eyebrow: 'केयर वॉलेट',
      title: 'आपकी स्वास्थ्य जानकारी, एक जगह।',
      subtitle: '14 अक्टूबर • सामान्य चिकित्सा',
      card1Title: 'आज का परामर्श',
      card1Badge: 'GM-032 • सक्रिय',
      doctorName: 'डॉ. देबी प्रसाद जेना, एमडी',
      doctorDept: 'सामान्य चिकित्सा ओपीडी • परामर्श पूर्ण',
      prescriptionActive: '2 निर्धारित दवाएं • दिनचर्या सक्रिय',
      card2Title: 'दवा समय सारणी',
      morningLabel: 'सुबह • नाश्ते के साथ',
      morningMed: 'मेटफॉर्मिन 500mg',
      morningDose: '1 गोली (शुगर नियंत्रण)',
      nightLabel: 'रात • भोजन के बाद',
      nightMed: 'टेल्मीसार्टन 40mg',
      nightDose: '1 गोली (रक्तचाप नियंत्रण)',
      takenStatus: 'ली जा चुकी',
      markTaken: 'दवा लें',
      redAlert: 'सांस लेने में तकलीफ़, छाती में दर्द या अत्यधिक कमजोरी? तुरंत अस्पताल स्टाफ को बताएं, या 108 / 112 पर कॉल करें।',
      card3Title: 'चिकित्सा दस्तावेज़',
      doc1Title: 'ओपीडी पर्चा व परामर्श पत्र',
      doc1Sub: 'हस्ताक्षरित डिजिटल पर्चा • 2 पृष्ठ',
      viewDocsBtn: 'डिजिटल दस्तावेज़ देखें',
      listenSummaryBtn: 'विज़िट सारांश सुनें',
    },
    or: {
      eyebrow: 'ହେଲ୍ଥ ୱାଲେଟ୍',
      title: 'ଆପଣଙ୍କ ଚିକିତ୍ସା ତଥ୍ୟ, ଏକାଠି।',
      subtitle: '୧୪ ଅକ୍ଟୋବର • ଜେନେରାଲ୍ ମେଡିସିନ୍',
      card1Title: 'ଆଜିର ଡାକ୍ତରୀ ପରାମର୍ଶ',
      card1Badge: 'GM-032 • ସକ୍ରିୟ',
      doctorName: 'ଡାକ୍ତର ଦେବୀ ପ୍ରସାଦ ଜେନା, ଏମଡି',
      doctorDept: 'ଜେନେରାଲ୍ ମେଡିସିନ୍ ଓପିଡି • ସ୍ୱାକ୍ଷରିତ ନୋଟ୍',
      prescriptionActive: '୨ଟି ଔଷଧ ନିର୍ଦ୍ଦେଶ • ସାରଣୀ ସକ୍ରିୟ',
      card2Title: 'ଔଷଧ ସମୟ ସାରଣୀ',
      morningLabel: 'ସକାଳେ • ଜଳଖିଆ ସହିତ',
      morningMed: 'ମେଟଫର୍ମିନ୍ ୫୦୦ମିଗ୍ରା',
      morningDose: '୧ଟି ବଟିକା (ରକ୍ତ ଶର୍କରା ନିୟନ୍ତ୍ରଣ)',
      nightLabel: 'ରାତିରେ • ରାତ୍ରିଭୋଜନ ପରେ',
      nightMed: 'ଟେଲମିସାର୍ଟାନ୍ ୪୦ମିଗ୍ରା',
      nightDose: '୧ଟି ବଟିକା (ରକ୍ତଚାପ ନିୟନ୍ତ୍ରଣ)',
      takenStatus: 'ଖିଆସରିଛି',
      markTaken: 'ଏବେ ଖାଆନ୍ତୁ',
      redAlert: 'ନିଶ୍ୱାସ କଷ୍ଟ, ଛାତି ଯନ୍ତ୍ରଣା ବା ଅତ୍ୟଧିକ ଦୁର୍ବଳତା ହେଉଛି କି? ତୁରନ୍ତ ଡାକ୍ତରଖାନା କର୍ମଚାରୀଙ୍କୁ ଜଣାନ୍ତୁ ବା ୧୦୮ / ୧୧୨ କଲ୍ କରନ୍ତୁ।',
      card3Title: 'ଚିକିତ୍ସା ଡକ୍ୟୁମେଣ୍ଟ୍',
      doc1Title: 'ଓପିଡି ପ୍ରେସକ୍ରିପସନ୍ ନୋଟ୍',
      doc1Sub: 'ସ୍ୱାକ୍ଷରିତ ଡିଜିଟାଲ୍ ରେକର୍ଡ • ୨ ପୃଷ୍ଠା',
      viewDocsBtn: 'ଡିଜିଟାଲ୍ ଡକ୍ୟୁମେଣ୍ଟ୍ ଖୋଲନ୍ତୁ',
      listenSummaryBtn: 'ସମ୍ପୂର୍ଣ୍ଣ ସାରାଂଶ ଶୁଣନ୍ତୁ',
    },
  }[language];

  const handleSpeakSummary = () => {
    if ('speechSynthesis' in window) {
      const text = `${t.card1Title}. ${t.doctorName}. ${t.prescriptionActive}. ${t.morningLabel}: ${t.morningMed}. ${t.nightLabel}: ${t.nightMed}.`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'or' ? 'or-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="flex flex-col space-y-4 animate-fadeIn font-sans pb-2">
      {/* Sleek Apple Large Title Header */}
      <div className="pt-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#28665C]" />
          <p className="text-[11px] font-bold tracking-wider text-[#28665C] uppercase">
            {t.eyebrow}
          </p>
        </div>
        <h2 className="text-[26px] font-black text-[#203B38] tracking-tight leading-tight">
          {t.title}
        </h2>
        <p className="text-xs text-slate-500 font-medium mt-1">
          {t.subtitle}
        </p>
      </div>

      {/* Card 1: Today's Visit (Apple Health style) */}
      <div className="p-4 bg-white rounded-3xl border border-slate-200/70 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center text-[#28665C]">
              <Stethoscope size={18} />
            </div>
            <div>
              <p className="text-xs font-bold text-[#203B38]">
                {t.card1Title}
              </p>
              <p className="text-[11px] text-slate-500">
                {t.doctorDept}
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#E7F0E9] text-[#28665C] border border-[#28665C]/15">
            {t.card1Badge}
          </span>
        </div>

        <div className="p-3 bg-[#F8FAF9] rounded-2xl border border-slate-100 flex items-center justify-between">
          <p className="text-xs font-bold text-[#203B38]">
            {t.doctorName}
          </p>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#28665C]">
            <Clock size={13} />
            <span>{t.prescriptionActive}</span>
          </div>
        </div>
      </div>

      {/* Card 2: Day and Night Schedule (Vibrant Apple iOS Segmented Cards) */}
      <div className="p-4 bg-white rounded-3xl border border-slate-200/70 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-[#203B38]">
            {t.card2Title}
          </h3>
          <span className="text-[10px] font-semibold text-slate-400">
            Tap to mark taken
          </span>
        </div>

        <div className="space-y-2.5">
          {/* Morning Dose */}
          <div 
            onClick={() => setMorningTaken(!morningTaken)}
            className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
              morningTaken
                ? 'bg-gradient-to-r from-emerald-50/70 to-teal-50/40 border-emerald-200/70'
                : 'bg-gradient-to-br from-amber-50/60 to-orange-50/30 border-amber-200/60 hover:border-amber-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100/90 text-amber-700 flex items-center justify-center shrink-0 shadow-xs">
                <Sun size={20} className="stroke-[2.2]" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800/80">
                  {t.morningLabel}
                </p>
                <p className="text-sm font-bold text-[#203B38]">
                  {t.morningMed}
                </p>
                <p className="text-[11px] text-slate-500 font-medium">
                  {t.morningDose}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              {morningTaken ? (
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                  <CheckCircle2 size={13} />
                  <span>{t.takenStatus}</span>
                </div>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-white text-amber-800 text-[11px] font-bold border border-amber-300 shadow-xs">
                  {t.markTaken}
                </span>
              )}
            </div>
          </div>

          {/* Night Dose */}
          <div 
            onClick={() => setNightTaken(!nightTaken)}
            className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
              nightTaken
                ? 'bg-gradient-to-r from-emerald-50/70 to-teal-50/40 border-emerald-200/70'
                : 'bg-gradient-to-br from-indigo-50/60 to-blue-50/30 border-indigo-200/60 hover:border-indigo-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-100/90 text-indigo-700 flex items-center justify-center shrink-0 shadow-xs">
                <Moon size={20} className="stroke-[2.2]" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-800/80">
                  {t.nightLabel}
                </p>
                <p className="text-sm font-bold text-[#203B38]">
                  {t.nightMed}
                </p>
                <p className="text-[11px] text-slate-500 font-medium">
                  {t.nightDose}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              {nightTaken ? (
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                  <CheckCircle2 size={13} />
                  <span>{t.takenStatus}</span>
                </div>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-white text-indigo-800 text-[11px] font-bold border border-indigo-300 shadow-xs">
                  {t.markTaken}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Card 3: Apple iOS System Warning Banner */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-rose-50 to-orange-50/60 border border-rose-200/70 flex items-start gap-2.5 shadow-xs">
        <AlertTriangle size={18} className="text-rose-600 shrink-0 mt-0.5" />
        <p className="text-xs text-rose-900 leading-snug font-medium">
          {t.redAlert}
        </p>
      </div>

      {/* Card 4: Documents (Apple Files style list) */}
      <div className="p-4 bg-white rounded-3xl border border-slate-200/70 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
        <h3 className="text-sm font-black text-[#203B38]">
          {t.card3Title}
        </h3>

        <div className="flex items-center justify-between p-3 bg-[#F8FAF9] rounded-2xl border border-slate-100 hover:border-slate-300 transition-colors cursor-pointer group">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center text-[#28665C]">
              <FileText size={18} />
            </div>
            <div>
              <p className="text-xs font-bold text-[#203B38] group-hover:text-[#28665C] transition-colors">
                {t.doc1Title}
              </p>
              <p className="text-[10px] text-slate-500 font-medium">
                {t.doc1Sub}
              </p>
            </div>
          </div>
          <ChevronRight size={16} className="text-slate-400 group-hover:text-[#28665C] group-hover:translate-x-0.5 transition-all" />
        </div>

        <button
          type="button"
          className="w-full h-11 rounded-2xl bg-slate-50 hover:bg-slate-100 active:scale-[0.99] border border-slate-200/80 text-[#203B38] font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs"
        >
          <FolderOpen size={15} className="text-[#28665C]" />
          <span>{t.viewDocsBtn}</span>
        </button>
      </div>

      {/* Primary Apple-style Haptic Gradient Button */}
      <div className="pt-1">
        <button
          type="button"
          onClick={handleSpeakSummary}
          className="w-full h-13 rounded-2xl bg-gradient-to-r from-[#28665C] to-[#1F4E46] hover:brightness-105 active:scale-[0.98] text-white font-bold text-sm shadow-[0_8px_20px_rgba(40,102,92,0.25)] flex items-center justify-center gap-2 transition-all"
        >
          <Volume2 size={18} />
          <span>{t.listenSummaryBtn}</span>
        </button>
      </div>
    </div>
  );
};

export default PatientWallet;
