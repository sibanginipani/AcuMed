import React, { useState, useEffect } from 'react';
import { FilePenLine, ArrowUpRight, Siren, CheckCircle2, AlertTriangle, ArrowRight, HeartPulse, Activity } from 'lucide-react';
import { apiGetDoctorCockpit } from '../../lib/apiClient';

interface DoctorCockpitProps {
  activeTokenNumber?: number;
  onOpenSoapEditor: () => void;
  onOrderStatEcg?: () => void;
}

export const DoctorCockpit: React.FC<DoctorCockpitProps> = ({
  activeTokenNumber = 24,
  onOpenSoapEditor,
}) => {
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [cockpitData, setCockpitData] = useState<any>(null);

  useEffect(() => {
    apiGetDoctorCockpit(String(activeTokenNumber)).then((res) => {
      if (res.data) {
        setCockpitData(res.data);
      }
    }).catch(() => {});
  }, [activeTokenNumber]);

  const patientName = cockpitData?.patient?.name || 'Anil Pradhan';
  const patientAge = cockpitData?.patient?.age || 58;
  const patientSex = cockpitData?.patient?.sex || 'Adult';
  const triageTier = (cockpitData?.encounter?.tier || 'RED').toUpperCase();
  const chiefComplaint = cockpitData?.encounter?.chief_complaint || 'Chest pain for 2 days';
  const vitals = cockpitData?.vitals_history?.[0];
  const spo2 = vitals?.spo2 ?? 96;
  const pulse = vitals?.hr ?? 94;
  const bp = vitals?.bp ?? '148 / 92';
  const temp = vitals?.temp ?? 37.2;

  const storedMeds = cockpitData?.clinical_facts
    ?.filter((f: any) => (f.source === 'OCR_DOCUMENT' || f.source_type === 'OCR_DOCUMENT') && f.category === 'MEDICATION')
    ?.map((f: any) => f.value);
  const displayMeds = (storedMeds && storedMeds.length > 0)
    ? storedMeds
    : ['Tab Metformin 500mg BD', 'Tab Telmisartan 40mg OD'];

  const creatinineFact = cockpitData?.clinical_facts
    ?.find((f: any) => (f.source === 'OCR_DOCUMENT' || f.source_type === 'OCR_DOCUMENT') && (f.category === 'LAB_RESULT' || f.display_name?.toLowerCase().includes('creatinine')));

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Page Title & Top Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#203B38] tracking-tight">
            The story, before the consultation.
          </h1>
          <p className="text-sm text-[#657671] mt-1 font-medium">
            One-page encounter view • Sources stay one click away
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSoapEditor}
          className="h-11 px-5 rounded-xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-sm shadow-sm flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <FilePenLine size={16} />
          <span>Open SOAP note</span>
        </button>
      </div>

      {/* Patient Banner Card */}
      <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] flex items-center justify-center text-[#203B38] font-bold text-lg shrink-0">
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
                <span>{triageTier === 'RED' ? 'Red • Immediate' : triageTier === 'ORANGE' ? 'Orange • Very Urgent' : triageTier === 'YELLOW' ? 'Yellow • Urgent' : 'Green • Standard'}</span>
              </span>
            </div>
            <p className="text-xs text-[#657671] font-medium mt-0.5">
              {patientAge} years • {patientSex} • GM-{activeTokenNumber.toString().padStart(3, '0')} • Verified Encounter
            </p>
          </div>
        </div>

        <div className="text-left md:text-right border-t md:border-t-0 pt-2 md:pt-0 border-slate-100">
          <p className="text-xs font-bold text-[#203B38]">
            Staff-assisted after handoff
          </p>
          <p className="text-xs text-[#657671]">
            Nurse assessment in progress
          </p>
        </div>
      </div>

      {/* Needs Review Contradiction Banner */}
      <div className="p-4 rounded-2xl bg-[#FFF8F3] border border-[#FDBA74] flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-1.5 rounded-lg bg-orange-100 text-[#C05621] shrink-0 mt-0.5">
            <AlertTriangle size={18} />
          </div>
          <div>
            <p className="text-sm font-bold text-[#80500C]">
              Needs review • “No diabetes reported” conflicts with stored Metformin prescription
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-[#80500C]/80 font-medium">
              <span className="underline cursor-pointer hover:text-[#80500C]">F06 • patient touch answer ↗</span>
              <span>•</span>
              <span className="underline cursor-pointer hover:text-[#80500C]">F07 • prescription, 12 Apr 2026 ↗</span>
              <span>•</span>
              <span>No diagnosis inferred. Record unchanged.</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowReviewModal(!showReviewModal)}
          className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-orange-50 border border-[#FDBA74] text-xs font-bold text-[#80500C] shrink-0 transition-colors self-start md:self-auto"
        >
          Review both ↗
        </button>
      </div>

      {/* 3 Clinical Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Presenting Concern */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <p className="text-[11px] font-bold text-[#657671] uppercase tracking-wider mb-1.5">
              Presenting concern
            </p>
            <h3 className="text-lg font-bold text-[#203B38] leading-snug">
              {chiefComplaint}
            </h3>
            <p className="text-xs text-[#657671] mt-1 leading-relaxed">
              Radiates to left arm • sweating noted on exertion • onset while resting at home.
            </p>
          </div>

          <div className="pt-3 border-t border-[#F6F7F3] flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#28665C] bg-[#E7F0E9] px-2.5 py-1 rounded-full">
              F01 • voice quote ↗
            </span>
            <span className="text-[11px] text-[#657671]">10:22 IST</span>
          </div>
        </div>

        {/* Card 2: Latest Vitals */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] font-bold text-[#657671] uppercase tracking-wider">
                Latest vitals
              </p>
              <span className="text-[11px] text-[#657671] font-mono">10:30 IST</span>
            </div>

            <div className="grid grid-cols-2 gap-3 py-1">
              <div>
                <p className="text-[10px] uppercase font-bold text-[#657671]">SpO₂</p>
                <p className="text-xl font-mono font-bold text-[#203B38]">{spo2} %</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-[#657671]">Pulse</p>
                <p className="text-xl font-mono font-bold text-[#203B38]">{pulse} bpm</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-[#657671]">BP</p>
                <p className="text-xl font-mono font-bold text-[#203B38]">{bp}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-[#657671]">Temp</p>
                <p className="text-xl font-mono font-bold text-[#203B38]">{temp} °C</p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#F6F7F3] flex items-center justify-between text-[11px] text-[#657671]">
            <span>Checked by Nurse Sunita</span>
            <span className="text-[#28665C] font-semibold">Triage station</span>
          </div>
        </div>

        {/* Card 3: Labs & Stored Meds */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <p className="text-[11px] font-bold text-[#657671] uppercase tracking-wider mb-1.5">
              Creatinine • mg/dL
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-mono font-black text-amber-700">1.5</span>
              <span className="text-xs font-semibold text-amber-700">Elevated baseline</span>
            </div>
            <p className="text-xs text-[#657671] mt-1 font-mono">
              Synthetic adult lab series • D02 ↗
            </p>

            <div className="mt-3 pt-2 border-t border-[#F6F7F3] space-y-1">
              <p className="text-[10px] uppercase font-bold text-[#657671]">Stored Prescriptions (OCR)</p>
              {displayMeds.slice(0, 3).map((medStr: string, idx: number) => (
                <p key={idx} className="text-xs text-[#203B38] font-mono truncate">{medStr}</p>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#F6F7F3]">
            <span className="text-[11px] font-semibold text-[#28665C] hover:underline cursor-pointer">
              Prescription crop • F07 ↗
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Quick Links */}
      <div className="p-4 bg-white rounded-2xl border border-[#DCE5DE] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-4">
          <span className="font-bold text-[#203B38]">Open original records →</span>
          <span className="text-[#657671]">Allergies: not yet confirmed (F05 • intake not answered ↗)</span>
        </div>
        <div className="flex items-center gap-3 text-[#28665C] font-semibold">
          <span className="hover:underline cursor-pointer">Lab report • D02 ↗</span>
          <span>•</span>
          <span className="hover:underline cursor-pointer">Audio waveform F01 ↗</span>
        </div>
      </div>
    </div>
  );
};

export default DoctorCockpit;
