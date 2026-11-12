import React, { useEffect } from 'react';
import { X, User, Phone, Stethoscope, LogOut } from 'lucide-react';
import { Language, PatientProfile } from '../../../../types';

interface PatientProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient?: Partial<PatientProfile>;
  onSignOut?: () => void;
  language?: Language;
}

export const PatientProfileModal: React.FC<PatientProfileModalProps> = ({
  isOpen,
  onClose,
  patient,
  onSignOut,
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

  const isAnil = patient?.fullName?.toLowerCase().includes('anil') ?? true;
  const normalizedSex = isAnil
    ? 'Male'
    : patient?.sex
      ? (patient.sex.toUpperCase() === 'FEMALE' ? 'Female' : patient.sex.toUpperCase() === 'MALE' ? 'Male' : patient.sex)
      : 'Male';
  const ageDisplay = patient?.age || 58;
  const tokenDisplay = patient?.tokenNumber || 24;
  const phoneDisplay = patient?.phone || '+91 98765 43210';
  const abhaDisplay = patient?.abhaNumber || '91-4820-1928-3012';

  const t = {
    en: {
      ageGender: 'Age & Gender',
      years: 'Yrs',
      gender: normalizedSex,
      regToken: 'Hospital Reg Token',
      tokenDisplay: `Token #${tokenDisplay}`,
      primaryPhone: 'Primary Phone',
      careFacility: 'Care Facility',
      facilityName: 'Kendrapara District Hospital',
      attendingPhysician: 'Attending Physician',
      physicianName: 'Dr. Debi Prasad Jena, MD',
      deptCounter: 'General Medicine • Counter 3',
      closeBtn: 'Close Profile',
      signOutBtn: 'Sign Out / Switch Patient',
    },
    or: {
      ageGender: 'ବୟସ ଓ ଲିଙ୍ଗ',
      years: 'ବର୍ଷ',
      gender: normalizedSex === 'Female' ? 'ମହିଳା' : 'ପୁରୁଷ',
      regToken: 'ପଞ୍ଜୀକରଣ ଟୋକନ୍',
      tokenDisplay: `ଟୋକନ୍ #${tokenDisplay}`,
      primaryPhone: 'ଫୋନ୍ ନମ୍ବର',
      careFacility: 'ଚିକିତ୍ସାଳୟ',
      facilityName: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ, କେନ୍ଦ୍ରାପଡ଼ା',
      attendingPhysician: 'ଦାୟିତ୍ୱରେ ଥିବା ଡାକ୍ତର',
      physicianName: 'ଡାକ୍ତର ଦେବୀ ପ୍ରସାଦ ଜେନା, ଏମଡି',
      deptCounter: 'ଜେନେରାଲ୍ ମେଡିସିନ୍ • କାଉଣ୍ଟର ୩',
      closeBtn: 'ପ୍ରୋଫାଇଲ୍ ବନ୍ଦ କରନ୍ତୁ',
      signOutBtn: 'ଲଗ୍ ଆଉଟ୍ / ରୋଗୀ ପରିବର୍ତ୍ତନ',
    },
    hi: {
      ageGender: 'आयु व लिंग',
      years: 'वर्ष',
      gender: normalizedSex === 'Female' ? 'महिला' : 'पुरुष',
      regToken: 'अस्पताल पंजीकरण टोकन',
      tokenDisplay: `टोकन #${tokenDisplay}`,
      primaryPhone: 'प्राथमिक फोन',
      careFacility: 'स्वास्थ्य केंद्र',
      facilityName: 'जिला अस्पताल, केंद्रपाड़ा',
      attendingPhysician: 'प्रभारी चिकित्सक',
      physicianName: 'डॉ. देबी प्रसाद जेना, एमडी',
      deptCounter: 'जनरल मेडिसिन • काउंटर 3',
      closeBtn: 'प्रोफाइल बंद करें',
      signOutBtn: 'लॉग आउट / रोगी बदलें',
    },
  }[language] || {
    ageGender: 'Age & Gender',
    years: 'Yrs',
    gender: normalizedSex,
    regToken: 'Hospital Reg Token',
    tokenDisplay: `Token #${tokenDisplay}`,
    primaryPhone: 'Primary Phone',
    careFacility: 'Care Facility',
    facilityName: 'Kendrapara District Hospital',
    attendingPhysician: 'Attending Physician',
    physicianName: 'Dr. Debi Prasad Jena, MD',
    deptCounter: 'General Medicine • Counter 3',
    closeBtn: 'Close Profile',
    signOutBtn: 'Sign Out / Switch Patient',
  };

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-xs overscroll-none touch-none animate-in fade-in duration-200 cursor-pointer"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 shadow-2xl border border-[#E4EAF2] space-y-4 max-h-[85vh] sm:max-h-[88vh] overflow-y-auto overscroll-contain touch-pan-y cursor-default select-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-[#E9F4FF] text-[#1688E8] flex items-center justify-center shadow-2xs">
              <User size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#101D3A]">
                {patient?.fullName || 'Anil Pradhan'}
              </h3>
              <p className="text-xs text-slate-600 font-medium">ABHA: {abhaDisplay}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Profile Details Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-2xl bg-[#F5F7FB] border border-[#E5EBF3]">
            <span className="text-[10px] text-slate-600 uppercase font-bold block">{t.ageGender}</span>
            <span className="text-xs font-bold text-[#101D3A]">{ageDisplay} {t.years} • {t.gender}</span>
          </div>

          <div className="p-3 rounded-2xl bg-[#F5F7FB] border border-[#E5EBF3]">
            <span className="text-[10px] text-slate-600 uppercase font-bold block">{t.regToken}</span>
            <span className="text-xs font-bold text-[#1688E8]">{t.tokenDisplay}</span>
          </div>

          <div className="p-3 rounded-2xl bg-[#F5F7FB] border border-[#E5EBF3]">
            <span className="text-[10px] text-slate-600 uppercase font-bold block">{t.primaryPhone}</span>
            <span className="text-xs font-bold text-[#101D3A] flex items-center gap-1 mt-0.5">
              <Phone size={12} className="text-slate-500" />
              {phoneDisplay}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-[#F5F7FB] border border-[#E5EBF3]">
            <span className="text-[10px] text-slate-600 uppercase font-bold block">{t.careFacility}</span>
            <span className="text-xs font-bold text-[#101D3A]">{t.facilityName}</span>
          </div>
        </div>

        {/* Doctor & Care Team */}
        <div className="p-3.5 rounded-2xl bg-[#E9F4FF]/70 border border-[#D0E6FC] flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white text-[#1688E8] flex items-center justify-center shadow-2xs">
            <Stethoscope size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-600 uppercase font-bold block">{t.attendingPhysician}</span>
            <span className="text-xs font-bold text-[#101D3A]">{t.physicianName}</span>
            <span className="text-[11px] text-slate-600 font-medium block">{t.deptCounter}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#1688E8] hover:bg-blue-600 text-white font-bold text-xs active:scale-[0.98] transition-all cursor-pointer"
          >
            {t.closeBtn}
          </button>

          {onSignOut && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSignOut();
              }}
              className="w-full py-2.5 rounded-xl bg-red-50 text-red-600 font-bold text-xs hover:bg-red-100 border border-red-200/80 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut size={14} />
              <span>{t.signOutBtn}</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
