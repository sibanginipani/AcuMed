import React from 'react';
import { X, Calendar, AlertTriangle, ArrowRight, Stethoscope, ShieldAlert, Camera } from 'lucide-react';

interface HospitalVisitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectOption: (isEmergency: boolean) => void;
  onScanDocument?: () => void;
}

export const HospitalVisitModal: React.FC<HospitalVisitModalProps> = ({
  isOpen,
  onClose,
  onSelectOption,
  onScanDocument,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] p-5 sm:p-6 shadow-xl border border-[#E5EBF3] space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#E9F4FF] text-[#1688E8] flex items-center justify-center">
              <Calendar size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#101D3A]">Hospital Visit & Triage Gateway</h3>
              <p className="text-xs text-[#526582]">District Hospital, Kendrapara</p>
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

        <p className="text-xs text-[#526582]">
          Please select your visit intent. Emergency cases receive instant priority triage.
        </p>

        {/* Options */}
        <div className="space-y-3">
          
          {/* Regular OPD Check-In */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onSelectOption(false);
            }}
            className="w-full p-4 rounded-2xl border border-[#E5EBF3] hover:border-blue-400 bg-white hover:bg-blue-50/20 text-left transition-all active:scale-[0.99] flex items-center justify-between group shadow-2xs"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E9F4FF] text-[#1688E8] flex items-center justify-center shrink-0 mt-0.5">
                <Stethoscope size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#101D3A] group-hover:text-[#1688E8] transition-colors">
                  Regular OPD Visit / Check-In
                </h4>
                <p className="text-xs text-[#526582] mt-0.5 leading-relaxed">
                  Doctor consultation, routine check-up, new symptoms, or follow-up.
                </p>
              </div>
            </div>
            <ArrowRight size={18} className="text-[#526582] group-hover:text-[#1688E8] group-hover:translate-x-1 transition-all shrink-0 ml-2" />
          </button>

          {/* Emergency Triage Check-In */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onSelectOption(true);
            }}
            className="w-full p-4 rounded-2xl border border-rose-200 bg-rose-50/30 hover:bg-rose-50/70 text-left transition-all active:scale-[0.99] flex items-center justify-between group shadow-2xs"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFF0F0] text-[#D94B50] flex items-center justify-center shrink-0 mt-0.5">
                <ShieldAlert size={20} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="text-sm font-bold text-[#D94B50]">
                    Emergency Triage Check-In
                  </h4>
                  <span className="px-1.5 py-0.2 rounded-full bg-[#D94B50] text-white text-[9px] font-bold uppercase">
                    Priority
                  </span>
                </div>
                <p className="text-xs text-[#526582] mt-0.5 leading-relaxed">
                  Severe chest pain, breathlessness, heavy bleeding, sudden weakness, or trauma.
                </p>
              </div>
            </div>
            <ArrowRight size={18} className="text-[#D94B50] group-hover:translate-x-1 transition-all shrink-0 ml-2" />
          </button>

          {/* Scan Prescription / Past Medical Slip Option */}
          {onScanDocument && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onScanDocument();
              }}
              className="w-full p-4 rounded-2xl border border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50/80 text-left transition-all active:scale-[0.99] flex items-center justify-between group shadow-2xs cursor-pointer"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 mt-0.5">
                  <Camera size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-sm font-bold text-[#101D3A] group-hover:text-indigo-700 transition-colors">
                      Scan Prescription / Past OPD Slip
                    </h4>
                    <span className="px-1.5 py-0.2 rounded-full bg-indigo-600 text-white text-[9px] font-bold uppercase">
                      AI OCR
                    </span>
                  </div>
                  <p className="text-xs text-[#526582] mt-0.5 leading-relaxed">
                    Snap or upload past medical slips before OPD visit to extract medicines and lab records.
                  </p>
                </div>
              </div>
              <ArrowRight size={18} className="text-[#526582] group-hover:text-indigo-700 group-hover:translate-x-1 transition-all shrink-0 ml-2" />
            </button>
          )}

        </div>

        {/* Cancel Button */}
        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-slate-100 text-[#526582] font-bold text-xs hover:bg-slate-200 transition-colors"
        >
          Cancel
        </button>

      </div>
    </div>
  );
};

