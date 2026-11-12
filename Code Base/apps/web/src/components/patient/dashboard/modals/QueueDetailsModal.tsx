import React, { useEffect } from 'react';
import { X, Building2, Clock, Check, Stethoscope } from 'lucide-react';
import { Language } from '../../../../types';

interface QueueDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  tokenNumber?: number;
  department?: string;
  language?: Language;
}

export const QueueDetailsModal: React.FC<QueueDetailsModalProps> = ({
  isOpen,
  onClose,
  tokenNumber = 24,
  department = 'General Medicine',
  language = 'en',
}) => {
  // Prevent background body scroll when modal is active (mobile & desktop)
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const t = {
    en: {
      title: 'Hospital Visit & Live Queue',
      hospital: 'District Hospital, Kendrapara',
      token: `Token #${tokenNumber}`,
      dept: department,
      counter: 'OPD Counter 4 • Room 104',
      doctor: 'Dr. Debi Prasad Jena, MD',
      queuePos: '3rd in Line',
      estWait: '~10 minutes',
      status: 'Waiting for Doctor',
      step1Title: 'Registration & Triage',
      step1: 'Token Issued & Intake Completed (09:15 AM)',
      step2Title: 'Nursing Station Check',
      step2: 'Nurse Station & Vitals Recorded (09:30 AM)',
      step3Title: 'Doctor Consultation',
      step3Badge: 'Active',
      step3: 'Doctor Consultation (Waiting outside Room 104)',
      step4Title: 'Pharmacy & Care Wallet',
      step4: 'Prescription & Pharmacy Dispense',
      assignedOfficer: 'Assigned Medical Officer',
      doctorSpecialty: 'General Medicine OPD Specialist',
      journeyTitle: 'Visit Journey Progress',
      closeBtn: 'Close',
    },
    or: {
      title: 'ଡାକ୍ତରଖାନା ଭିଜିଟ୍ ଓ ଲାଇଭ୍ ଧାଡ଼ି ବିବରଣୀ',
      hospital: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ, କେନ୍ଦ୍ରାପଡ଼ା',
      token: `ଟୋକନ୍ #${tokenNumber}`,
      dept: department === 'General Medicine' ? 'ଜେନେରାଲ୍ ମେଡିସିନ୍' : department,
      counter: 'ଓପିଡି କାଉଣ୍ଟର ୪ • ରୁମ୍ ୧୦୪',
      doctor: 'ଡାକ୍ତର ଦେବୀ ପ୍ରସାଦ ଜେନା, ଏମଡି',
      queuePos: 'ଧାଡ଼ିରେ ୩ୟ ସ୍ଥାନ',
      estWait: '~୧୦ ମିନିଟ୍',
      status: 'ଡାକ୍ତରଙ୍କ ପାଇଁ ଅପେକ୍ଷା',
      step1Title: 'ପଞ୍ଜୀକରଣ ଓ ଟ୍ରାଏଜ୍',
      step1: 'ଟୋକନ୍ ପଞ୍ଜୀକରଣ ସମାପ୍ତ (୦୯:୧୫ AM)',
      step2Title: 'ନର୍ସିଂ ଷ୍ଟେସନ୍ ଯାଞ୍ଚ',
      step2: 'ନର୍ସଙ୍କ ଦ୍ୱାରା ରକ୍ତଚାପ ଓ ଭାଇଟାଲ୍ ଯାଞ୍ଚ ସମାପ୍ତ (୦୯:୩୦ AM)',
      step3Title: 'ଡାକ୍ତରୀ ପରାମର୍ଶ',
      step3Badge: 'ସକ୍ରିୟ',
      step3: 'ଡାକ୍ତରୀ ପରାମର୍ଶ (ରୁମ୍ ୧୦୪ ବାହାରେ ଅପେକ୍ଷା)',
      step4Title: 'ଔଷଧ ଓ କେୟାର୍ ୱାଲେଟ୍',
      step4: 'ଔଷଧ ପ୍ରଦାନ ଓ ୱାଲେଟ୍ ସମାପ୍ତି',
      assignedOfficer: 'ଦାୟିତ୍ୱରେ ଥିବା ଡାକ୍ତର',
      doctorSpecialty: 'ଜେନେରାଲ୍ ମେଡିସିନ୍ ଓପିଡି ବିଶେଷଜ୍ଞ',
      journeyTitle: 'ଚିକିତ୍ସା ଅଗ୍ରଗତି ବିବରଣୀ',
      closeBtn: 'ବନ୍ଦ କରନ୍ତୁ',
    },
    hi: {
      title: 'अस्पताल विज़िट व लाइव कतार विवरण',
      hospital: 'जिला अस्पताल, केंद्रपाड़ा',
      token: `टोकन #${tokenNumber}`,
      dept: department === 'General Medicine' ? 'जनरल मेडिसिन' : department,
      counter: 'ओपीडी काउंटर 4 • कक्ष 104',
      doctor: 'डॉ. देबी प्रसाद जेना, एमडी',
      queuePos: 'कतार में तीसरा स्थान',
      estWait: '~10 मिनट',
      status: 'डॉक्टर परामर्श प्रतीक्षारत',
      step1Title: 'पंजीकरण व ट्राइएज',
      step1: 'टोकन पंजीकरण पूर्ण (09:15 AM)',
      step2Title: 'नर्सिंग स्टेशन जांच',
      step2: 'नर्स द्वारा वाइटल्स रिकॉर्ड पूर्ण (09:30 AM)',
      step3Title: 'डॉक्टर परामर्श',
      step3Badge: 'सक्रिय',
      step3: 'डॉक्टर परामर्श (कक्ष 104 के बाहर प्रतीक्षा)',
      step4Title: 'दवा वितरण व केयर वॉलेट',
      step4: 'दवा वितरण व वॉलेट समाप्ति',
      assignedOfficer: 'प्रभारी चिकित्सा अधिकारी',
      doctorSpecialty: 'जनरल मेडिसिन ओपीडी विशेषज्ञ',
      journeyTitle: 'उपचार प्रगति विवरण',
      closeBtn: 'बंद करें',
    },
  }[language] || {
    title: 'Hospital Visit & Live Queue',
    hospital: 'District Hospital, Kendrapara',
    token: `Token #${tokenNumber}`,
    dept: department,
    counter: 'OPD Counter 4 • Room 104',
    doctor: 'Dr. Debi Prasad Jena, MD',
    queuePos: '3rd in Line',
    estWait: '~10 minutes',
    status: 'Waiting for Doctor',
    step1Title: 'Registration & Triage',
    step1: 'Token Issued & Intake Completed (09:15 AM)',
    step2Title: 'Nursing Station Check',
    step2: 'Nurse Station & Vitals Recorded (09:30 AM)',
    step3Title: 'Doctor Consultation',
    step3Badge: 'Active',
    step3: 'Doctor Consultation (Waiting outside Room 104)',
    step4Title: 'Pharmacy & Care Wallet',
    step4: 'Prescription & Pharmacy Dispense',
    assignedOfficer: 'Assigned Medical Officer',
    doctorSpecialty: 'General Medicine OPD Specialist',
    journeyTitle: 'Visit Journey Progress',
    closeBtn: 'Close',
  };

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-xs overscroll-none touch-none animate-in fade-in duration-200 cursor-pointer"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 shadow-2xl border border-[#E4EAF2] max-h-[85vh] sm:max-h-[88vh] flex flex-col overflow-hidden overscroll-contain cursor-default select-none"
      >
        {/* ================================================================== */}
        {/* 1. FIXED MODAL HEADER                                              */}
        {/* ================================================================== */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E4EAF2] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center shrink-0 shadow-2xs">
              <Building2 size={20} />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-[#172B45] leading-tight truncate">
                {t.title}
              </h3>
              <p className="text-xs text-[#64748B] font-medium leading-none mt-0.5 truncate">
                {t.hospital}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 text-[#64748B] hover:text-[#172B45] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* ================================================================== */}
        {/* 2. DEDICATED SCROLLABLE DIALOGUE BODY                              */}
        {/* ================================================================== */}
        <div className="flex-1 overflow-y-auto py-3 space-y-3.5 pr-1 overscroll-contain touch-pan-y">
          {/* Main Status Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#175296] to-[#2878C7] text-white space-y-2 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-black tracking-tight">{t.token}</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/90 text-white text-[11px] font-bold shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span>{t.status}</span>
              </span>
            </div>
            <p className="text-sm font-medium text-white/90">
              {t.dept} • {t.counter}
            </p>
            <div className="flex items-center gap-3 pt-2 text-xs font-semibold text-white/95 border-t border-white/20">
              <span>{t.queuePos}</span>
              <span>•</span>
              <span>{t.estWait}</span>
            </div>
          </div>

          {/* Assigned Physician Card */}
          <div className="p-3.5 rounded-2xl border border-[#E4EAF2] bg-[#F8FAFC] flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-[#2878C7] flex items-center justify-center shrink-0 shadow-2xs">
              <Stethoscope size={18} />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-[#64748B] uppercase font-bold tracking-wider block">
                {t.assignedOfficer}
              </span>
              <h4 className="text-sm font-bold text-[#172B45] truncate">{t.doctor}</h4>
              <p className="text-xs text-[#64748B] truncate">{t.doctorSpecialty}</p>
            </div>
          </div>

          {/* Journey Steps Timeline (Perfect Center Alignment & Crisp Icons) */}
          <div className="space-y-3 pt-1">
            <h5 className="text-xs font-bold text-[#172B45] uppercase tracking-wider">
              {t.journeyTitle}
            </h5>

            <div className="space-y-0 relative pl-0.5">
              {/* Step 1: Registration & Triage (Completed) */}
              <div className="flex items-start gap-3 relative">
                {/* Vertical Icon Node + Continuous Centered Connector */}
                <div className="flex flex-col items-center shrink-0 w-7">
                  <div className="w-7 h-7 rounded-full bg-[#ECFDF5] border-2 border-[#10B981] text-[#15803D] flex items-center justify-center shrink-0 shadow-2xs z-10 aspect-square">
                    <Check size={14} strokeWidth={3} />
                  </div>
                  <div className="w-0.5 h-10 bg-[#10B981] my-0.5" />
                </div>
                {/* Step Details */}
                <div className="flex-1 pb-3 pt-0.5 min-w-0">
                  <h6 className="text-xs font-bold text-[#172B45] leading-tight">
                    1. {t.step1Title}
                  </h6>
                  <p className="text-[11px] text-[#64748B] leading-tight mt-0.5">
                    {t.step1}
                  </p>
                </div>
              </div>

              {/* Step 2: Nursing Station Check (Completed) */}
              <div className="flex items-start gap-3 relative">
                <div className="flex flex-col items-center shrink-0 w-7">
                  <div className="w-7 h-7 rounded-full bg-[#ECFDF5] border-2 border-[#10B981] text-[#15803D] flex items-center justify-center shrink-0 shadow-2xs z-10 aspect-square">
                    <Check size={14} strokeWidth={3} />
                  </div>
                  <div className="w-0.5 h-10 bg-[#2878C7] my-0.5" />
                </div>
                <div className="flex-1 pb-3 pt-0.5 min-w-0">
                  <h6 className="text-xs font-bold text-[#172B45] leading-tight">
                    2. {t.step2Title}
                  </h6>
                  <p className="text-[11px] text-[#64748B] leading-tight mt-0.5">
                    {t.step2}
                  </p>
                </div>
              </div>

              {/* Step 3: Doctor Consultation (Active) */}
              <div className="flex items-start gap-3 relative">
                <div className="flex flex-col items-center shrink-0 w-7">
                  <div className="w-7 h-7 rounded-full bg-[#EAF3FF] border-2 border-[#2878C7] text-[#2878C7] ring-4 ring-[#2878C7]/20 flex items-center justify-center shrink-0 shadow-2xs z-10 aspect-square">
                    <Clock size={13} strokeWidth={2.8} />
                  </div>
                  <div className="w-0.5 h-10 bg-slate-200 my-0.5" />
                </div>
                <div className="flex-1 pb-3 pt-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h6 className="text-xs font-bold text-[#2878C7] leading-tight">
                      3. {t.step3Title}
                    </h6>
                    <span className="px-1.5 py-0.2 rounded-full bg-blue-100 text-[#2878C7] text-[9px] font-extrabold uppercase leading-none">
                      {t.step3Badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B] leading-tight mt-0.5">
                    {t.step3}
                  </p>
                </div>
              </div>

              {/* Step 4: Pharmacy & Care Wallet (Upcoming) */}
              <div className="flex items-start gap-3 relative">
                <div className="flex flex-col items-center shrink-0 w-7">
                  <div className="w-7 h-7 rounded-full bg-slate-100 border-2 border-slate-300 text-slate-500 flex items-center justify-center shrink-0 shadow-2xs z-10 aspect-square">
                    <span className="text-[10px] font-black leading-none">4</span>
                  </div>
                </div>
                <div className="flex-1 pt-0.5 min-w-0">
                  <h6 className="text-xs font-bold text-slate-700 leading-tight">
                    4. {t.step4Title}
                  </h6>
                  <p className="text-[11px] text-slate-600 font-medium leading-tight mt-0.5">
                    {t.step4}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================== */}
        {/* 3. FIXED FOOTER ACTIONS                                            */}
        {/* ================================================================== */}
        <div className="pt-3 border-t border-[#E4EAF2] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#2878C7] hover:bg-[#1F67B5] text-white text-sm font-bold shadow-2xs transition-all active:scale-[0.98] cursor-pointer"
          >
            {t.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
};

export default QueueDetailsModal;
