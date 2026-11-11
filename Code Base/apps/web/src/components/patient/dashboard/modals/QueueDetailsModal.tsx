import React from 'react';
import { X, Building2, Clock, CheckCircle2, User, Stethoscope, AlertCircle, ArrowRight } from 'lucide-react';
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
      step1: 'Token Issued & Intake Completed (09:15 AM)',
      step2: 'Nurse Station & Vitals Recorded (09:30 AM)',
      step3: 'Doctor Consultation (Waiting outside Room 104)',
      step4: 'Prescription & Pharmacy Dispense',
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
      step1: 'ଟୋକନ୍ ପଞ୍ଜୀକରଣ ସମାପ୍ତ (୦୯:୧୫ AM)',
      step2: 'ନର୍ସଙ୍କ ଦ୍ୱାରା ରକ୍ତଚାପ ଓ ଭାଇଟାଲ୍ ଯାଞ୍ଚ ସମାପ୍ତ (୦୯:୩୦ AM)',
      step3: 'ଡାକ୍ତରୀ ପରାମର୍ଶ (ରୁମ୍ ୧୦୪ ବାହାରେ ଅପେକ୍ଷା)',
      step4: 'ଔଷଧ ପ୍ରଦାନ ଓ ୱାଲେଟ୍ ସମାପ୍ତି',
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
      step1: 'टोकन पंजीकरण पूर्ण (09:15 AM)',
      step2: 'नर्स द्वारा वाइटल्स रिकॉर्ड पूर्ण (09:30 AM)',
      step3: 'डॉक्टर परामर्श (कक्ष 104 के बाहर प्रतीक्षा)',
      step4: 'दवा वितरण व वॉलेट समाप्ति',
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
    step1: 'Token Issued & Intake Completed (09:15 AM)',
    step2: 'Nurse Station & Vitals Recorded (09:30 AM)',
    step3: 'Doctor Consultation (Waiting outside Room 104)',
    step4: 'Prescription & Pharmacy Dispense',
    closeBtn: 'Close',
  };

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200 cursor-pointer"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 shadow-xl border border-[#E4EAF2] max-h-[90vh] flex flex-col cursor-default select-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E4EAF2]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center">
              <Building2 size={20} />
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
          {/* Main Status Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#175296] to-[#2878C7] text-white space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-black">{t.token}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/80 text-white text-[11px] font-bold">
                {t.status}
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

          {/* Assigned Physician */}
          <div className="p-3.5 rounded-2xl border border-[#E4EAF2] bg-[#F8FAFC] flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-[#2878C7] flex items-center justify-center shrink-0">
              <Stethoscope size={18} />
            </div>
            <div>
              <span className="text-[10px] text-[#64748B] uppercase font-bold block">
                Assigned Medical Officer
              </span>
              <h4 className="text-sm font-bold text-[#172B45]">{t.doctor}</h4>
              <p className="text-xs text-[#64748B]">General Medicine OPD Specialist</p>
            </div>
          </div>

          {/* Journey Steps Timeline */}
          <div className="space-y-3 pt-1">
            <h5 className="text-xs font-bold text-[#172B45] uppercase tracking-wider">
              Visit Journey Progress
            </h5>

            <div className="space-y-3 pl-2 border-l-2 border-blue-200 ml-3">
              {/* Step 1 */}
              <div className="relative pl-5">
                <div className="absolute -left-[27px] top-0.5 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                  <CheckCircle2 size={13} />
                </div>
                <h6 className="text-xs font-bold text-[#172B45]">1. Registration & Triage</h6>
                <p className="text-[11px] text-[#64748B]">{t.step1}</p>
              </div>

              {/* Step 2 */}
              <div className="relative pl-5">
                <div className="absolute -left-[27px] top-0.5 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                  <CheckCircle2 size={13} />
                </div>
                <h6 className="text-xs font-bold text-[#172B45]">2. Nursing Station Check</h6>
                <p className="text-[11px] text-[#64748B]">{t.step2}</p>
              </div>

              {/* Step 3 */}
              <div className="relative pl-5">
                <div className="absolute -left-[27px] top-0.5 w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center animate-pulse">
                  <Clock size={12} />
                </div>
                <h6 className="text-xs font-bold text-[#2878C7]">3. Doctor Consultation (Active)</h6>
                <p className="text-[11px] text-[#64748B]">{t.step3}</p>
              </div>

              {/* Step 4 */}
              <div className="relative pl-5">
                <div className="absolute -left-[27px] top-0.5 w-5 h-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center">
                  <span className="text-[10px] font-bold">4</span>
                </div>
                <h6 className="text-xs font-semibold text-slate-500">4. Pharmacy & Care Wallet</h6>
                <p className="text-[11px] text-slate-400">{t.step4}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-[#E4EAF2]">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#2878C7] hover:bg-[#1F67B5] text-white text-sm font-semibold transition-all active:scale-95"
          >
            {t.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
};

