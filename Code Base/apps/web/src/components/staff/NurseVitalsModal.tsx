import React, { useState } from 'react';
import { QueueItem, VitalsData, TriageTier } from '../../types';
import { X, Activity, AlertOctagon, Heart, Wind, Thermometer, Droplet, CheckCircle2 } from 'lucide-react';

interface NurseVitalsModalProps {
  patient: QueueItem;
  isOpen: boolean;
  onClose: () => void;
  onSaveVitals: (tokenNumber: number, vitals: VitalsData, newTier?: TriageTier) => void;
}

/**
 * Nurse Stage-2 Vitals Entry & Dynamic Triage Modal (Screen 20)
 * 
 * Clinical Two-Stage Triage Protocol:
 * Logs verified objective physiology and dynamically escalates to RED if hypoxic or hypotensive.
 */
export const NurseVitalsModal: React.FC<NurseVitalsModalProps> = ({
  patient,
  isOpen,
  onClose,
  onSaveVitals,
}) => {
  if (!isOpen) return null;

  const [spo2, setSpo2] = useState<number>(patient.vitals?.spo2 || 91);
  const [systolicBp, setSystolicBp] = useState<number>(patient.vitals?.systolicBp || 150);
  const [diastolicBp, setDiastolicBp] = useState<number>(patient.vitals?.diastolicBp || 95);
  const [heartRate, setHeartRate] = useState<number>(patient.vitals?.heartRate || 108);
  const [respirationRate, setRespirationRate] = useState<number>(patient.vitals?.respirationRate || 24);
  const [temperatureCelsius, setTemperatureCelsius] = useState<number>(patient.vitals?.temperatureCelsius || 37.1);
  const [bloodGlucoseMgDl, setBloodGlucoseMgDl] = useState<number>(patient.vitals?.bloodGlucoseMgDl || 210);

  const isHypoxic = spo2 <= 92;
  const isHypotensive = systolicBp < 90;
  const isTachycardic = heartRate > 100;
  const isTachypneic = respirationRate >= 24;

  const requiresRedEscalation = isHypoxic || isHypotensive;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const vitals: VitalsData = {
      spo2,
      systolicBp,
      diastolicBp,
      heartRate,
      respirationRate,
      temperatureCelsius,
      bloodGlucoseMgDl,
      recordedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      recordedBy: 'Nurse Sunita Rout, RN (Triage)',
    };

    onSaveVitals(patient.tokenNumber, vitals, requiresRedEscalation ? 'RED' : undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-xl rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden animate-fadeIn">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-teal-50 text-teal-700 border border-teal-200 shadow-xs">
              <Activity size={22} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Stage-2 Physiological Vitals Verification
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Patient #{patient.tokenNumber}: {patient.name} ({patient.age} Y / {patient.sex})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Dynamic Escalation Banner */}
        {requiresRedEscalation && (
          <div className="px-6 py-3 bg-red-50 border-b border-red-200 text-red-900 text-xs sm:text-sm font-semibold flex items-center gap-2.5">
            <AlertOctagon size={18} className="text-red-600 shrink-0" />
            <span>
              <strong>Stat Escalation Triggered:</strong> Hypoxia (SpO2 {spo2}%) or critical hemodynamic distress mandates immediate Tier-1 RED priority.
            </span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            {/* SpO2 */}
            <div className={`p-3.5 rounded-2xl border ${isHypoxic ? 'bg-red-50/70 border-red-300' : 'bg-slate-50 border-slate-200'} space-y-1`}>
              <div className="flex items-center justify-between text-slate-600">
                <span className="font-bold flex items-center gap-1">
                  <Wind size={14} className="text-teal-700" /> SpO2 (%)
                </span>
                <span className="text-[10px] text-slate-400">95-100</span>
              </div>
              <input
                type="number"
                value={spo2}
                onChange={(e) => setSpo2(parseInt(e.target.value, 10))}
                className={`w-full text-xl font-mono font-bold bg-transparent border-b pb-1 focus:outline-none ${
                  isHypoxic ? 'text-red-600 border-red-400' : 'text-slate-900 border-slate-300'
                }`}
                required
              />
            </div>

            {/* Blood Pressure Systolic / Diastolic */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="flex items-center justify-between text-slate-600">
                <span className="font-bold flex items-center gap-1">
                  <Heart size={14} className="text-rose-600" /> BP (mmHg)
                </span>
                <span className="text-[10px] text-slate-400">Sys / Dia</span>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={systolicBp}
                  onChange={(e) => setSystolicBp(parseInt(e.target.value, 10))}
                  className="w-1/2 text-xl font-mono font-bold bg-transparent text-slate-900 border-b border-slate-300 pb-1 focus:outline-none"
                  required
                />
                <span className="text-slate-400 font-bold">/</span>
                <input
                  type="number"
                  value={diastolicBp}
                  onChange={(e) => setDiastolicBp(parseInt(e.target.value, 10))}
                  className="w-1/2 text-xl font-mono font-bold bg-transparent text-slate-900 border-b border-slate-300 pb-1 focus:outline-none"
                  required
                />
              </div>
            </div>

            {/* Heart Rate */}
            <div className={`p-3.5 rounded-2xl border ${isTachycardic ? 'bg-amber-50/70 border-amber-300' : 'bg-slate-50 border-slate-200'} space-y-1`}>
              <div className="flex items-center justify-between text-slate-600">
                <span className="font-bold flex items-center gap-1">
                  <Activity size={14} className="text-teal-700" /> Pulse (bpm)
                </span>
                <span className="text-[10px] text-slate-400">60-100</span>
              </div>
              <input
                type="number"
                value={heartRate}
                onChange={(e) => setHeartRate(parseInt(e.target.value, 10))}
                className={`w-full text-xl font-mono font-bold bg-transparent border-b pb-1 focus:outline-none ${
                  isTachycardic ? 'text-amber-800 border-amber-400' : 'text-slate-900 border-slate-300'
                }`}
                required
              />
            </div>

            {/* Respiration Rate */}
            <div className={`p-3.5 rounded-2xl border ${isTachypneic ? 'bg-orange-50/70 border-orange-300' : 'bg-slate-50 border-slate-200'} space-y-1`}>
              <div className="flex items-center justify-between text-slate-600">
                <span className="font-bold flex items-center gap-1">
                  <Wind size={14} className="text-teal-700" /> RR (/min)
                </span>
                <span className="text-[10px] text-slate-400">12-20</span>
              </div>
              <input
                type="number"
                value={respirationRate}
                onChange={(e) => setRespirationRate(parseInt(e.target.value, 10))}
                className={`w-full text-xl font-mono font-bold bg-transparent border-b pb-1 focus:outline-none ${
                  isTachypneic ? 'text-orange-800 border-orange-400' : 'text-slate-900 border-slate-300'
                }`}
                required
              />
            </div>

            {/* Temperature */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="flex items-center justify-between text-slate-600">
                <span className="font-bold flex items-center gap-1">
                  <Thermometer size={14} className="text-amber-600" /> Temp (°C)
                </span>
                <span className="text-[10px] text-slate-400">36.5-37.5</span>
              </div>
              <input
                type="number"
                step="0.1"
                value={temperatureCelsius}
                onChange={(e) => setTemperatureCelsius(parseFloat(e.target.value))}
                className="w-full text-xl font-mono font-bold bg-transparent text-slate-900 border-b border-slate-300 pb-1 focus:outline-none"
                required
              />
            </div>

            {/* Blood Glucose */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="flex items-center justify-between text-slate-600">
                <span className="font-bold flex items-center gap-1">
                  <Droplet size={14} className="text-rose-600" /> RBS (mg/dL)
                </span>
                <span className="text-[10px] text-slate-400">Random</span>
              </div>
              <input
                type="number"
                value={bloodGlucoseMgDl}
                onChange={(e) => setBloodGlucoseMgDl(parseInt(e.target.value, 10))}
                className="w-full text-xl font-mono font-bold bg-transparent text-slate-900 border-b border-slate-300 pb-1 focus:outline-none"
              />
            </div>
          </div>

          {/* Modal Actions */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-bold flex items-center gap-2 shadow-md shadow-teal-700/20 transition-all"
            >
              <CheckCircle2 size={16} strokeWidth={2.5} />
              <span>Commit Vitals to Chart</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NurseVitalsModal;
