import React, { useState } from 'react';
import { X, FileText, CheckCircle2, Volume2, Printer, Download, Pill, Stethoscope, Camera, Sparkles } from 'lucide-react';
import { Language } from '../../../../types';

interface PrescriptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
  onScanClick?: () => void;
  customMedicines?: any[];
}

export const PrescriptionsModal: React.FC<PrescriptionsModalProps> = ({
  isOpen,
  onClose,
  language = 'en',
  onScanClick,
  customMedicines,
}) => {
  const [playingId, setPlayingId] = useState<string | null>(null);

  if (!isOpen) return null;

  const t = {
    en: {
      title: 'Digital Prescriptions',
      hospital: 'District Hospital, Kendrapara',
      signedBy: 'Digitally signed by Dr. Debi Prasad Jena, MD (Reg #OD-MED-4421)',
      activeRx: 'Active Prescription',
      issuedDate: 'Issued: Today, 09:45 AM',
      printBtn: 'Print / Save PDF',
      audioPrompt: 'Tap speaker to hear audio instructions in chosen language',
    },
    or: {
      title: 'ଡିଜିଟାଲ୍ ପ୍ରେସକ୍ରିପସନ୍',
      hospital: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ, କେନ୍ଦ୍ରାପଡ଼ା',
      signedBy: 'ଡାକ୍ତର ଦେବୀ ପ୍ରସାଦ ଜେନାଙ୍କ ଦ୍ୱାରା ଡିଜିଟାଲ୍ ସ୍ୱାକ୍ଷରିତ (Reg #OD-MED-4421)',
      activeRx: 'ସକ୍ରିୟ ପ୍ରେସକ୍ରିପସନ୍',
      issuedDate: 'ତାରିଖ: ଆଜି, ସକାଳ ୦୯:୪୫',
      printBtn: 'ପିଡିଏଫ୍ ସେଭ୍ କରନ୍ତୁ',
      audioPrompt: 'ନିର୍ଦ୍ଦେଶ ଶୁଣିବା ପାଇଁ ସ୍ପିକର ବଟନ୍ ଦବାନ୍ତୁ',
    },
    hi: {
      title: 'डिजिटल पर्चे (प्रिस्क्रिप्शन)',
      hospital: 'जिला अस्पताल, केंद्रपाड़ा',
      signedBy: 'डॉ. देबी प्रसाद जेना, एमडी द्वारा डिजिटल हस्ताक्षरित (Reg #OD-MED-4421)',
      activeRx: 'सक्रिय पर्चा',
      issuedDate: 'जारी: आज, सुबह 09:45',
      printBtn: 'प्रिंट / पीडीएफ सेव करें',
      audioPrompt: 'निर्देश सुनने के लिए स्पीकर बटन दबाएं',
    },
  }[language] || {
    title: 'Digital Prescriptions',
    hospital: 'District Hospital, Kendrapara',
    signedBy: 'Digitally signed by Dr. Debi Prasad Jena, MD (Reg #OD-MED-4421)',
    activeRx: 'Active Prescription',
    issuedDate: 'Issued: Today, 09:45 AM',
    printBtn: 'Print / Save PDF',
    audioPrompt: 'Tap speaker to hear audio instructions in chosen language',
  };

  const medicines = [
    {
      id: 'rx-1',
      name: 'Metformin Hydrochloride 500mg',
      type: 'Tablet',
      dosage: '1 Tab — Once Daily (Morning with breakfast)',
      duration: '30 Days',
      instruction: {
        en: 'Take one tablet in the morning immediately after breakfast for blood sugar control.',
        or: 'ରକ୍ତ ଶର୍କରା ନିୟନ୍ତ୍ରଣ ପାଇଁ ସକାଳେ ଜଳଖିଆ ଖାଇବା ପରେ ଗୋଟିଏ ବଟିକା ଖାଆନ୍ତୁ।',
        hi: 'शुगर नियंत्रण के लिए सुबह नाश्ते के तुरंत बाद 1 गोली लें।',
      },
    },
    {
      id: 'rx-2',
      name: 'Vitamin D3 (Cholecalciferol 60,000 IU) & B12',
      type: 'Capsule',
      dosage: '1 Cap — Once Daily (After lunch)',
      duration: '15 Days',
      instruction: {
        en: 'Take one capsule after lunch with a glass of water.',
        or: 'ମଧ୍ୟାହ୍ନ ଭୋଜନ ପରେ ଏକ ଗ୍ଲାସ୍ ପାଣି ସହିତ ଗୋଟିଏ କ୍ୟାପସୁଲ୍ ଖାଆନ୍ତୁ।',
        hi: 'दोपहर के भोजन के बाद 1 कैप्सूल पानी के साथ लें।',
      },
    },
    {
      id: 'rx-3',
      name: 'Telmisartan 40mg',
      type: 'Tablet',
      dosage: '1 Tab — Once Daily (Night after dinner)',
      duration: '30 Days',
      instruction: {
        en: 'Take one tablet at night after dinner for blood pressure regulation.',
        or: 'ରକ୍ତଚାପ ନିୟନ୍ତ୍ରଣ ପାଇଁ ରାତିରେ ଖାଇବା ପରେ ଗୋଟିଏ ବଟିକା ଖାଆନ୍ତୁ।',
        hi: 'बीपी नियंत्रण के लिए रात के भोजन के बाद 1 गोली लें।',
      },
    },
  ];

  const handleSpeak = (id: string, text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    setPlayingId(id);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'hi' ? 'hi-IN' : language === 'or' ? 'en-IN' : 'en-IN';
    utterance.rate = 0.9;
    utterance.onend = () => setPlayingId(null);
    utterance.onerror = () => setPlayingId(null);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 shadow-xl border border-[#E4EAF2] max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E4EAF2]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center">
              <FileText size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#172B45]">{t.title}</h3>
              <p className="text-xs text-[#64748B]">{t.hospital}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 text-[#64748B] hover:text-[#172B45] flex items-center justify-center transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
          {/* Scan Physical Prescription Action Banner */}
          {onScanClick && (
            <button
              type="button"
              onClick={onScanClick}
              className="w-full p-3 rounded-2xl bg-gradient-to-r from-[#1D60A5] to-[#2878C7] hover:from-[#17528F] hover:to-[#226DB5] text-white flex items-center justify-between shadow-xs transition-all active:scale-98 cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <Camera size={16} />
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold block leading-tight">
                    {language === 'or'
                      ? 'ନୂଆ ପ୍ରେସକ୍ରିପସନ୍ ସ୍କାନ୍ କରନ୍ତୁ'
                      : language === 'hi'
                      ? 'नया पर्चा स्कैन करें (AI OCR)'
                      : 'Scan Physical Prescription (OCR)'}
                  </span>
                  <span className="text-[10px] text-blue-100 font-medium">
                    {language === 'or'
                      ? 'କ୍ୟାମେରା ମାଧ୍ୟମରେ ଔଷଧ ଯୋଡ଼ନ୍ତୁ'
                      : language === 'hi'
                      ? 'कैमरा से फोटो लेकर दवाइयां जोड़ें'
                      : 'Snap photo to extract medicines & labs'}
                  </span>
                </div>
              </div>
              <span className="text-xs font-bold text-white/90 group-hover:text-white group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                Scan →
              </span>
            </button>
          )}

          {/* Active Card Banner */}
          <div className="rounded-2xl p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/60">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold">
                {t.activeRx}
              </span>
              <span className="text-[11px] font-medium text-slate-500">{t.issuedDate}</span>
            </div>

            <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-emerald-800">
              <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
              <span>{t.signedBy}</span>
            </div>
          </div>

          <p className="text-[11px] text-[#64748B] italic">{t.audioPrompt}</p>

          {/* Prescribed Medicines List */}
          <div className="space-y-3">
            {medicines.map((med) => (
              <div
                key={med.id}
                className="p-3.5 rounded-2xl border border-[#E4EAF2] bg-[#F8FAFC] space-y-2 hover:border-blue-300 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-100/70 text-[#2878C7] flex items-center justify-center shrink-0 mt-0.5">
                      <Pill size={16} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#172B45]">{med.name}</h4>
                      <p className="text-xs font-medium text-[#2878C7]">{med.dosage}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSpeak(med.id, med.instruction[language])}
                    className={`p-2 rounded-xl border border-slate-200 hover:bg-white text-slate-600 transition-colors ${
                      playingId === med.id ? 'bg-blue-600 text-white border-blue-600 animate-pulse' : ''
                    }`}
                    title="Audio playback"
                  >
                    <Volume2 size={16} />
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-1 border-t border-slate-200/60">
                  <span>Duration: <strong className="text-[#172B45]">{med.duration}</strong></span>
                  <span className="italic">{med.instruction[language]}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-[#E4EAF2] flex items-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 py-2.5 rounded-xl bg-[#2878C7] hover:bg-[#1F67B5] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-xs transition-all active:scale-95"
          >
            <Printer size={16} />
            <span>{t.printBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

