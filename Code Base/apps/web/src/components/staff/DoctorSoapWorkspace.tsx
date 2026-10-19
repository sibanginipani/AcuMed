import React, { useState } from 'react';
import { 
  Save, 
  Siren, 
  ArrowUpRight, 
  Volume2, 
  Play, 
  Pause, 
  X, 
  FileCheck2, 
  Download, 
  AlertTriangle,
  ArrowLeft
} from 'lucide-react';

interface DoctorSoapWorkspaceProps {
  onBackToCockpit: () => void;
}

export const DoctorSoapWorkspace: React.FC<DoctorSoapWorkspaceProps> = ({
  onBackToCockpit,
}) => {
  const [assessment, setAssessment] = useState(
    '58M presenting with acute retrosternal chest pain radiating to left arm with diaphoresis. Metformin history requires diabetes re-evaluation.'
  );
  const [plan, setPlan] = useState(
    '1. STAT 12-lead ECG.\n2. Serial Troponin-I at 0h and 2h.\n3. Aspirin 300mg + Clopidogrel 300mg stat load.\n4. Check HbA1c & hold Metformin if contrast imaging needed.'
  );
  const [isSigned, setIsSigned] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const handlePlayVoice = () => {
    setIsPlayingAudio(!isPlayingAudio);
    if ('speechSynthesis' in window && !isPlayingAudio) {
      const u = new SpeechSynthesisUtterance('Mo chhati re deidina helani betha heuchi');
      u.lang = 'or-IN';
      u.onend = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Page Title & Save Draft Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackToCockpit}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#657671] hover:text-[#28665C] mb-1.5 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to cockpit</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-black text-[#203B38] tracking-tight">
            A note you can trace.
          </h1>
          <p className="text-sm text-[#657671] mt-1 font-medium">
            Draft v1 • S / O prepared for review • Assessment and plan are clinician-authored
          </p>
        </div>

        <button
          type="button"
          onClick={() => alert('Draft saved successfully to clinical ledger.')}
          className="h-11 px-5 rounded-xl bg-white hover:bg-slate-50 border border-[#DCE5DE] text-[#203B38] font-bold text-sm shadow-xs flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <Save size={16} className="text-[#28665C]" />
          <span>Save draft</span>
        </button>
      </div>

      {/* Patient Header Card */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] flex items-center justify-center text-[#203B38] font-bold text-base shrink-0">
            AP
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-black text-[#203B38]">
                Anil Pradhan
              </h2>
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#D92D20] text-white text-xs font-bold shadow-xs">
                <Siren size={12} className="animate-pulse" />
                <span>Red • Immediate</span>
              </span>
            </div>
            <p className="text-xs text-[#657671] font-medium mt-0.5">
              58 years • Adult • GM-024 • Synthetic patient
            </p>
          </div>
        </div>

        <div className="text-left md:text-right text-xs">
          <p className="font-bold text-[#203B38]">Staff-assisted after handoff</p>
          <p className="text-[#657671]">Nurse assessment in progress</p>
        </div>
      </div>

      {/* Main Two-Column Grid: SOAP on Left, Provenance on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): SOAP Note */}
        <div className="lg:col-span-7 space-y-5">
          {/* S • Patient Story */}
          <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#203B38]">
                S • Patient story
              </h3>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#E7F0E9] text-[#28665C]">
                Draft • review every line
              </span>
            </div>

            <div className="space-y-2">
              <div className="p-3 bg-[#F6F7F3] rounded-xl flex items-center justify-between gap-3 text-xs">
                <span className="text-[#203B38] font-medium">Reports chest pain for 2 days.</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#28665C] bg-[#E7F0E9] px-2 py-0.5 rounded-full cursor-pointer hover:bg-[#d8e8dc]">
                  F01 • voice ↗
                </span>
              </div>

              <div className="p-3 bg-[#F6F7F3] rounded-xl flex items-center justify-between gap-3 text-xs">
                <span className="text-[#203B38] font-medium">Reports left arm radiation and sweating.</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#28665C] bg-[#E7F0E9] px-2 py-0.5 rounded-full cursor-pointer hover:bg-[#d8e8dc]">
                  F02 • touch ↗
                </span>
              </div>
            </div>
          </div>

          {/* O • Clinical Observations */}
          <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#203B38]">
                O • Clinical observations
              </h3>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#E7F0E9] text-[#28665C]">
                Vitals & labs
              </span>
            </div>

            <div className="space-y-2">
              <div className="p-3 bg-[#F6F7F3] rounded-xl flex items-center justify-between gap-3 text-xs">
                <span className="text-[#203B38] font-medium">SpO₂ 96% on room air; HR 94 bpm regular; BP 148/92 mmHg.</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#28665C] bg-[#E7F0E9] px-2 py-0.5 rounded-full cursor-pointer hover:bg-[#d8e8dc]">
                  V01 • nurse ↗
                </span>
              </div>

              <div className="p-3 bg-[#F6F7F3] rounded-xl flex items-center justify-between gap-3 text-xs">
                <span className="text-[#203B38] font-medium">Creatinine 1.5 mg/dL on 12 Oct 2026.</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#28665C] bg-[#E7F0E9] px-2 py-0.5 rounded-full cursor-pointer hover:bg-[#d8e8dc]">
                  D02 • lab ↗
                </span>
              </div>

              <div className="p-3 bg-[#F6F7F3] rounded-xl flex items-center justify-between gap-3 text-xs">
                <span className="text-[#203B38] font-medium">Stored Rx: Metformin 500 mg BD; current use unconfirmed.</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#28665C] bg-[#E7F0E9] px-2 py-0.5 rounded-full cursor-pointer hover:bg-[#d8e8dc]">
                  F07 • Rx ↗
                </span>
              </div>
            </div>
          </div>

          {/* A & P Editor */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* A • Assessment */}
            <div className="p-4 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-2">
              <h3 className="text-sm font-bold text-[#203B38]">
                A • Assessment
              </h3>
              <textarea
                value={assessment}
                onChange={(e) => setAssessment(e.target.value)}
                rows={4}
                className="w-full p-2.5 rounded-xl bg-[#F6F7F3] text-xs font-medium text-[#203B38] border border-transparent focus:border-[#28665C] focus:bg-white focus:outline-none resize-none"
                placeholder="Click to write your assessment..."
              />
              <p className="text-[10px] text-[#657671]">
                Doctor only • No AI suggestions
              </p>
            </div>

            {/* P • Plan */}
            <div className="p-4 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-2">
              <h3 className="text-sm font-bold text-[#203B38]">
                P • Plan
              </h3>
              <textarea
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                rows={4}
                className="w-full p-2.5 rounded-xl bg-[#F6F7F3] text-xs font-medium text-[#203B38] border border-transparent focus:border-[#28665C] focus:bg-white focus:outline-none resize-none font-mono"
                placeholder="Click to write your plan..."
              />
              <p className="text-[10px] text-[#657671]">
                Doctor only • No AI suggestions
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setIsSigned(true);
                alert('SOAP Note successfully signed with Dr. Debi Prasad Jena, MD credentials.');
              }}
              className="w-full sm:w-auto h-12 px-6 rounded-2xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all"
            >
              <FileCheck2 size={18} />
              <span>{isSigned ? 'Signed & locked v1' : 'Review & sign v1'}</span>
            </button>

            <button
              type="button"
              onClick={() => alert('Exporting HL7 FHIR R4 Encounter & Composition bundle...')}
              className="w-full sm:w-auto h-12 px-6 rounded-2xl bg-white hover:bg-slate-50 border border-[#DCE5DE] text-[#203B38] font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-xs"
            >
              <Download size={18} className="text-[#28665C]" />
              <span>Export FHIR R4</span>
            </button>
          </div>
        </div>

        {/* Right Column (5 cols): Provenance Drawer & Drug Screen */}
        <div className="lg:col-span-5 space-y-5">
          {/* Provenance Card */}
          <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#F6F7F3] pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#203B38]">↖ F01 • Original source</span>
              </div>
              <span className="text-[10px] text-[#657671]">Verified audio</span>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] uppercase font-bold text-[#657671] tracking-wider">
                PATIENT VOICE • 14 OCT, 10:22 IST
              </p>
              <p className="text-[11px] font-semibold text-[#28665C]">
                Original Odia • transliterated source
              </p>
              <blockquote className="p-3 bg-[#F6F7F3] rounded-xl text-xs font-semibold text-[#203B38] border-l-3 border-[#28665C] italic">
                “Mo chhati re deidina helani betha heuchi”
              </blockquote>
              <p className="text-xs text-[#657671]">
                Translation: “There has been severe pain in my chest for the last two days.”
              </p>
            </div>

            {/* Audio Waveform Player */}
            <div className="p-3 bg-[#E7F0E9] rounded-2xl flex items-center gap-3">
              <button
                type="button"
                onClick={handlePlayVoice}
                className="w-9 h-9 rounded-full bg-[#28665C] text-white flex items-center justify-center shrink-0 hover:bg-[#20524a] transition-colors"
              >
                {isPlayingAudio ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
              </button>

              <div className="flex-1 flex items-center gap-1 h-6">
                {[6, 12, 18, 24, 16, 20, 10, 14, 22, 18, 8, 14, 18, 12, 6].map((h, i) => (
                  <span
                    key={i}
                    className={`w-1 rounded-full transition-all ${
                      isPlayingAudio ? 'bg-[#28665C] animate-pulse' : 'bg-[#28665C]/40'
                    }`}
                    style={{ height: `${h}px` }}
                  />
                ))}
              </div>

              <span className="font-mono text-[11px] font-bold text-[#28665C]">
                0:04 / 0:18
              </span>
            </div>
          </div>

          {/* High-Risk Drug Screening Card */}
          <div className="p-5 rounded-3xl bg-[#FFF8F3] border border-[#FDBA74] space-y-2.5">
            <div className="flex items-center gap-2 text-[#C05621]">
              <AlertTriangle size={18} />
              <h4 className="text-xs font-bold uppercase tracking-wider">
                High-Risk Drug Screening (Pilot Table)
              </h4>
            </div>

            <p className="text-xs text-[#80500C] leading-relaxed">
              A missing warning does not mean the combination is safe. No medication orders entered. Allergy status unconfirmed • F05 ↗. Medication reconciliation needs review • F06 / F07 ↗.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorSoapWorkspace;
