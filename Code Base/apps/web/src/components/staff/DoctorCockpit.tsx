import React, { useState, useEffect } from 'react';
import { 
  FilePenLine, 
  ArrowUpRight, 
  Siren, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  HeartPulse, 
  Activity, 
  Volume2, 
  Users, 
  Stethoscope, 
  Building2, 
  Check, 
  Clock, 
  AlertOctagon, 
  ShieldCheck, 
  Zap, 
  ArrowLeftRight 
} from 'lucide-react';
import { apiGetDoctorCockpit } from '../../lib/apiClient';
import { clinicalStore, ClinicalEvent } from '../../services/clinicalStore';
import { QueueItem } from '../../types';

interface DoctorCockpitProps {
  activeTokenNumber?: number;
  onOpenSoapEditor: () => void;
  onOrderStatEcg?: () => void;
  onSelectToken?: (tokenNumber: number) => void;
}

export const DoctorCockpit: React.FC<DoctorCockpitProps> = ({
  activeTokenNumber: propToken = 24,
  onOpenSoapEditor,
  onOrderStatEcg,
  onSelectToken,
}) => {
  const [activeToken, setActiveToken] = useState<number>(propToken);
  const [selectedChamber, setSelectedChamber] = useState<string>('Chamber 3 (Dr. Jena)');
  const [queue, setQueue] = useState<QueueItem[]>(clinicalStore.getQueue());
  const [cockpitData, setCockpitData] = useState<any>(null);
  const [ecgOrdered, setEcgOrdered] = useState(false);
  const [consultationSuccessToast, setConsultationSuccessToast] = useState<string | null>(null);

  // Sync prop token with internal state
  useEffect(() => {
    setActiveToken(propToken);
  }, [propToken]);

  // Subscribe to clinicalStore updates
  useEffect(() => {
    const unsub = clinicalStore.subscribe((event: ClinicalEvent) => {
      setQueue([...clinicalStore.getQueue()]);
    });
    return () => unsub();
  }, []);

  // Fetch cockpit facts from FastAPI when active token changes
  useEffect(() => {
    apiGetDoctorCockpit(String(activeToken)).then((res) => {
      if (res.data) {
        setCockpitData(res.data);
      }
    }).catch(() => {});
  }, [activeToken]);

  // Find active patient in queue
  const currentQueuePatient = queue.find((p) => p.tokenNumber === activeToken);

  // Filter queue for this doctor's chamber
  const chamberQueue = queue.filter((p) => {
    if (selectedChamber === 'ALL') return true;
    if (selectedChamber === 'Chamber 1 (Emergency)') return p.assignedChamber?.includes('Chamber 1') || p.tier === 'RED';
    if (selectedChamber === 'Chamber 2 (Dr. Mishra)') return p.assignedChamber?.includes('Chamber 2');
    if (selectedChamber === 'Chamber 3 (Dr. Jena)') return p.assignedChamber?.includes('Chamber 3');
    return true;
  });

  const waitingInChamber = chamberQueue.filter(p => p.status !== 'COMPLETED');
  const nextWaitingPatient = waitingInChamber.find(p => p.tokenNumber !== activeToken);

  // Patient metadata with fallback to current queue item or default
  const patientName = currentQueuePatient?.name || cockpitData?.patient?.name || 'Anil Pradhan';
  const patientAge = currentQueuePatient?.age || cockpitData?.patient?.age || 58;
  const patientSex = currentQueuePatient?.sex || cockpitData?.patient?.sex || 'MALE';
  const triageTier = (currentQueuePatient?.tier || cockpitData?.encounter?.tier || 'RED').toUpperCase();
  const chiefComplaint = currentQueuePatient?.chiefComplaint || cockpitData?.encounter?.chief_complaint || 'Severe retrosternal chest pain for 2 days (chhati batti)';

  // Vitals
  const vitals = currentQueuePatient?.vitals || cockpitData?.vitals_history?.[0];
  const spo2 = vitals?.spo2 ?? 91;
  const pulse = vitals?.heartRate ?? vitals?.hr ?? 104;
  const bp = vitals?.systolicBp ? `${vitals.systolicBp} / ${vitals.diastolicBp}` : (vitals?.bp || '154 / 96');
  const temp = vitals?.temperatureCelsius ?? vitals?.temp ?? 37.2;

  // Stored Medicines from OCR
  const storedMeds = cockpitData?.clinical_facts
    ?.filter((f: any) => (f.source === 'OCR_DOCUMENT' || f.source_type === 'OCR_DOCUMENT') && f.category === 'MEDICATION')
    ?.map((f: any) => f.value);
  const displayMeds = (storedMeds && storedMeds.length > 0)
    ? storedMeds
    : ['Tab Metformin 500mg BD', 'Tab Telmisartan 40mg OD', 'Tab Atorvastatin 20mg HS'];

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  // Actions
  const getDoctorNameForChamber = (chamber: string): string => {
    if (chamber.includes('Chamber 1')) return 'Duty Emergency Physician, MD';
    if (chamber.includes('Chamber 2')) return 'Dr. A. K. Mishra, MD';
    return 'Dr. Debi Prasad Jena, MD';
  };

  const handleCallCurrentPatient = () => {
    const doc = getDoctorNameForChamber(selectedChamber);
    clinicalStore.callPatient(activeToken, selectedChamber, doc);
    setConsultationSuccessToast(`Summoned Token #${activeToken} to ${selectedChamber}!`);
    setTimeout(() => setConsultationSuccessToast(null), 4000);
  };

  const handleCallNextPatient = () => {
    if (nextWaitingPatient) {
      const nextToken = nextWaitingPatient.tokenNumber;
      setActiveToken(nextToken);
      if (onSelectToken) onSelectToken(nextToken);
      const doc = getDoctorNameForChamber(selectedChamber);
      clinicalStore.callPatient(nextToken, selectedChamber, doc);
      setConsultationSuccessToast(`Called next patient: Token #${nextToken} (${nextWaitingPatient.name}) into ${selectedChamber}`);
      setTimeout(() => setConsultationSuccessToast(null), 4000);
    } else {
      alert('No more waiting patients in this chamber queue!');
    }
  };

  const handleCompleteConsultation = () => {
    clinicalStore.completeConsultation(activeToken);
    setConsultationSuccessToast(`Consultation for Token #${activeToken} marked Completed.`);
    setTimeout(() => setConsultationSuccessToast(null), 4000);

    // Auto-advance to next waiting patient
    if (nextWaitingPatient) {
      const nextToken = nextWaitingPatient.tokenNumber;
      setActiveToken(nextToken);
      if (onSelectToken) onSelectToken(nextToken);
    }
  };

  const handleTransferToEmergency = () => {
    clinicalStore.assignChamber(activeToken, 'Chamber 1 (Emergency)', 'Duty Emergency Physician, MD');
    clinicalStore.publishAlert({
      tier: 'RED',
      tokenNumber: activeToken,
      message: `Doctor transferred Token #${activeToken} to Chamber 1 (Emergency Resuscitation)`,
      timestamp: new Date().toLocaleTimeString(),
    });
    setConsultationSuccessToast(`Token #${activeToken} transferred immediately to Chamber 1 Emergency!`);
    setTimeout(() => setConsultationSuccessToast(null), 4000);
  };

  const handleSelectPatientFromList = (tokenNum: number) => {
    setActiveToken(tokenNum);
    if (onSelectToken) onSelectToken(tokenNum);
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Toast Notification */}
      {consultationSuccessToast && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 rounded-2xl bg-[#203B38] text-white shadow-2xl flex items-center gap-3 border border-emerald-500/30 animate-in slide-in-from-top duration-200">
          <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
          <span className="text-xs font-bold">{consultationSuccessToast}</span>
        </div>
      )}

      {/* Top Header & Chamber Selector Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-[#DCE5DE] shadow-xs">
        <div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-[#E7F0E9] border border-[#C5DDCB] text-[#28665C] font-black text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Building2 size={13} />
              <span>{selectedChamber}</span>
            </span>
            <span className="text-xs text-[#657671] font-semibold">
              Attending: Dr. Debi Prasad Jena, MD
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#203B38] tracking-tight mt-1">
            Doctor Clinical Cockpit & Consultation Desk
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Chamber Switcher Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#657671]">Chamber:</span>
            <select
              value={selectedChamber}
              onChange={(e) => setSelectedChamber(e.target.value)}
              className="h-10 px-3 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] text-xs font-bold text-[#203B38] focus:outline-none focus:border-[#28665C] cursor-pointer"
            >
              <option value="Chamber 3 (Dr. Jena)">Chamber 3 • Dr. Jena (General Medicine)</option>
              <option value="Chamber 2 (Dr. Mishra)">Chamber 2 • Dr. Mishra (Chronic Care)</option>
              <option value="Chamber 1 (Emergency)">Chamber 1 • Emergency Resuscitation</option>
              <option value="ALL">All Chambers (Overview)</option>
            </select>
          </div>

          {/* Call Next Patient Button */}
          <button
            type="button"
            onClick={handleCallNextPatient}
            className="h-10 px-4 rounded-xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-xs shadow-sm flex items-center gap-2 transition-all cursor-pointer"
          >
            <Volume2 size={15} />
            <span>Call Next Patient 🔔</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Layout: Left Queue Sidebar (30%) + Right Patient Chart (70%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (4 cols): Chamber Patient Queue */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-[#DCE5DE] pb-3">
              <div>
                <h2 className="text-sm font-black text-[#203B38] flex items-center gap-2">
                  <Users size={16} className="text-[#28665C]" />
                  <span>Chamber Waiting Queue</span>
                </h2>
                <p className="text-[11px] text-[#657671] mt-0.5">
                  {waitingInChamber.length} patients queued for this desk
                </p>
              </div>

              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#E7F0E9] text-[#28665C]">
                MTS Priority
              </span>
            </div>

            {/* Patient Cards List */}
            <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
              {chamberQueue.map((item) => {
                const isSelected = activeToken === item.tokenNumber;
                const isRed = item.tier.toUpperCase() === 'RED';
                const isOrange = item.tier.toUpperCase() === 'ORANGE';
                const isCompleted = item.status === 'COMPLETED';

                return (
                  <div
                    key={item.tokenNumber}
                    onClick={() => handleSelectPatientFromList(item.tokenNumber)}
                    className={`p-3.5 rounded-2xl cursor-pointer transition-all border ${
                      isSelected
                        ? 'bg-[#E7F0E9] border-[#28665C] ring-2 ring-[#28665C] shadow-xs'
                        : isCompleted
                        ? 'bg-slate-50 border-[#DCE5DE] opacity-60'
                        : 'bg-white border-[#DCE5DE] hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-xs text-[#203B38]">
                          #{item.tokenNumber}
                        </span>
                        <span className="font-bold text-xs text-[#203B38] truncate max-w-[120px]">
                          {item.name}
                        </span>
                      </div>

                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isRed
                          ? 'bg-[#FFF1EF] text-[#D92D20]'
                          : isOrange
                          ? 'bg-[#FFF3E8] text-[#EA580C]'
                          : item.tier === 'YELLOW'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[#E7F0E9] text-[#28665C]'
                      }`}>
                        {item.tier}
                      </span>
                    </div>

                    <p className="text-[11px] text-[#657671] mt-1 line-clamp-1">
                      {item.chiefComplaint}
                    </p>

                    <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-[#DCE5DE]/60 text-[10px]">
                      <span className="text-[#657671]">
                        Wait: <strong className="text-[#203B38] font-mono">{item.waitMinutes}m</strong>
                      </span>

                      <span className={`font-bold ${
                        item.status === 'IN_CONSULTATION'
                          ? 'text-emerald-700'
                          : isCompleted
                          ? 'text-slate-400'
                          : 'text-[#28665C]'
                      }`}>
                        {item.status === 'IN_CONSULTATION' ? '● In Chamber' : isCompleted ? '✓ Completed' : 'Waiting'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column (8 cols): Active Patient Chart */}
        <div className="lg:col-span-8 space-y-5">
          {/* Active Patient Hero Banner */}
          <div className="p-6 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#E7F0E9] border border-[#DCE5DE] flex items-center justify-center text-[#203B38] font-black text-xl shrink-0">
                {getInitials(patientName)}
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-black text-[#203B38]">
                    {patientName}
                  </h2>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-white text-xs font-bold shadow-xs ${
                    triageTier === 'RED'
                      ? 'bg-[#D92D20]'
                      : triageTier === 'ORANGE'
                      ? 'bg-[#EA580C]'
                      : triageTier === 'YELLOW'
                      ? 'bg-amber-600'
                      : 'bg-[#28665C]'
                  }`}>
                    <Siren size={13} className={triageTier === 'RED' ? 'animate-pulse' : ''} />
                    <span>{triageTier} • {triageTier === 'RED' ? 'Immediate Care' : triageTier === 'ORANGE' ? 'Very Urgent' : triageTier === 'YELLOW' ? 'Urgent' : 'Standard'}</span>
                  </span>
                </div>
                <p className="text-xs text-[#657671] font-medium mt-1">
                  {patientAge}y • {patientSex} • Token #{activeToken} (GM-{activeToken.toString().padStart(3, '0')}) • Room: {selectedChamber}
                </p>
              </div>
            </div>

            {/* Cashless Insurance Pass Pill */}
            <div className="flex flex-col items-start md:items-end gap-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7F0E9] border border-[#C5DDCB] text-[#28665C] text-xs font-bold">
                <ShieldCheck size={14} />
                <span>BSKY Cashless Verified</span>
              </span>
              <span className="text-[10px] text-[#657671] font-mono">
                Package Balance: ₹5,00,000 Free diagnostics
              </span>
            </div>
          </div>

          {/* 3-Column Clinical Context Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Card 1: Presenting Concern & Vernacular Voice */}
            <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-3">
              <div>
                <span className="text-[10px] font-bold text-[#657671] uppercase tracking-wider block mb-1">
                  Presenting Complaint & Voice
                </span>
                <h3 className="text-sm font-bold text-[#203B38] leading-snug">
                  {chiefComplaint}
                </h3>
                <div className="mt-2.5 p-2.5 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] text-[11px] text-[#28665C] font-serif italic">
                  &ldquo;ମୋ ଛାତିରେ ଦୁଇ ଦିନ ହେଲା ପ୍ରବଳ ଜଳାପୋଡ଼ା ବା ଭାରୀ ଲାଗୁଛି (chhati batti).&rdquo;
                </div>
                <p className="text-[10px] text-[#657671] mt-1.5">
                  Pain Score: <strong>8/10</strong> • Duration: 2 days
                </p>
              </div>

              <div className="pt-2 border-t border-[#DCE5DE] flex items-center justify-between text-[10px]">
                <span className="text-[#28665C] font-bold flex items-center gap-1">
                  <span>F01 • Voice Provenance</span>
                  <ArrowUpRight size={11} />
                </span>
                <span className="text-[#657671] font-mono">10:22 IST</span>
              </div>
            </div>

            {/* Card 2: Nurse Vitals Grid */}
            <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-[#657671] uppercase tracking-wider">
                    Nurse Vitals
                  </span>
                  <span className="text-[10px] text-[#657671] font-mono">Verified 10:30</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 py-1">
                  <div className={`p-2 rounded-xl border ${spo2 < 93 ? 'bg-red-50 border-red-200 text-red-900' : 'bg-[#F6F7F3] border-[#DCE5DE]'}`}>
                    <p className="text-[9px] uppercase font-bold text-[#657671]">SpO₂</p>
                    <p className="text-lg font-mono font-black">{spo2} %</p>
                  </div>

                  <div className="p-2 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE]">
                    <p className="text-[9px] uppercase font-bold text-[#657671]">Pulse</p>
                    <p className="text-lg font-mono font-black text-[#203B38]">{pulse} bpm</p>
                  </div>

                  <div className={`p-2 rounded-xl border ${parseInt(bp) >= 150 ? 'bg-orange-50 border-orange-200 text-orange-900' : 'bg-[#F6F7F3] border-[#DCE5DE]'}`}>
                    <p className="text-[9px] uppercase font-bold text-[#657671]">Blood Pressure</p>
                    <p className="text-base font-mono font-black">{bp}</p>
                  </div>

                  <div className="p-2 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE]">
                    <p className="text-[9px] uppercase font-bold text-[#657671]">Temp</p>
                    <p className="text-lg font-mono font-black text-[#203B38]">{temp} °C</p>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-[#DCE5DE] text-[10px] text-[#657671] flex items-center justify-between">
                <span>By Nurse Sunita Rout, RN</span>
                <span className="text-[#28665C] font-semibold">Triage Counter 1</span>
              </div>
            </div>

            {/* Card 3: Stored Prescriptions (OCR) & Lab Alerts */}
            <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-3">
              <div>
                <span className="text-[10px] font-bold text-[#657671] uppercase tracking-wider block mb-1">
                  Stored Medicines (OCR)
                </span>

                <div className="space-y-1.5 pt-1">
                  {displayMeds.slice(0, 3).map((medStr: string, idx: number) => (
                    <div key={idx} className="p-1.5 rounded-lg bg-[#F6F7F3] text-[11px] font-mono font-semibold text-[#203B38] truncate">
                      💊 {medStr}
                    </div>
                  ))}
                </div>

                <div className="mt-3 p-2 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2 text-[10px] text-amber-900 font-bold">
                  <AlertTriangle size={13} className="text-amber-700 shrink-0" />
                  <span>Creatinine: 1.5 mg/dL (Elevated Baseline)</span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#DCE5DE] flex items-center justify-between text-[10px]">
                <span className="text-[#28665C] font-semibold hover:underline cursor-pointer">
                  Prescription Crop • F07 ↗
                </span>
                <span className="text-[#657671]">Gemini Flash OCR</span>
              </div>
            </div>
          </div>

          {/* Clinical Action Control Bar */}
          <div className="p-5 bg-white rounded-3xl border border-[#DCE5DE] shadow-xs space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#203B38]">
              Consultation Quick Controls
            </h3>

            <div className="flex flex-wrap items-center gap-3">
              {/* Call in Patient Button */}
              <button
                type="button"
                onClick={handleCallCurrentPatient}
                className="h-11 px-4 rounded-xl bg-[#F6F7F3] hover:bg-[#E7F0E9] border border-[#DCE5DE] text-[#203B38] font-bold text-xs flex items-center gap-2 transition-all cursor-pointer"
              >
                <Volume2 size={16} className="text-[#28665C]" />
                <span>Call In / Re-announce 🔔</span>
              </button>

              {/* Order Stat ECG Button */}
              <button
                type="button"
                onClick={() => {
                  setEcgOrdered(true);
                  if (onOrderStatEcg) onOrderStatEcg();
                  setConsultationSuccessToast('Stat 12-lead ECG dispatched to Nurse station.');
                  setTimeout(() => setConsultationSuccessToast(null), 3000);
                }}
                className={`h-11 px-4 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  ecgOrdered
                    ? 'bg-amber-100 border-amber-300 text-amber-900'
                    : 'bg-[#F6F7F3] hover:bg-amber-50 border-[#DCE5DE] text-[#203B38]'
                }`}
              >
                <Zap size={16} className={ecgOrdered ? 'text-amber-700' : 'text-amber-600'} />
                <span>{ecgOrdered ? '✓ Stat ECG Dispatched' : 'Order Stat ECG ⚡'}</span>
              </button>

              {/* Transfer / Reassign Chamber Dropdown */}
              <div className="flex items-center gap-1.5 bg-[#F6F7F3] border border-[#DCE5DE] rounded-xl px-3 h-11">
                <ArrowLeftRight size={14} className="text-[#28665C]" />
                <span className="text-[11px] font-bold text-[#657671]">Chamber:</span>
                <select
                  value={currentQueuePatient?.assignedChamber || selectedChamber || 'Chamber 3 (Dr. Jena)'}
                  onChange={(e) => {
                    const newChamber = e.target.value;
                    let docName = 'Dr. Debi Prasad Jena, MD';
                    if (newChamber.includes('Chamber 1')) docName = 'Duty Emergency Physician, MD';
                    else if (newChamber.includes('Chamber 2')) docName = 'Dr. A. K. Mishra, MD';
                    clinicalStore.assignChamber(activeToken, newChamber, docName);
                    setConsultationSuccessToast(`Transferred Token #${activeToken} to ${newChamber} (${docName})`);
                    setTimeout(() => setConsultationSuccessToast(null), 4000);
                  }}
                  className="bg-transparent text-xs font-bold text-[#203B38] focus:outline-none cursor-pointer"
                >
                  <option value="Chamber 1 (Emergency)">Chamber 1 • Emergency</option>
                  <option value="Chamber 2 (Dr. Mishra)">Chamber 2 • Dr. Mishra (Chronic)</option>
                  <option value="Chamber 3 (Dr. Jena)">Chamber 3 • Dr. Jena (General)</option>
                </select>
              </div>

              {/* Transfer to Emergency Quick Button */}
              <button
                type="button"
                onClick={handleTransferToEmergency}
                className="h-11 px-4 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-800 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer"
              >
                <ArrowLeftRight size={16} className="text-red-600" />
                <span>Emergency Desk</span>
              </button>

              {/* Open SOAP Note Studio */}
              <button
                type="button"
                onClick={onOpenSoapEditor}
                className="h-11 px-5 rounded-xl bg-[#28665C] hover:bg-[#20524a] text-white font-bold text-xs shadow-sm flex items-center gap-2 ml-auto transition-all cursor-pointer"
              >
                <FilePenLine size={16} />
                <span>Launch SOAP Studio 📝</span>
              </button>

              {/* Complete & Call Next */}
              <button
                type="button"
                onClick={handleCompleteConsultation}
                className="h-11 px-5 rounded-xl bg-[#203B38] hover:bg-black text-white font-bold text-xs shadow-sm flex items-center gap-2 transition-all cursor-pointer"
              >
                <Check size={16} className="text-emerald-400" />
                <span>Complete & Call Next →</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorCockpit;
