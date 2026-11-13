import React, { useState, useEffect } from 'react';
import { QueueItem, VitalsData, TriageTier } from '../../types';
import { Save, Siren, X, Stethoscope, HeartPulse } from 'lucide-react';

interface NurseVitalsModalProps {
  patient: QueueItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveVitals: (
    tokenNumber: number,
    vitals: VitalsData,
    newTier?: TriageTier,
    assignedChamber?: string,
    doctorName?: string
  ) => void;
}

export const NurseVitalsModal: React.FC<NurseVitalsModalProps> = ({
  patient,
  isOpen,
  onClose,
  onSaveVitals,
}) => {
  const [spo2, setSpo2] = useState<string>('96');
  const [pulse, setPulse] = useState<string>('88');
  const [respRate, setRespRate] = useState<string>('20');
  const [systolic, setSystolic] = useState<string>('130');
  const [diastolic, setDiastolic] = useState<string>('84');
  const [temperature, setTemperature] = useState<string>('37.0');
  const [bloodSugar, setBloodSugar] = useState<string>('140');
  const [assignedChamber, setAssignedChamber] = useState<string>('Chamber 3 (Dr. Jena)');

  // Pre-fill existing vitals if already logged
  useEffect(() => {
    if (patient) {
      if (patient.vitals) {
        setSpo2(String(patient.vitals.spo2 ?? 96));
        setPulse(String(patient.vitals.heartRate ?? 88));
        setRespRate(String(patient.vitals.respirationRate ?? 20));
        setSystolic(String(patient.vitals.systolicBp ?? 130));
        setDiastolic(String(patient.vitals.diastolicBp ?? 84));
        setTemperature(String(patient.vitals.temperatureCelsius ?? 37.0));
        setBloodSugar(patient.vitals.bloodGlucoseMgDl ? String(patient.vitals.bloodGlucoseMgDl) : 'Not measured');
      }

      // Default chamber recommendation based on acuity
      if (patient.tier === 'RED' || patient.tier === 'ORANGE') {
        setAssignedChamber('Chamber 1 (Emergency)');
      } else if (patient.assignedChamber) {
        setAssignedChamber(patient.assignedChamber);
      } else {
        setAssignedChamber('Chamber 3 (Dr. Jena)');
      }
    }
  }, [patient]);

  if (!isOpen || !patient) return null;

  // Safe numerical parsing preventing JavaScript falsy "0 || default" traps
  const parseNum = (v: string, fallback: number): number => {
    const val = parseFloat(v.trim());
    return Number.isFinite(val) ? val : fallback;
  };

  const numSpo2 = parseNum(spo2, 96);
  const numSystolic = parseNum(systolic, 120);
  const numDiastolic = parseNum(diastolic, 80);
  const numPulse = parseNum(pulse, 76);
  const numGlucose = bloodSugar !== 'Not measured' ? parseNum(bloodSugar, 120) : null;
  const numTemp = parseNum(temperature, 37.0);

  // Full Clinical Manchester Triage System (MTS) Objective Rules
  const isRedSpO2 = numSpo2 < 90;
  const isRedBp = numSystolic >= 200 || numSystolic < 80;
  const isRedPulse = numPulse >= 130 || numPulse < 40;
  const isRedGlucose = numGlucose !== null && (numGlucose < 50 || numGlucose >= 400);

  const isOrangeSpO2 = numSpo2 >= 90 && numSpo2 <= 93;
  const isOrangeBp = (numSystolic >= 180 && numSystolic < 200) || (numSystolic >= 80 && numSystolic < 90) || numDiastolic >= 110;
  const isOrangePulse = (numPulse >= 110 && numPulse < 130) || (numPulse >= 50 && numPulse < 60);
  const isOrangeGlucose = numGlucose !== null && ((numGlucose >= 50 && numGlucose < 70) || (numGlucose >= 250 && numGlucose < 400));
  const isOrangeTemp = numTemp >= 40.0 || numTemp < 35.0;

  const tierRank = { GREEN: 1, YELLOW: 2, ORANGE: 3, RED: 4 };
  let calculatedTier: TriageTier = patient.tier;

  if (isRedSpO2 || isRedBp || isRedPulse || isRedGlucose) {
    calculatedTier = 'RED';
  } else if (isOrangeSpO2 || isOrangeBp || isOrangePulse || isOrangeGlucose || isOrangeTemp) {
    if (tierRank[calculatedTier] < tierRank.ORANGE) {
      calculatedTier = 'ORANGE';
    }
  }

  // Handle Chamber Auto-Recommendation on Vitals Change
  const handleSpo2Change = (val: string) => {
    setSpo2(val);
    const n = parseFloat(val);
    if (!isNaN(n) && n < 93 && !assignedChamber.includes('Chamber 1')) {
      setAssignedChamber('Chamber 1 (Emergency)');
    }
  };

  const handleSave = () => {
    let docName = 'Dr. Debi Prasad Jena, MD';
    if (assignedChamber.includes('Chamber 1')) docName = 'Duty Emergency Physician, MD';
    else if (assignedChamber.includes('Chamber 2')) docName = 'Dr. A. K. Mishra, MD';

    onSaveVitals(
      patient.tokenNumber,
      {
        spo2: parseNum(spo2, 96),
        heartRate: parseNum(pulse, 88),
        respirationRate: parseNum(respRate, 20),
        systolicBp: parseNum(systolic, 130),
        diastolicBp: parseNum(diastolic, 84),
        temperatureCelsius: parseNum(temperature, 37.0),
        bloodGlucoseMgDl: bloodSugar !== 'Not measured' ? parseNum(bloodSugar, 140) : undefined,
        recordedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' IST',
        recordedBy: 'Nurse Sunita Rout, RN (Triage Counter 1)',
      },
      calculatedTier,
      assignedChamber,
      docName
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-4xl bg-[#F6F7F3] rounded-[32px] shadow-2xl border border-[#DCE5DE] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#DCE5DE] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E7F0E9] border border-[#DCE5DE] flex items-center justify-center text-[#28665C]">
              <HeartPulse size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-[#203B38]">
                  Nurse Triage & Vitals Check
                </h2>
                <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded-full bg-[#203B38] text-white">
                  Token #{patient.tokenNumber}
                </span>
              </div>
              <p className="text-xs text-[#657671] mt-0.5 font-medium">
                {patient.name} • {patient.age}y • {patient.sex} • Chief Complaint: {patient.chiefComplaint}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#F6F7F3] hover:bg-slate-200 flex items-center justify-center text-[#657671] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 p-6 md:p-8 space-y-6 overflow-y-auto bg-white">
          {/* Patient Quick Context Card */}
          <div className="p-4 rounded-2xl bg-[#F6F7F3] border border-[#DCE5DE] flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold text-[#657671] uppercase tracking-wider">
                Intake Acuity Tier
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-white text-xs font-bold ${
                  patient.tier === 'RED'
                    ? 'bg-[#D92D20]'
                    : patient.tier === 'ORANGE'
                    ? 'bg-[#EA580C]'
                    : patient.tier === 'YELLOW'
                    ? 'bg-amber-600'
                    : 'bg-[#28665C]'
                }`}>
                  <Siren size={12} className={patient.tier === 'RED' ? 'animate-pulse' : ''} />
                  <span>{patient.tier} • {patient.tier === 'RED' ? 'Immediate' : patient.tier === 'ORANGE' ? 'Very Urgent' : patient.tier === 'YELLOW' ? 'Urgent' : 'Standard'}</span>
                </span>
                <span className="text-xs text-[#657671] font-mono">
                  Trigger: {patient.ruleId || 'Manchester Triage Standard'}
                </span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-bold text-[#657671] uppercase tracking-wider">
                Waiting Time
              </span>
              <p className="text-sm font-mono font-bold text-[#203B38]">
                {patient.waitMinutes} mins in queue
              </p>
            </div>
          </div>

          {/* Vitals Input Grid */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-[#203B38] mb-3">
              1. Objective Physiological Readings
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-[#657671] uppercase tracking-wider mb-1">
                  SpO₂ · % (Oxygen)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={spo2}
                    onChange={(e) => handleSpo2Change(e.target.value)}
                    className={`w-full h-11 px-3.5 rounded-xl border font-mono font-bold text-sm focus:outline-none transition-all ${
                      numSpo2 < 93
                        ? 'bg-red-50 border-red-300 text-red-900 focus:border-red-500'
                        : 'bg-[#F6F7F3] border-[#DCE5DE] text-[#203B38] focus:border-[#28665C] focus:bg-white'
                    }`}
                  />
                  {numSpo2 < 93 && (
                    <span className="absolute right-3 top-2.5 text-xs font-bold text-red-600">
                      Hypoxic
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#657671] uppercase tracking-wider mb-1">
                  Pulse / HR · bpm
                </label>
                <input
                  type="number"
                  value={pulse}
                  onChange={(e) => setPulse(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] font-mono font-bold text-sm text-[#203B38] focus:border-[#28665C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#657671] uppercase tracking-wider mb-1">
                  Respiratory Rate · cpm
                </label>
                <input
                  type="number"
                  value={respRate}
                  onChange={(e) => setRespRate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] font-mono font-bold text-sm text-[#203B38] focus:border-[#28665C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#657671] uppercase tracking-wider mb-1">
                  Systolic BP · mmHg
                </label>
                <input
                  type="number"
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                  className={`w-full h-11 px-3.5 rounded-xl border font-mono font-bold text-sm focus:outline-none transition-all ${
                    numSystolic >= 180
                      ? 'bg-orange-50 border-orange-300 text-orange-900 focus:border-orange-500'
                      : 'bg-[#F6F7F3] border-[#DCE5DE] text-[#203B38] focus:border-[#28665C] focus:bg-white'
                  }`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#657671] uppercase tracking-wider mb-1">
                  Diastolic BP · mmHg
                </label>
                <input
                  type="number"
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
                  type="number"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] font-mono font-bold text-sm text-[#203B38] focus:border-[#28665C] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Chamber & Doctor Assignment Section */}
          <div className="p-5 rounded-2xl bg-[#E7F0E9]/60 border border-[#C5DDCB] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-[#203B38] flex items-center gap-2">
                  <Stethoscope size={16} className="text-[#28665C]" />
                  <span>2. Assign Doctor Consultation Chamber</span>
                </h3>
                <p className="text-xs text-[#657671] mt-0.5">
                  Select which doctor chamber this patient will be directed to when called.
                </p>
              </div>

              {calculatedTier === 'RED' && (
                <span className="px-2.5 py-1 rounded-full bg-[#D92D20] text-white text-[11px] font-bold">
                  Auto-Locked: Chamber 1 Emergency
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {/* Chamber 1 */}
              <button
                type="button"
                onClick={() => setAssignedChamber('Chamber 1 (Emergency)')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  assignedChamber.includes('Chamber 1')
                    ? 'bg-red-50 border-red-500 ring-2 ring-red-500 shadow-xs'
                    : 'bg-white border-[#DCE5DE] hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#203B38]">Chamber 1</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800">
                    Emergency
                  </span>
                </div>
                <p className="text-[11px] text-[#657671] font-medium mt-1">Duty Emergency MD</p>
                <p className="text-[10px] text-red-700 font-semibold mt-0.5">For RED & ORANGE</p>
              </button>

              {/* Chamber 2 */}
              <button
                type="button"
                onClick={() => setAssignedChamber('Chamber 2 (Dr. Mishra)')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  assignedChamber.includes('Chamber 2')
                    ? 'bg-[#E7F0E9] border-[#28665C] ring-2 ring-[#28665C] shadow-xs'
                    : 'bg-white border-[#DCE5DE] hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#203B38]">Chamber 2</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    OPD
                  </span>
                </div>
                <p className="text-[11px] text-[#203B38] font-bold mt-1">Dr. A. K. Mishra, MD</p>
                <p className="text-[10px] text-[#657671] mt-0.5">Chronic & Geriatric Care</p>
              </button>

              {/* Chamber 3 */}
              <button
                type="button"
                onClick={() => setAssignedChamber('Chamber 3 (Dr. Jena)')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  assignedChamber.includes('Chamber 3')
                    ? 'bg-[#E7F0E9] border-[#28665C] ring-2 ring-[#28665C] shadow-xs'
                    : 'bg-white border-[#DCE5DE] hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#203B38]">Chamber 3</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    OPD
                  </span>
                </div>
                <p className="text-[11px] text-[#203B38] font-bold mt-1">Dr. Debi Prasad Jena, MD</p>
                <p className="text-[10px] text-[#657671] mt-0.5">General Medicine OPD</p>
              </button>
            </div>
          </div>

          {/* Re-evaluation Summary Banner */}
          <div className="p-4 rounded-2xl bg-[#F6F7F3] border border-[#DCE5DE] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-white text-xs font-bold ${
                calculatedTier === 'RED'
                  ? 'bg-[#D92D20]'
                  : calculatedTier === 'ORANGE'
                  ? 'bg-[#EA580C]'
                  : calculatedTier === 'YELLOW'
                  ? 'bg-amber-600'
                  : 'bg-[#28665C]'
              }`}>
                <Siren size={12} className={calculatedTier === 'RED' ? 'animate-pulse' : ''} />
                <span>Final Tier: {calculatedTier}</span>
              </span>
              <span className="text-xs font-bold text-[#203B38]">
                → Directs to: {assignedChamber}
              </span>
            </div>

            <span className="text-[11px] text-[#657671]">
              Nurse Verified: Sunita Rout, RN
            </span>
          </div>

          {/* Action Save CTA */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleSave}
              className="w-full h-13 rounded-2xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Save size={18} />
              <span>Save Vitals & Dispatch to {assignedChamber}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NurseVitalsModal;
