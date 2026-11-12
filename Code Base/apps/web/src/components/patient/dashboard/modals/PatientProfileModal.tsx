import React, { useEffect } from 'react';
import { X, User, Phone, ShieldCheck, Stethoscope, HeartHandshake, LogOut } from 'lucide-react';
import { PatientProfile } from '../../../../types';

interface PatientProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient?: Partial<PatientProfile>;
  onSignOut?: () => void;
}

export const PatientProfileModal: React.FC<PatientProfileModalProps> = ({
  isOpen,
  onClose,
  patient,
  onSignOut,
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
  const phoneDisplay = patient?.phone || '9876543210';
  const abhaDisplay = patient?.abhaNumber || '91-4820-1928-3012';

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
            <div className="w-10 h-10 rounded-full bg-[#E9F4FF] text-[#1688E8] flex items-center justify-center">
              <User size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#101D3A]">
                {patient?.fullName || 'Anil Pradhan'}
              </h3>
              <p className="text-xs text-[#526582]">ABHA: {abhaDisplay}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Profile Details Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-2xl bg-[#F5F7FB] border border-[#E5EBF3]">
            <span className="text-[10px] text-[#526582] uppercase font-bold block">Age & Gender</span>
            <span className="text-xs font-bold text-[#101D3A]">{ageDisplay} Yrs • {normalizedSex}</span>
          </div>

          <div className="p-3 rounded-2xl bg-[#F5F7FB] border border-[#E5EBF3]">
            <span className="text-[10px] text-[#526582] uppercase font-bold block">Hospital Reg Token</span>
            <span className="text-xs font-bold text-[#1688E8]">Token #{tokenDisplay}</span>
          </div>

          <div className="p-3 rounded-2xl bg-[#F5F7FB] border border-[#E5EBF3]">
            <span className="text-[10px] text-[#526582] uppercase font-bold block">Primary Phone</span>
            <span className="text-xs font-bold text-[#101D3A] flex items-center gap-1 mt-0.5">
              <Phone size={12} className="text-[#526582]" />
              {phoneDisplay}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-[#F5F7FB] border border-[#E5EBF3]">
            <span className="text-[10px] text-[#526582] uppercase font-bold block">Care Facility</span>
            <span className="text-xs font-bold text-[#101D3A]">Kendrapara District Hospital</span>
          </div>
        </div>

        {/* Doctor & Care Team */}
        <div className="p-3.5 rounded-2xl bg-[#E9F4FF]/70 border border-[#D0E6FC] flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white text-[#1688E8] flex items-center justify-center shadow-2xs">
            <Stethoscope size={18} />
          </div>
          <div>
            <span className="text-[10px] text-[#526582] uppercase font-bold block">Attending Physician</span>
            <span className="text-xs font-bold text-[#101D3A]">Dr. Debi Prasad Jena, MD</span>
            <span className="text-[11px] text-[#526582] block">General Medicine • Counter 3</span>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#1688E8] text-white font-bold text-xs hover:bg-blue-600 active:scale-98 transition-all"
          >
            Close Profile
          </button>

          {onSignOut && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSignOut();
              }}
              className="w-full py-2.5 rounded-xl bg-red-50 text-red-600 font-bold text-xs hover:bg-red-100 border border-red-200/80 active:scale-98 transition-all flex items-center justify-center gap-2"
            >
              <LogOut size={14} />
              <span>Sign Out / Switch Patient</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

