import React, { useEffect } from 'react';
import { 
  X, 
  Calendar, 
  ArrowRight, 
  Stethoscope, 
  ShieldAlert, 
  Camera, 
  Clock, 
  CheckCircle2, 
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { Language } from '../../../../types';

interface HospitalVisitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectOption: (isEmergency: boolean) => void;
  onScanDocument?: () => void;
  onViewActiveQueue?: () => void;
  activeToken?: number;
  department?: string;
  queuePosition?: string;
  estimatedWait?: string;
  statusLabel?: string;
  language?: Language;
}

export const HospitalVisitModal: React.FC<HospitalVisitModalProps> = ({
  isOpen,
  onClose,
  onSelectOption,
  onScanDocument,
  onViewActiveQueue,
  activeToken = 24,
  department = 'General Medicine',
  queuePosition = '3rd',
  estimatedWait = '~10 min',
  statusLabel = 'Waiting',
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
      title: 'Hospital Visit & OPD Gateway',
      hospital: 'District Hospital, Kendrapara',
      subtitle: 'Select visit action or view active queue status.',
      activeVisitHeader: 'Current Active Hospital Visit',
      tokenLabel: `Token #${activeToken}`,
      queueInfo: `Position: ${queuePosition} • Est. Wait: ${estimatedWait}`,
      viewQueueBtn: 'View Live Queue & Room',
      newVisitTitle: 'New OPD Consultation / Check-In',
      newVisitDesc: 'Book consultation token for General Medicine, Ortho, ENT, or routine check-up.',
      emergencyTitle: 'Emergency Priority Triage Check-In',
      emergencyBadge: 'Priority MTS',
      emergencyDesc: 'Severe chest pain, breathlessness, heavy bleeding, sudden trauma, or acute distress.',
      scanDocTitle: 'Scan Prescription / Past Medical Slip',
      scanDocBadge: 'AI OCR',
      scanDocDesc: 'Snap photo of prescription or lab slip to digitize medicines & records.',
      cancel: 'Close',
    },
    or: {
      title: 'ଡାକ୍ତରଖାନା ଭିଜିଟ୍ ଓ ଓପିଡି ଗେଟୱେ',
      hospital: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ, କେନ୍ଦ୍ରାପଡ଼ା',
      subtitle: 'ଭିଜିଟ୍ ଚୟନ କରନ୍ତୁ କିମ୍ବା ସକ୍ରିୟ ଧାଡ଼ି ସ୍ଥିତି ଦେଖନ୍ତୁ।',
      activeVisitHeader: 'ଆପଣଙ୍କ ଚାଲୁଥିବା ଭିଜିଟ୍ ସ୍ଥିତି',
      tokenLabel: `ଟୋକନ୍ #${activeToken}`,
      queueInfo: `ଧାଡ଼ି କ୍ରମ: ${queuePosition} • ସମୟ: ${estimatedWait}`,
      viewQueueBtn: 'ଲାଇଭ୍ ଧାଡ଼ି ଦେଖନ୍ତୁ',
      newVisitTitle: 'ନୂଆ ଓପିଡି ପରାମର୍ଶ ପଞ୍ଜୀକରଣ',
      newVisitDesc: 'ଜେନେରାଲ୍ ମେଡିସିନ୍, ଅସ୍ଥିଶଲ୍ୟ, ନାକ-କାନ-ଗଳା ବିଭାଗ ପାଇଁ ନୂଆ ଟୋକନ୍ ନିଅନ୍ତୁ।',
      emergencyTitle: 'ଜରୁରୀକାଳୀନ ପ୍ରାଥମିକତା ଟ୍ରାଏଜ୍',
      emergencyBadge: 'ଜରୁରୀ MTS',
      emergencyDesc: 'ତୀବ୍ର ଛାତି କଷ୍ଟ, ନିଶ୍ୱାସ ପ୍ରଶ୍ୱାସରେ କଷ୍ଟ, ଅତ୍ୟଧିକ ରକ୍ତସ୍ରାବ, ଦୁର୍ଘଟଣା।',
      scanDocTitle: 'ପ୍ରେସକ୍ରିପସନ୍ ବା ସ୍ଲିପ୍ ସ୍କାନ୍ କରନ୍ତୁ',
      scanDocBadge: 'AI OCR',
      scanDocDesc: 'ପ୍ରେସକ୍ରିପସନ୍ ବା ଲ୍ୟାବ୍ ରିପୋର୍ଟର ଫଟୋ ଉଠାଇ ଔଷଧ ସୂଚୀରେ ଯୋଡ଼ନ୍ତୁ।',
      cancel: 'ବନ୍ଦ କରନ୍ତୁ',
    },
    hi: {
      title: 'अस्पताल विज़िट व ओपीडी गेटवे',
      hospital: 'जिला अस्पताल, केंद्रपाड़ा',
      subtitle: 'विज़िट विकल्प चुनें अथवा वर्तमान कतार स्थिति देखें।',
      activeVisitHeader: 'सक्रिय अस्पताल विज़िट',
      tokenLabel: `टोकन #${activeToken}`,
      queueInfo: `कतार क्रम: ${queuePosition} • समय: ${estimatedWait}`,
      viewQueueBtn: 'लाइव कतार देखें',
      newVisitTitle: 'नया ओपीडी परामर्श / चेक-इन',
      newVisitDesc: 'जनरल मेडिसिन, हड्डी, ईएनटी या सामान्य जांच हेतु परामर्श टोकन प्राप्त करें।',
      emergencyTitle: 'आपातकालीन प्राथमिकता ट्राइएज',
      emergencyBadge: 'प्राथमिकता MTS',
      emergencyDesc: 'तीव्र सीने में दर्द, सांस लेने में तकलीफ, अत्यधिक रक्तस्राव, आघात।',
      scanDocTitle: 'पर्चा या लैब रिपोर्ट स्कैन करें',
      scanDocBadge: 'AI OCR',
      scanDocDesc: 'पर्चे की फोटो खींचकर दवाइयां व रिपोर्ट सीधे डिजिटल वॉलेट में जोड़ें।',
      cancel: 'बंद करें',
    },
  }[language] || {
    title: 'Hospital Visit & OPD Gateway',
    hospital: 'District Hospital, Kendrapara',
    subtitle: 'Select visit action or view active queue status.',
    activeVisitHeader: 'Current Active Hospital Visit',
    tokenLabel: `Token #${activeToken}`,
    queueInfo: `Position: ${queuePosition} • Est. Wait: ${estimatedWait}`,
    viewQueueBtn: 'View Live Queue & Room',
    newVisitTitle: 'New OPD Consultation / Check-In',
    newVisitDesc: 'Book consultation token for General Medicine, Ortho, ENT, or routine check-up.',
    emergencyTitle: 'Emergency Priority Triage Check-In',
    emergencyBadge: 'Priority MTS',
    emergencyDesc: 'Severe chest pain, breathlessness, heavy bleeding, sudden trauma, or acute distress.',
    scanDocTitle: 'Scan Prescription / Past Medical Slip',
    scanDocBadge: 'AI OCR',
    scanDocDesc: 'Snap photo of prescription or lab slip to digitize medicines & records.',
    cancel: 'Close',
  };

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-xs overscroll-none touch-none animate-in fade-in duration-200 cursor-pointer"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 shadow-2xl border border-[#E4EAF2] space-y-3.5 max-h-[85vh] sm:max-h-[88vh] overflow-y-auto overscroll-contain touch-pan-y cursor-default select-none"
      >
        {/* ================================================================== */}
        {/* 1. MODAL HEADER                                                    */}
        {/* ================================================================== */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E4EAF2]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center shrink-0 shadow-2xs">
              <Calendar size={20} />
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
            className="w-8 h-8 rounded-full bg-slate-100 text-[#64748B] hover:text-[#172B45] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* ================================================================== */}
        {/* 2. ACTIVE VISIT SPOTLIGHT CARD (IF ACTIVE TOKEN EXISTS)            */}
        {/* ================================================================== */}
        {activeToken && onViewActiveQueue && (
          <div 
            onClick={onViewActiveQueue}
            className="p-3.5 rounded-2xl bg-gradient-to-r from-[#175296] to-[#2878C7] text-white space-y-2 cursor-pointer shadow-md hover:shadow-lg transition-all group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                {t.activeVisitHeader}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/90 text-white text-[9.5px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span>{statusLabel}</span>
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-black tracking-tight leading-none">
                  {t.tokenLabel} • {department}
                </h4>
                <p className="text-[11px] text-blue-100 mt-1 font-medium">
                  {t.queueInfo}
                </p>
              </div>

              <div className="px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-xs text-xs font-bold flex items-center gap-1 transition-all group-hover:translate-x-0.5 shrink-0 ml-2">
                <span className="hidden sm:inline">{t.viewQueueBtn}</span>
                <span className="sm:hidden">Queue</span>
                <ChevronRight size={14} />
              </div>
            </div>
          </div>
        )}

        <p className="text-xs text-[#64748B] font-medium leading-relaxed">
          {t.subtitle}
        </p>

        {/* ================================================================== */}
        {/* 3. VISIT GATEWAY ACTIONS                                           */}
        {/* ================================================================== */}
        <div className="space-y-2.5">
          {/* Option A: Regular OPD Check-In */}
          <button
            type="button"
            onClick={() => onSelectOption(false)}
            className="w-full p-3.5 rounded-2xl border border-[#E4EAF2] hover:border-blue-400 bg-white hover:bg-blue-50/30 text-left transition-all active:scale-[0.99] flex items-center justify-between group shadow-2xs cursor-pointer"
          >
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                <Stethoscope size={18} />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-[#172B45] group-hover:text-[#2878C7] transition-colors leading-tight">
                  {t.newVisitTitle}
                </h4>
                <p className="text-xs text-[#64748B] mt-0.5 leading-snug">
                  {t.newVisitDesc}
                </p>
              </div>
            </div>
            <ArrowRight size={16} className="text-[#64748B] group-hover:text-[#2878C7] group-hover:translate-x-1 transition-all shrink-0 ml-2" />
          </button>

          {/* Option B: Emergency Priority Triage Check-In */}
          <button
            type="button"
            onClick={() => onSelectOption(true)}
            className="w-full p-3.5 rounded-2xl border border-rose-200 bg-rose-50/30 hover:bg-rose-50/70 text-left transition-all active:scale-[0.99] flex items-center justify-between group shadow-2xs cursor-pointer"
          >
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#FFF0F0] text-[#E11D48] flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                <ShieldAlert size={18} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h4 className="text-sm font-bold text-[#E11D48] leading-tight">
                    {t.emergencyTitle}
                  </h4>
                  <span className="px-1.5 py-0.2 rounded-full bg-[#E11D48] text-white text-[9px] font-bold uppercase leading-none">
                    {t.emergencyBadge}
                  </span>
                </div>
                <p className="text-xs text-[#64748B] mt-0.5 leading-snug">
                  {t.emergencyDesc}
                </p>
              </div>
            </div>
            <ArrowRight size={16} className="text-[#E11D48] group-hover:translate-x-1 transition-all shrink-0 ml-2" />
          </button>

          {/* Option C: Scan Prescription / Past Medical Slip */}
          {onScanDocument && (
            <button
              type="button"
              onClick={onScanDocument}
              className="w-full p-3.5 rounded-2xl border border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50/80 text-left transition-all active:scale-[0.99] flex items-center justify-between group shadow-2xs cursor-pointer"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                  <Camera size={18} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h4 className="text-sm font-bold text-[#172B45] group-hover:text-indigo-700 transition-colors leading-tight">
                      {t.scanDocTitle}
                    </h4>
                    <span className="px-1.5 py-0.2 rounded-full bg-indigo-600 text-white text-[9px] font-bold uppercase leading-none">
                      {t.scanDocBadge}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5 leading-snug">
                    {t.scanDocDesc}
                  </p>
                </div>
              </div>
              <ArrowRight size={16} className="text-[#64748B] group-hover:text-indigo-700 group-hover:translate-x-1 transition-all shrink-0 ml-2" />
            </button>
          )}
        </div>

        {/* ================================================================== */}
        {/* 4. CANCEL / CLOSE BUTTON                                           */}
        {/* ================================================================== */}
        <div className="pt-1">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#F1F5F9] hover:bg-slate-200 text-[#475569] font-bold text-xs transition-colors cursor-pointer"
          >
            {t.cancel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default HospitalVisitModal;
