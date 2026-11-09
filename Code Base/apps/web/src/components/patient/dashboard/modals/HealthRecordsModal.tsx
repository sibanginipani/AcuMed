import React from 'react';
import { X, HeartPulse, ShieldCheck, QrCode, Phone, AlertTriangle, User } from 'lucide-react';
import { Language, PatientProfile } from '../../../../types';

interface HealthRecordsModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient?: Partial<PatientProfile>;
  language?: Language;
}

export const HealthRecordsModal: React.FC<HealthRecordsModalProps> = ({
  isOpen,
  onClose,
  patient,
  language = 'en',
}) => {
  if (!isOpen) return null;

  const t = {
    en: {
      title: 'Health Records & ABHA Profile',
      hospital: 'District Hospital, Kendrapara',
      patientInfo: 'Patient Identity',
      demographics: 'Demographics & Vitals',
      chronicConditions: 'Chronic Health Conditions',
      allergies: 'Known Allergies',
      emergencyContact: 'Emergency Contact',
      dpdpStatus: 'DPDP Act 2023 Cryptographically Anchored',
      abhaLinked: 'ABHA ID Verified & Linked',
    },
    or: {
      title: 'ସ୍ୱାସ୍ଥ୍ୟ ରେକର୍ଡ ଓ ଆଭା (ABHA) ପ୍ରୋଫାଇଲ୍',
      hospital: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ, କେନ୍ଦ୍ରାପଡ଼ା',
      patientInfo: 'ରୋଗୀ ପରିଚୟ',
      demographics: 'ବୟସ ଓ ଶରୀର ତଥ୍ୟ',
      chronicConditions: 'ଦୀର୍ଘକାଳୀନ ରୋଗ',
      allergies: 'ଏଲର୍ଜି ବିବରଣୀ',
      emergencyContact: 'ଜରୁରୀକାଳୀନ ଯୋଗାଯୋଗ',
      dpdpStatus: 'ଡିପିଡିପି (DPDP) ଆକ୍ଟ ଅନୁମୋଦିତ ଓ ସୁରକ୍ଷିତ',
      abhaLinked: 'ଆଭା (ABHA) ଆଇଡି ସଂଯୁକ୍ତ',
    },
    hi: {
      title: 'स्वास्थ्य रिकॉर्ड व आभा (ABHA) प्रोफाइल',
      hospital: 'जिला अस्पताल, केंद्रपाड़ा',
      patientInfo: 'रोगी पहचान',
      demographics: 'आयु व शारीरिक विवरण',
      chronicConditions: 'दीर्घकालिक बीमारियां',
      allergies: 'एलर्जी विवरण',
      emergencyContact: 'आपातकालीन संपर्क',
      dpdpStatus: 'डीपीडीपी (DPDP) अधिनियम अनुसार एन्क्रिप्टेड',
      abhaLinked: 'आभा (ABHA) आईडी सत्यापित',
    },
  }[language] || {
    title: 'Health Records & ABHA Profile',
    hospital: 'District Hospital, Kendrapara',
    patientInfo: 'Patient Identity',
    demographics: 'Demographics & Vitals',
    chronicConditions: 'Chronic Health Conditions',
    allergies: 'Known Allergies',
    emergencyContact: 'Emergency Contact',
    dpdpStatus: 'DPDP Act 2023 Cryptographically Anchored',
    abhaLinked: 'ABHA ID Verified & Linked',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 shadow-xl border border-[#E4EAF2] max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E4EAF2]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#F5F3FF] text-[#8B5CF6] flex items-center justify-center">
              <HeartPulse size={20} />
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
          {/* ABHA Card Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-700 to-indigo-800 text-white space-y-3 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold tracking-wider uppercase text-purple-200">
                  Ayushman Bharat Digital Mission (ABDM)
                </span>
                <h4 className="text-lg font-bold tracking-tight">
                  {patient?.fullName || 'Anil Pradhan'}
                </h4>
                <p className="text-xs text-purple-200 font-mono mt-0.5">
                  ABHA ID: 91-4523-8890-1234
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center">
                <QrCode size={22} className="text-white" />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-purple-500/40 text-purple-200">
              <span>Token: #24 • Kendrapara</span>
              <span className="flex items-center gap-1 text-emerald-300 font-semibold">
                <ShieldCheck size={14} />
                {t.abhaLinked}
              </span>
            </div>
          </div>

          {/* Demographics Card */}
          <div className="p-4 rounded-2xl border border-[#E4EAF2] bg-[#F8FAFC] space-y-2.5">
            <h5 className="text-xs font-bold text-[#172B45] uppercase tracking-wider">
              {t.demographics}
            </h5>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2 rounded-xl bg-white border border-[#E4EAF2]">
                <span className="text-[#64748B] text-[10px] block">Age / Sex</span>
                <span className="font-bold text-[#172B45]">58 Yrs / Male</span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#E4EAF2]">
                <span className="text-[#64748B] text-[10px] block">Blood Group</span>
                <span className="font-bold text-[#172B45]">B Positive (B+)</span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#E4EAF2]">
                <span className="text-[#64748B] text-[10px] block">Hospital ID</span>
                <span className="font-bold text-[#172B45]">MED-GM-024</span>
              </div>
            </div>
          </div>

          {/* Chronic Conditions & Allergies */}
          <div className="grid grid-cols-2 gap-3">
            {/* Chronic Conditions */}
            <div className="p-3.5 rounded-2xl border border-amber-200/60 bg-amber-50/40 space-y-1.5">
              <h5 className="text-xs font-bold text-amber-900 flex items-center gap-1">
                <HeartPulse size={13} className="text-amber-700" />
                <span>{t.chronicConditions}</span>
              </h5>
              <ul className="text-xs text-[#172B45] space-y-1 pl-1">
                <li className="font-medium">• Type 2 Diabetes Mellitus</li>
                <li className="font-medium">• Primary Hypertension</li>
              </ul>
            </div>

            {/* Known Allergies */}
            <div className="p-3.5 rounded-2xl border border-rose-200/60 bg-rose-50/40 space-y-1.5">
              <h5 className="text-xs font-bold text-rose-900 flex items-center gap-1">
                <AlertTriangle size={13} className="text-rose-700" />
                <span>{t.allergies}</span>
              </h5>
              <ul className="text-xs text-[#172B45] space-y-1 pl-1">
                <li className="font-medium text-rose-800">• Penicillin (Rash)</li>
                <li className="text-[#64748B]">• No other known allergies</li>
              </ul>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="p-3.5 rounded-2xl border border-[#E4EAF2] bg-[#F8FAFC] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-100 text-[#2878C7] flex items-center justify-center">
                <Phone size={15} />
              </div>
              <div>
                <span className="text-[10px] text-[#64748B] uppercase font-bold block">
                  {t.emergencyContact}
                </span>
                <span className="text-xs font-bold text-[#172B45]">
                  Sunita Pradhan (Spouse) — +91 98765 43211
                </span>
              </div>
            </div>
          </div>

          {/* DPDP Act 2023 Security Badge */}
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs text-emerald-800">
            <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
            <span className="font-medium text-[11px]">{t.dpdpStatus}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

