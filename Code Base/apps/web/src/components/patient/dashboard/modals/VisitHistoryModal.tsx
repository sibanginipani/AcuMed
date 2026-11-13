import React, { useEffect } from 'react';
import { X, CalendarCheck, ChevronRight, Stethoscope, FileText, CheckCircle2 } from 'lucide-react';
import { Language } from '../../../../types';

interface VisitHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
  onOpenPrescriptions?: () => void;
  activeToken?: number;
}

export const VisitHistoryModal: React.FC<VisitHistoryModalProps> = ({
  isOpen,
  onClose,
  language = 'en',
  onOpenPrescriptions,
  activeToken,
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
      title: 'Hospital Visit History',
      hospital: 'District Hospital, Kendrapara',
      activeBadge: 'Current Visit',
      completedBadge: 'Completed',
      viewRx: 'View Prescriptions',
    },
    or: {
      title: 'ଡାକ୍ତରଖାନା ଭିଜିଟ୍ ଇତିହାସ',
      hospital: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ, କେନ୍ଦ୍ରାପଡ଼ା',
      activeBadge: 'ଆଜିର ଭିଜିଟ୍',
      completedBadge: 'ସମାପ୍ତ',
      viewRx: 'ପ୍ରେସକ୍ରିପସନ୍ ଦେଖନ୍ତୁ',
    },
    hi: {
      title: 'अस्पताल विज़िट इतिहास',
      hospital: 'जिला अस्पताल, केंद्रपाड़ा',
      activeBadge: 'वर्तमान विज़िट',
      completedBadge: 'पूर्ण',
      viewRx: 'पर्चा देखें',
    },
  }[language] || {
    title: 'Hospital Visit History',
    hospital: 'District Hospital, Kendrapara',
    activeBadge: 'Current Visit',
    completedBadge: 'Completed',
    viewRx: 'View Prescriptions',
  };

  const visits = [
    ...(activeToken
      ? [
          {
            id: 'vis-today',
            date: language === 'or' ? 'ଆଜି' : language === 'hi' ? 'आज' : 'Today',
            token: `Token #${activeToken}`,
            dept: 'General Medicine OPD',
            doctor: 'Dr. Debi Prasad Jena, MD',
            diagnosis: 'OPD Consultation in Progress',
            status: 'ACTIVE' as const,
          },
        ]
      : []),
    {
      id: 'vis-1',
      date: '12 Apr 2026',
      token: 'Token #24',
      dept: 'General Medicine OPD',
      doctor: 'Dr. Debi Prasad Jena, MD',
      diagnosis: 'Type 2 Diabetes routine follow-up & Blood Pressure evaluation',
      status: 'COMPLETED' as const,
    },
    {
      id: 'vis-2',
      date: '14 Jan 2026',
      token: 'Token #18',
      dept: 'Cardiology OPD',
      doctor: 'Dr. Debi Prasad Jena, MD',
      diagnosis: 'Chest discomfort evaluation. Normal Sinus Rhythm confirmed on 12-lead ECG.',
      status: 'COMPLETED' as const,
    },
    {
      id: 'vis-3',
      date: '28 Aug 2025',
      token: 'Token #45',
      dept: 'General Medicine OPD',
      doctor: 'Dr. R. K. Mohapatra, MBBS',
      diagnosis: 'Seasonal viral pharyngitis with fever. Antibiotic course completed.',
      status: 'COMPLETED' as const,
    },
  ];

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-xs overscroll-none touch-none animate-in fade-in duration-200 cursor-pointer"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 shadow-2xl border border-[#E4EAF2] max-h-[85vh] sm:max-h-[88vh] flex flex-col overflow-hidden overscroll-contain cursor-default select-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E4EAF2] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FFFBEB] text-[#F59E0B] flex items-center justify-center shrink-0">
              <CalendarCheck size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#172B45]">{t.title}</h3>
              <p className="text-xs text-[#64748B]">{t.hospital}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 text-[#64748B] hover:text-[#172B45] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto py-3 space-y-3.5 pr-1 overscroll-contain touch-pan-y">
          {visits.map((vis) => (
            <div
              key={vis.id}
              className={`p-4 rounded-2xl border transition-all ${
                vis.status === 'ACTIVE'
                  ? 'border-blue-300 bg-blue-50/30 shadow-2xs'
                  : 'border-[#E4EAF2] bg-[#F8FAFC]'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#172B45]">{vis.date}</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white border border-[#E4EAF2] text-[#2878C7]">
                    {vis.token}
                  </span>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    vis.status === 'ACTIVE'
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  {vis.status === 'ACTIVE' ? t.activeBadge : t.completedBadge}
                </span>
              </div>

              <div className="mt-2 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#172B45]">
                  <Stethoscope size={13} className="text-[#2878C7]" />
                  <span>{vis.dept} • {vis.doctor}</span>
                </div>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  {vis.diagnosis}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-200/70 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPrescriptions?.();
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2878C7] hover:underline"
                >
                  <FileText size={13} />
                  <span>{t.viewRx}</span>
                  <ChevronRight size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

