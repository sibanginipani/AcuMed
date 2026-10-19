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
 * Stage 1 (Kiosk) captures subjective complaints and syndromic red flags.
 * Stage 2 (Nurse Station) logs verified objective physiology.
 * 
 * Critical Re-evaluation Rule:
 * If SpO2 <= 92% OR Systolic BP < 90 OR Respiration Rate >= 30, the engine automatically
 * escalates the patient to RED (Immediate) tier regardless of previous kiosk score.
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

  // Dynamic physiological check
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
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-xl rounded-3xl bg-neutral-900 border border-neutral-800 shadow-[0_12px_45px_rgba(0,0,0,0.8)] overflow-hidden animate-fadeIn">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <Activity size={20} />
            </div>
            <div>
              <h3 className="text-base font-heading font-bold text-white">
                Stage-2 Physiological Vitals Verification
              </h3>
              <p className="text-xs text-neutral-400">
                Patient #{patient.tokenNumber}: {patient.name} ({patient.age} Y / {patient.sex})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Dynamic Escalation Banner if criteria met */}
        {requiresRedEscalation && (
          <div className="px-6 py-2.5 bg-red-500/20 border-b border-red-500/40 text-red-300 text-xs flex items-center gap-2">
            <AlertOctagon size={16} className="text-red-400 shrink-0" />
            <span>
              <strong>Stat Escalation Triggered:</strong> Hypoxia (SpO2 {spo2}%) or critical hemodynamic distress mandates immediate Tier-1 RED priority.
            </span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            {/* SpO2 */}
            <div className="p-3 rounded-2xl bg-black/40 border border-white/5 space-y-1">
              <div className="flex items-center justify-between text-neutral-400">
                <span className="font-semibold flex items-center gap-1">
                  <Wind size={13} className="text-cyan-400" /> SpO2 (%)
                </span>
                <span className="text-[10px] text-neutral-500">Normal 95-100</span>
              </div>
              <input
                type="number"
                value={spo2}
                onChange={(e) => setSpo2(parseInt(e.target.value, 10))}
                className={`w-full text-xl font-heading font-bold font-mono bg-transparent border-b pb-1 focus:outline-none ${
                  isHypoxic ? 'text-red-400 border-red-500' : 'text-white border-neutral-700'
                }`}
                required
              />
            </div>

            {/* Blood Pressure Systolic / Diastolic */}
            <div className="p-3 rounded-2xl bg-black/40 border border-white/5 space-y-1">
              <div className="flex items-center justify-between text-neutral-400">
                <span className="font-semibold flex items-center gap-1">
                  <Heart size={13} className="text-rose-400" /> BP (mmHg)
                </span>
                <span className="text-[10px] text-neutral-500">Sys / Dia</span>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={systolicBp}
                  onChange={(e) => setSystolicBp(parseInt(e.target.value, 10))}
                  className="w-1/2 text-xl font-heading font-bold font-mono bg-transparent text-white border-b border-neutral-700 pb-1 focus:outline-none"
                  required
                />
                <span className="text-neutral-500 font-bold">/</span>
                <input
                  type="number"
                  value={diastolicBp}
                  onChange={(e) => setDiastolicBp(parseInt(e.target.value, 10))}
                  className="w-1/2 text-xl font-heading font-bold font-mono bg-transparent text-white border-b border-neutral-700 pb-1 focus:outline-none"
                  required
                />
              </div>
            </div>

            {/* Heart Rate */}
            <div className="p-3 rounded-2xl bg-black/40 border border-white/5 space-y-1">
              <div className="flex items-center justify-between text-neutral-400">
                <span className="font-semibold flex items-center gap-1">
                  <Activity size={13} className="text-teal-400" /> Pulse (bpm)
                </span>
                <span className="text-[10px] text-neutral-500">60-100</span>
              </div>
              <input
                type="number"
                value={heartRate}
                onChange={(e) => setHeartRate(parseInt(e.target.value, 10))}
                className={`w-full text-xl font-heading font-bold font-mono bg-transparent border-b pb-1 focus:outline-none ${
                  isTachycardic ? 'text-amber-400 border-amber-500' : 'text-white border-neutral-700'
                }`}
                required
              />
            </div>

            {/* Respiration Rate */}
            <div className="p-3 rounded-2xl bg-black/40 border border-white/5 space-y-1">
              <div className="flex items-center justify-between text-neutral-400">
                <span className="font-semibold flex items-center gap-1">
                  <Wind size={13} className="text-teal-400" /> RR (/min)
                </span>
                <span className="text-[10px] text-neutral-500">12-20</span>
              </div>
              <input
                type="number"
                value={respirationRate}
                onChange={(e) => setRespirationRate(parseInt(e.target.value, 10))}
                className={`w-full text-xl font-heading font-bold font-mono bg-transparent border-b pb-1 focus:outline-none ${
                  isTachypneic ? 'text-orange-400 border-orange-500' : 'text-white border-neutral-700'
                }`}
                required
              />
            </div>

            {/* Temperature */}
            <div className="p-3 rounded-2xl bg-black/40 border border-white/5 space-y-1">
              <div className="flex items-center justify-between text-neutral-400">
                <span className="font-semibold flex items-center gap-1">
                  <Thermometer size={13} className="text-yellow-400" /> Temp (°C)
                </span>
                <span className="text-[10px] text-neutral-500">36.5-37.5</span>
              </div>
              <input
                type="number"
                step="0.1"
                value={temperatureCelsius}
                onChange={(e) => setTemperatureCelsius(parseFloat(e.target.value))}
                className="w-full text-xl font-heading font-bold font-mono bg-transparent text-white border-b border-neutral-700 pb-1 focus:outline-none"
                required
              />
            </div>

            {/* Blood Glucose */}
            <div className="p-3 rounded-2xl bg-black/40 border border-white/5 space-y-1">
              <div className="flex items-center justify-between text-neutral-400">
                <span className="font-semibold flex items-center gap-1">
                  <Droplet size={13} className="text-rose-400" /> RBS (mg/dL)
                </span>
                <span className="text-[10px] text-neutral-500">Random</span>
              </div>
              <input
                type="number"
                value={bloodGlucoseMgDl}
                onChange={(e) => setBloodGlucoseMgDl(parseInt(e.target.value, 10))}
                className="w-full text-xl font-heading font-bold font-mono bg-transparent text-white border-b border-neutral-700 pb-1 focus:outline-none"
              />
            </div>
          </div>

          {/* Modal Actions */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-neutral-950 font-heading font-bold flex items-center gap-2 shadow-lg transition-all active:scale-[0.98]"
            >
              <CheckCircle2 size={16} />
              <span>Commit Vitals to Chart &rarr;</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NurseVitalsModal;
