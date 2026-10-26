import React, { useState } from 'react';
import { QueueItem, VitalsData, TriageTier } from '../../types';
import { Save, Siren, Clock, AlertCircle, ArrowUpRight, Check, X, ShieldAlert } from 'lucide-react';

interface NurseVitalsModalProps {
  patient: QueueItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveVitals: (tokenNumber: number, vitals: VitalsData, newTier?: TriageTier) => void;
}

export const NurseVitalsModal: React.FC<NurseVitalsModalProps> = ({
  patient,
  isOpen,
  onClose,
  onSaveVitals,
}) => {
  if (!isOpen) return null;

  const [selectedToken, setSelectedToken] = useState<string>('GM-024');
  const [spo2, setSpo2] = useState('96');
  const [pulse, setPulse] = useState('94');
  const [respRate, setRespRate] = useState('22');
  const [systolic, setSystolic] = useState('148');
  const [diastolic, setDiastolic] = useState('92');
  const [temperature, setTemperature] = useState('37.2');
  const [bloodSugar, setBloodSugar] = useState('Not measured');
  const [overrideReason, setOverrideReason] = useState('');

  const queueList = [
    { token: 'GM-024', status: '2 min · Immediate', tier: 'Red' },
    { token: 'GM-019', status: '18 min · Overdue', tier: 'Orange' },
    { token: 'GM-021', status: '8 min · Review', tier: 'Orange' },
    { token: 'GM-012', status: '64 min · Overdue', tier: 'Yellow' },
    { token: 'GM-022', status: '12 min · Waiting', tier: 'Yellow' },
    { token: 'GM-023', status: '9 min · Waiting', tier: 'Green' },
  ];

  const handleSave = () => {
    onSaveVitals(
      24,
      {
        spo2: Number(spo2) || 96,
        heartRate: Number(pulse) || 94,
        respirationRate: Number(respRate) || 22,
        systolicBp: Number(systolic) || 148,
        diastolicBp: Number(diastolic) || 92,
        temperatureCelsius: Number(temperature) || 37.2,
        recordedAt: '10:32 IST',
        recordedBy: 'Nurse Sunita Rout, RN (N-007)',
      },
      'RED'
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-5xl bg-[#F6F7F3] rounded-[36px] shadow-2xl border border-[#DCE5DE] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-8 py-5 border-b border-[#DCE5DE] flex items-center justify-between bg-white shrink-0">
          <div>
            <h2 className="text-xl font-black text-[#203B38]">
              Nurse vitals and re-evaluation
            </h2>
            <p className="text-xs text-[#657671] mt-0.5 font-medium">
              Stage-2 objective physiological assessment
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#F6F7F3] hover:bg-slate-200 flex items-center justify-center text-[#657671] transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body: Left Queue Column, Right Vital Form */}
        <div className="flex-1 flex flex-col md:flex-row overflow-y-auto">
          {/* Left Column: Queue Context (260px) */}
          <div className="w-full md:w-64 bg-[#F6F7F3] p-5 border-r border-[#DCE5DE] space-y-4 shrink-0">
            <p className="text-[11px] font-bold text-[#657671] uppercase tracking-wider">
              Queue Context
            </p>

            <div className="space-y-2">
              {queueList.map((item) => {
                const isSelected = selectedToken === item.token;
                return (
                  <div
                    key={item.token}
                    onClick={() => setSelectedToken(item.token)}
                    className={`p-3 rounded-2xl cursor-pointer transition-all border ${
                      isSelected
                        ? 'bg-white border-[#28665C] ring-1 ring-[#28665C] shadow-xs'
                        : 'bg-white/60 border-[#DCE5DE] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs text-[#203B38]">{item.token}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          item.tier === 'Red'
                            ? 'bg-[#FFF1EF] text-[#A01D1D]'
                            : item.tier === 'Orange'
                            ? 'bg-[#FFF3E8] text-[#EA580C]'
                            : item.tier === 'Yellow'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-[#E7F0E9] text-[#28665C]'
                        }`}
                      >
                        {item.tier}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#657671] mt-0.5">{item.status}</p>
                  </div>
                );
              })}
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900 leading-snug">
              Missing readings stay &quot;Not measured&quot;. They are never treated as zero.
            </div>
          </div>

          {/* Right Column: Vitals Form */}
          <div className="flex-1 p-6 md:p-8 space-y-5 bg-white">
            {/* Input Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-[#657671] uppercase tracking-wider mb-1">
                  SpO₂ · %
                </label>
                <input
                  type="text"
                  value={spo2}
                  onChange={(e) => setSpo2(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] font-mono font-bold text-sm text-[#203B38] focus:border-[#28665C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#657671] uppercase tracking-wider mb-1">
                  Pulse · bpm
                </label>
                <input
                  type="text"
                  value={pulse}
                  onChange={(e) => setPulse(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] font-mono font-bold text-sm text-[#203B38] focus:border-[#28665C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#657671] uppercase tracking-wider mb-1">
                  Respiratory rate
                </label>
                <input
                  type="text"
                  value={respRate}
                  onChange={(e) => setRespRate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] font-mono font-bold text-sm text-[#203B38] focus:border-[#28665C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#657671] uppercase tracking-wider mb-1">
                  Systolic · mmHg
                </label>
                <input
                  type="text"
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] font-mono font-bold text-sm text-[#203B38] focus:border-[#28665C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#657671] uppercase tracking-wider mb-1">
                  Diastolic · mmHg
                </label>
                <input
                  type="text"
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] font-mono font-bold text-sm text-[#203B38] focus:border-[#28665C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#657671] uppercase tracking-wider mb-1">
                  Temperature · °C
                </label>
                <input
                  type="text"
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] font-mono font-bold text-sm text-[#203B38] focus:border-[#28665C] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="col-span-2 sm:col-span-3">
                <label className="block text-[11px] font-bold text-[#657671] uppercase tracking-wider mb-1">
                  Blood sugar · mg/dL
                </label>
                <input
                  type="text"
                  value={bloodSugar}
                  onChange={(e) => setBloodSugar(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] font-mono font-bold text-sm text-[#203B38] focus:border-[#28665C] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Re-evaluation Result Box */}
            <div className="p-4 rounded-2xl bg-[#FFF1EF] border border-[#FDA29B] space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D92D20] text-white text-xs font-bold">
                  <Siren size={12} className="animate-pulse" />
                  <span>Red • Immediate</span>
                </span>
                <span className="text-xs font-bold text-[#A01D1D]">
                  Unchanged • human review needed
                </span>
              </div>
              <p className="text-xs text-[#A01D1D] leading-relaxed">
                RF_ACS_01 ↗ — Chest pain + left arm radiation + sweating. These vitals do not clear the symptom trigger.
              </p>
            </div>

            {/* Manual Override Field */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#203B38]">
                Manual override • reason required
              </label>
              <input
                type="text"
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="Enter clinical reason..."
                className="w-full h-11 px-3.5 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] text-xs text-[#203B38] focus:border-[#28665C] focus:bg-white focus:outline-none"
              />
              <p className="text-[10px] text-[#657671]">
                Only a doctor or senior nurse may lower Red / Orange. Request senior review ↗
              </p>
            </div>

            {/* Action CTA Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleSave}
                className="w-full h-13 rounded-2xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all"
              >
                <Save size={18} />
                <span>Save vitals & re-evaluate</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NurseVitalsModal;
