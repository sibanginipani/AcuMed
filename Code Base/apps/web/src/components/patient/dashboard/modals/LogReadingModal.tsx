import React, { useState } from 'react';
import { X, Activity, Droplet, Heart, Check } from 'lucide-react';

interface LogReadingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBpSys: number;
  currentBpDia: number;
  currentPulse: number;
  currentSugar: number;
  onSave: (readings: { sys: number; dia: number; pulse: number; sugar: number }) => void;
}

export const LogReadingModal: React.FC<LogReadingModalProps> = ({
  isOpen,
  onClose,
  currentBpSys,
  currentBpDia,
  currentPulse,
  currentSugar,
  onSave,
}) => {
  const [sys, setSys] = useState(currentBpSys.toString());
  const [dia, setDia] = useState(currentBpDia.toString());
  const [pulse, setPulse] = useState(currentPulse.toString());
  const [sugar, setSugar] = useState(currentSugar.toString());

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      sys: parseInt(sys, 10) || currentBpSys,
      dia: parseInt(dia, 10) || currentBpDia,
      pulse: parseInt(pulse, 10) || currentPulse,
      sugar: parseInt(sugar, 10) || currentSugar,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] p-5 sm:p-6 shadow-xl border border-[#E5EBF3] space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#E9F4FF] text-[#1688E8] flex items-center justify-center">
              <Activity size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#101D3A]">Record Today’s Health Readings</h3>
              <p className="text-xs text-[#526582]">Syncs with Kendrapara Hospital care record</p>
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

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* BP Systolic / Diastolic */}
          <div className="p-3.5 rounded-2xl bg-[#F5F7FB] border border-[#E5EBF3] space-y-2">
            <label className="text-xs font-bold text-[#101D3A] flex items-center gap-1.5">
              <Droplet size={13} className="text-[#1688E8]" />
              Blood Pressure (mmHg)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-[10px] text-[#526582] block mb-1">Systolic (Top)</span>
                <input
                  type="number"
                  value={sys}
                  onChange={(e) => setSys(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5EBF3] text-sm font-bold text-[#101D3A] font-mono focus:border-[#1688E8] focus:outline-none"
                  placeholder="128"
                  min="60"
                  max="240"
                />
              </div>
              <div>
                <span className="text-[10px] text-[#526582] block mb-1">Diastolic (Bottom)</span>
                <input
                  type="number"
                  value={dia}
                  onChange={(e) => setDia(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5EBF3] text-sm font-bold text-[#101D3A] font-mono focus:border-[#1688E8] focus:outline-none"
                  placeholder="82"
                  min="40"
                  max="140"
                />
              </div>
            </div>
          </div>

          {/* Heart Rate & Blood Sugar */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3.5 rounded-2xl bg-[#F5F7FB] border border-[#E5EBF3] space-y-1.5">
              <label className="text-xs font-bold text-[#101D3A] flex items-center gap-1.5">
                <Heart size={13} className="text-[#D94B50]" />
                Pulse (BPM)
              </label>
              <input
                type="number"
                value={pulse}
                onChange={(e) => setPulse(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5EBF3] text-sm font-bold text-[#101D3A] font-mono focus:border-[#1688E8] focus:outline-none"
                placeholder="74"
                min="40"
                max="200"
              />
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F5F7FB] border border-[#E5EBF3] space-y-1.5">
              <label className="text-xs font-bold text-[#101D3A] flex items-center gap-1.5">
                <Droplet size={13} className="text-[#E4A13B]" />
                Sugar (mg/dL)
              </label>
              <input
                type="number"
                value={sugar}
                onChange={(e) => setSugar(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5EBF3] text-sm font-bold text-[#101D3A] font-mono focus:border-[#1688E8] focus:outline-none"
                placeholder="142"
                min="40"
                max="500"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-100 text-[#526582] font-bold text-xs hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-[#1688E8] text-white font-bold text-xs hover:bg-blue-600 active:scale-98 transition-all flex items-center justify-center gap-1.5"
            >
              <Check size={14} />
              Save Readings
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

