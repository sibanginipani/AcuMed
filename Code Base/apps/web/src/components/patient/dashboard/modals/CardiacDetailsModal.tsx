import React from 'react';
import { X, Activity, Heart, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface CardiacDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  recoveryRate?: number;
  heartRate?: number;
}

export const CardiacDetailsModal: React.FC<CardiacDetailsModalProps> = ({
  isOpen,
  onClose,
  recoveryRate = 94,
  heartRate = 74,
}) => {
  if (!isOpen) return null;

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
              <h3 className="text-base font-bold text-[#101D3A]">Cardiac Health Breakdown</h3>
              <p className="text-xs text-[#526582]">Telemetry Record • District Hospital Kendrapara</p>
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

        {/* 12-lead ECG Waveform Snippet */}
        <div className="p-4 rounded-2xl bg-[#F5F7FB] border border-[#E5EBF3] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#101D3A] flex items-center gap-1.5">
              <Heart size={14} className="text-[#D94B50]" />
              Lead II Rhythm Strip
            </span>
            <span className="text-[10px] font-mono text-[#24A765] bg-[#DDF6E9] px-2 py-0.5 rounded-full font-bold">
              SINUS RHYTHM
            </span>
          </div>

          <div className="w-full h-16 bg-white rounded-xl border border-[#E5EBF3] p-2 flex items-center">
            <svg viewBox="0 0 300 40" className="w-full h-full text-[#35B9B0]" fill="none">
              <path
                d="M 0 20 L 30 20 L 35 15 L 40 20 L 50 20 L 55 6 L 62 34 L 70 10 L 78 28 L 84 20 L 110 20 L 115 15 L 120 20 L 130 20 L 135 6 L 142 34 L 150 10 L 158 28 L 164 20 L 190 20 L 195 15 L 200 20 L 210 20 L 215 6 L 222 34 L 230 10 L 238 28 L 244 20 L 300 20"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="flex items-center justify-between text-[10px] text-[#526582]">
            <span>Cal: 25mm/s • 10mm/mV</span>
            <span>PR: 154ms • QRS: 88ms • QTc: 412ms</span>
          </div>
        </div>

        {/* Clinical Parameters List */}
        <div className="space-y-2">
          <div className="p-3 rounded-xl bg-white border border-[#E5EBF3] flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-[#101D3A] block">Cardiac Recovery Index</span>
              <span className="text-[11px] text-[#526582]">Computed from resting telemetry & exertion</span>
            </div>
            <span className="text-base font-black font-mono text-[#1688E8]">{recoveryRate}%</span>
          </div>

          <div className="p-3 rounded-xl bg-white border border-[#E5EBF3] flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-[#101D3A] block">Resting Heart Rate</span>
              <span className="text-[11px] text-[#526582]">Hemodynamic pulse frequency</span>
            </div>
            <span className="text-base font-black font-mono text-[#101D3A]">{heartRate} BPM</span>
          </div>

          <div className="p-3 rounded-xl bg-white border border-[#E5EBF3] flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-[#101D3A] block">Aortic Valve & Wall Motion</span>
              <span className="text-[11px] text-[#526582]">No acute insufficiency detected</span>
            </div>
            <span className="text-xs font-bold text-[#24A765] bg-[#DDF6E9] px-2 py-0.5 rounded-full">Stable</span>
          </div>
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-[#1688E8] text-white font-bold text-xs hover:bg-blue-600 active:scale-98 transition-all"
        >
          Close Cardiac Details
        </button>

      </div>
    </div>
  );
};

