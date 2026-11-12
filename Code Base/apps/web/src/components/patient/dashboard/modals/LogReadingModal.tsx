import React, { useState, useEffect } from 'react';
import { X, Activity, Droplet, Heart, Check, Wind } from 'lucide-react';
import { Language } from '../../../../types';

interface LogReadingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBpSys: number;
  currentBpDia: number;
  currentPulse: number;
  currentSugar: number;
  currentSpo2?: number;
  onSave: (readings: { sys: number; dia: number; pulse: number; sugar: number; spo2?: number }) => void;
  language?: Language;
}

export const LogReadingModal: React.FC<LogReadingModalProps> = ({
  isOpen,
  onClose,
  currentBpSys,
  currentBpDia,
  currentPulse,
  currentSugar,
  currentSpo2 = 98,
  onSave,
  language = 'en',
}) => {
  const [sys, setSys] = useState(currentBpSys.toString());
  const [dia, setDia] = useState(currentBpDia.toString());
  const [pulse, setPulse] = useState(currentPulse.toString());
  const [sugar, setSugar] = useState(currentSugar.toString());
  const [spo2, setSpo2] = useState(currentSpo2.toString());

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
      title: 'Record Today’s Health Readings',
      subtitle: 'Syncs with Kendrapara Hospital care record',
      bpLabel: 'Blood Pressure (mmHg)',
      systolic: 'Systolic (Top)',
      diastolic: 'Diastolic (Bottom)',
      pulseLabel: 'Pulse (BPM)',
      sugarLabel: 'Sugar (mg/dL)',
      spo2Label: 'SpO₂ (%)',
      cancelBtn: 'Cancel',
      saveBtn: 'Save Readings',
    },
    or: {
      title: 'ଆଜିର ସ୍ୱାସ୍ଥ୍ୟ ମାପ ରେକର୍ଡ କରନ୍ତୁ',
      subtitle: 'କେନ୍ଦ୍ରାପଡ଼ା ଡାକ୍ତରଖାନା ରେକର୍ଡ ସହିତ ସିଙ୍କ୍ ହେବ',
      bpLabel: 'ରକ୍ତଚାପ (BP mmHg)',
      systolic: 'ସିଷ୍ଟୋଲିକ୍ (ଉପର)',
      diastolic: 'ଡାୟାଷ୍ଟୋଲିକ୍ (ତଳ)',
      pulseLabel: 'ନାଡ଼ି ସ୍ପନ୍ଦନ (BPM)',
      sugarLabel: 'ସୁଗାର (mg/dL)',
      spo2Label: 'ଅମ୍ଳଜାନ SpO₂ (%)',
      cancelBtn: 'ବାତିଲ୍ କରନ୍ତୁ',
      saveBtn: 'ମାପ ସେଭ୍ କରନ୍ତୁ',
    },
    hi: {
      title: 'आज के स्वास्थ्य माप दर्ज करें',
      subtitle: 'केंद्रपाड़ा अस्पताल रिकॉर्ड से सिंक होगा',
      bpLabel: 'रक्तचाप (BP mmHg)',
      systolic: 'सिस्टोलिक (ऊपरी)',
      diastolic: 'डायस्टोलिक (निचला)',
      pulseLabel: 'नाड़ी गति (BPM)',
      sugarLabel: 'शुगर (mg/dL)',
      spo2Label: 'ऑक्सीजन SpO₂ (%)',
      cancelBtn: 'रद्द करें',
      saveBtn: 'माप सहेजें',
    },
  }[language] || {
    title: 'Record Today’s Health Readings',
    subtitle: 'Syncs with Kendrapara Hospital care record',
    bpLabel: 'Blood Pressure (mmHg)',
    systolic: 'Systolic (Top)',
    diastolic: 'Diastolic (Bottom)',
    pulseLabel: 'Pulse (BPM)',
    sugarLabel: 'Sugar (mg/dL)',
    spo2Label: 'SpO₂ (%)',
    cancelBtn: 'Cancel',
    saveBtn: 'Save Readings',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      sys: parseInt(sys, 10) || currentBpSys,
      dia: parseInt(dia, 10) || currentBpDia,
      pulse: parseInt(pulse, 10) || currentPulse,
      sugar: parseInt(sugar, 10) || currentSugar,
      spo2: parseInt(spo2, 10) || currentSpo2,
    });
    onClose();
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
            <div className="w-9 h-9 rounded-xl bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center shadow-2xs">
              <Activity size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#172B45]">{t.title}</h3>
              <p className="text-xs text-slate-600 font-medium">{t.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 hover:text-[#172B45] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* BP Systolic / Diastolic */}
          <div className="p-3.5 rounded-2xl bg-[#F5F7FB] border border-[#E4EAF2] space-y-2">
            <label className="text-xs font-bold text-[#172B45] flex items-center gap-1.5">
              <Droplet size={13} className="text-[#2878C7] fill-[#2878C7]" />
              {t.bpLabel}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-[10px] text-slate-600 font-medium block mb-1">{t.systolic}</span>
                <input
                  type="number"
                  value={sys}
                  onChange={(e) => setSys(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E4EAF2] text-sm font-bold text-[#172B45] font-mono focus:border-[#2878C7] focus:outline-none"
                  placeholder="128"
                  min="60"
                  max="240"
                />
              </div>
              <div>
                <span className="text-[10px] text-slate-600 font-medium block mb-1">{t.diastolic}</span>
                <input
                  type="number"
                  value={dia}
                  onChange={(e) => setDia(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E4EAF2] text-sm font-bold text-[#172B45] font-mono focus:border-[#2878C7] focus:outline-none"
                  placeholder="82"
                  min="40"
                  max="140"
                />
              </div>
            </div>
          </div>

          {/* Pulse, Blood Sugar & Oxygen SpO2 in 3 Columns */}
          <div className="grid grid-cols-3 gap-2">
            {/* Pulse */}
            <div className="p-3 rounded-2xl bg-[#F5F7FB] border border-[#E4EAF2] space-y-1">
              <label className="text-[11px] font-bold text-[#172B45] flex items-center gap-1 truncate">
                <Heart size={11} className="text-[#E11D48] fill-[#E11D48]" />
                {t.pulseLabel}
              </label>
              <input
                type="number"
                value={pulse}
                onChange={(e) => setPulse(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-[#E4EAF2] text-sm font-bold text-[#172B45] font-mono focus:border-[#2878C7] focus:outline-none"
                placeholder="74"
                min="40"
                max="200"
              />
            </div>

            {/* Blood Sugar */}
            <div className="p-3 rounded-2xl bg-[#F5F7FB] border border-[#E4EAF2] space-y-1">
              <label className="text-[11px] font-bold text-[#172B45] flex items-center gap-1 truncate">
                <Droplet size={11} className="text-[#F59E0B] fill-[#F59E0B]" />
                {t.sugarLabel}
              </label>
              <input
                type="number"
                value={sugar}
                onChange={(e) => setSugar(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-[#E4EAF2] text-sm font-bold text-[#172B45] font-mono focus:border-[#2878C7] focus:outline-none"
                placeholder="142"
                min="40"
                max="500"
              />
            </div>

            {/* Oxygen SpO2 */}
            <div className="p-3 rounded-2xl bg-[#F5F7FB] border border-[#E4EAF2] space-y-1">
              <label className="text-[11px] font-bold text-[#172B45] flex items-center gap-1 truncate">
                <Wind size={11} className="text-[#06B6D4]" />
                {t.spo2Label}
              </label>
              <input
                type="number"
                value={spo2}
                onChange={(e) => setSpo2(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-[#E4EAF2] text-sm font-bold text-[#172B45] font-mono focus:border-[#2878C7] focus:outline-none"
                placeholder="98"
                min="70"
                max="100"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200 transition-colors cursor-pointer"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-[#2878C7] hover:bg-[#1F67B5] text-white font-bold text-xs active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Check size={14} />
              {t.saveBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
