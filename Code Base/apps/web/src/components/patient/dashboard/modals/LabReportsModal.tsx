import React, { useEffect } from 'react';
import { X, FlaskConical, Download, CheckCircle2, AlertCircle } from 'lucide-react';
import { Language } from '../../../../types';

interface LabReportsModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
}

export const LabReportsModal: React.FC<LabReportsModalProps> = ({
  isOpen,
  onClose,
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
      title: 'Laboratory & Diagnostic Reports',
      hospital: 'District Hospital, Kendrapara — Central Pathology Lab',
      downloadBtn: 'Download All Reports (PDF)',
      normal: 'Normal',
      high: 'High',
      low: 'Low',
      refRange: 'Reference Range',
    },
    or: {
      title: 'ପାଥୋଲୋଜି ଓ ଲ୍ୟାବ୍ ରିପୋର୍ଟ',
      hospital: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ, କେନ୍ଦ୍ରାପଡ଼ା — କେନ୍ଦ୍ରୀୟ ଲାବୋରେଟୋରୀ',
      downloadBtn: 'ସମସ୍ତ ରିପୋର୍ଟ ଡାଉନଲୋଡ୍ କରନ୍ତୁ',
      normal: 'ସ୍ୱାଭାବିକ',
      high: 'ଅଧିକ',
      low: 'କମ୍',
      refRange: 'ମାନକ ପରିସର',
    },
    hi: {
      title: 'पैथोलॉजी व लैब रिपोर्ट्स',
      hospital: 'जिला अस्पताल, केंद्रपाड़ा — केंद्रीय पैथोलॉजी लैब',
      downloadBtn: 'सभी रिपोर्ट डाउनलोड करें',
      normal: 'सामान्य',
      high: 'अधिक',
      low: 'कम',
      refRange: 'संदर्भ सीमा',
    },
  }[language] || {
    title: 'Laboratory & Diagnostic Reports',
    hospital: 'District Hospital, Kendrapara — Central Pathology Lab',
    downloadBtn: 'Download All Reports (PDF)',
    normal: 'Normal',
    high: 'High',
    low: 'Low',
    refRange: 'Reference Range',
  };

  const reports = [
    {
      id: 'rep-1',
      testName: 'Complete Blood Count (CBC)',
      orderedDate: '02 Nov 2026',
      doctor: 'Dr. Debi Prasad Jena, MD',
      parameters: [
        { name: 'Hemoglobin (Hb)', value: '14.2 g/dL', range: '13.0 – 17.0 g/dL', status: 'NORMAL' },
        { name: 'Total Leukocyte Count (WBC)', value: '7,400 /mcL', range: '4,000 – 11,000 /mcL', status: 'NORMAL' },
        { name: 'Platelet Count', value: '240,000 /mcL', range: '150,000 – 450,000 /mcL', status: 'NORMAL' },
      ],
    },
    {
      id: 'rep-2',
      testName: 'Random Blood Sugar (GRBS)',
      orderedDate: '02 Nov 2026',
      doctor: 'Dr. Debi Prasad Jena, MD',
      parameters: [
        { name: 'Glucose (Random)', value: '142 mg/dL', range: '70 – 125 mg/dL', status: 'HIGH' },
      ],
    },
    {
      id: 'rep-3',
      testName: 'Lipid Profile & Cholesterol',
      orderedDate: '14 Oct 2026',
      doctor: 'Dr. Debi Prasad Jena, MD',
      parameters: [
        { name: 'Total Cholesterol', value: '185 mg/dL', range: '< 200 mg/dL', status: 'NORMAL' },
        { name: 'HDL (Good Cholesterol)', value: '48 mg/dL', range: '> 40 mg/dL', status: 'NORMAL' },
        { name: 'Triglycerides', value: '152 mg/dL', range: '< 150 mg/dL', status: 'HIGH' },
      ],
    },
    {
      id: 'rep-4',
      testName: 'Kidney Function Test (KFT / RFT)',
      orderedDate: '14 Oct 2026',
      doctor: 'Dr. Debi Prasad Jena, MD',
      parameters: [
        { name: 'Serum Creatinine', value: '0.9 mg/dL', range: '0.7 – 1.3 mg/dL', status: 'NORMAL' },
        { name: 'Blood Urea Nitrogen', value: '22 mg/dL', range: '15 – 45 mg/dL', status: 'NORMAL' },
      ],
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
            <div className="w-10 h-10 rounded-2xl bg-[#ECFDF5] text-[#10B981] flex items-center justify-center shrink-0">
              <FlaskConical size={20} />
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
        <div className="flex-1 overflow-y-auto py-3 space-y-4 pr-1 overscroll-contain touch-pan-y">
          {reports.map((report) => (
            <div
              key={report.id}
              className="p-4 rounded-2xl border border-[#E4EAF2] bg-[#F8FAFC] space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-[#172B45]">{report.testName}</h4>
                  <p className="text-[11px] text-[#64748B]">
                    {report.orderedDate} • {report.doctor}
                  </p>
                </div>
              </div>

              {/* Parameter Table */}
              <div className="space-y-2 pt-1 border-t border-slate-200">
                {report.parameters.map((param, i) => (
                  <div key={i} className="flex items-center justify-between text-xs py-1">
                    <div>
                      <span className="font-medium text-[#172B45]">{param.name}</span>
                      <span className="text-[10px] text-[#64748B] block">
                        {t.refRange}: {param.range}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#172B45]">{param.value}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          param.status === 'NORMAL'
                            ? 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0]'
                            : param.status === 'LOW'
                            ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]'
                            : 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]'
                        }`}
                      >
                        {param.status === 'NORMAL' ? t.normal : param.status === 'LOW' ? t.low : t.high}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-[#E4EAF2]">
          <button
            type="button"
            onClick={() => window.print()}
            className="w-full py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <Download size={16} />
            <span>{t.downloadBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

