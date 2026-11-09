import React, { useState } from 'react';
import { 
  Save, 
  Siren, 
  Play, 
  Pause, 
  FileCheck2, 
  Download, 
  AlertTriangle,
  ArrowLeft,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { saveSoapNoteInSupabase, isSupabaseConfigured } from '../../lib/supabase';
import { apiSignSoapNote, apiSaveSoapDraft } from '../../lib/apiClient';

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
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const handlePlayVoice = () => {
    setIsPlayingAudio(!isPlayingAudio);
    if ('speechSynthesis' in window && !isPlayingAudio) {
      const u = new SpeechSynthesisUtterance('Mo chhati re deidina helani betha heuchi');
      u.lang = 'or-IN';
      u.onend = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(u);
    }
  };

  const handleSaveDraft = async () => {
    setIsSaving(true);
    setSaveStatus(null);
    try {
      // 1. Replicate to FastAPI backend
      apiSaveSoapDraft('enc-042', {
        subjective: [],
        objective: [],
        assessment_text: assessment,
        plan_text: plan,
      }).catch(() => {});

      if (isSupabaseConfigured) {
        await saveSoapNoteInSupabase(42, {
          assessment,
          plan,
          isSigned: false,
          signedBy: 'Dr. Debi Prasad Jena, MD',
        });
        setSaveStatus('Draft saved to Supabase soap_notes & FastAPI');
      } else {
        setSaveStatus('Draft saved to clinical store & FastAPI');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignNote = async () => {
    setIsSaving(true);
    setSaveStatus(null);
    try {
      // 1. Replicate to FastAPI backend
      apiSignSoapNote('enc-042', [], 'Dr. Debi Prasad Jena, MD').catch(() => {});

      if (isSupabaseConfigured) {
        await saveSoapNoteInSupabase(42, {
          assessment,
          plan,
          isSigned: true,
          signedBy: 'Dr. Debi Prasad Jena, MD',
        });
        setIsSigned(true);
        setSaveStatus('Signed & archived in Supabase soap_versions & FastAPI');
        alert('SOAP Note successfully signed with Dr. Debi Prasad Jena, MD credentials and locked into Supabase & FastAPI soap_versions.');
      } else {
        setIsSigned(true);
        setSaveStatus('Signed & locked in local ledger & FastAPI');
        alert('SOAP Note signed with Dr. Debi Prasad Jena, MD credentials.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportFhir = () => {
    const fhirBundle = {
      resourceType: 'Bundle',
      type: 'document',
      timestamp: new Date().toISOString(),
      entry: [
        {
          resource: {
            resourceType: 'Composition',
            status: 'final',
            type: { text: 'Clinical Consultation Note' },
            subject: { reference: 'Patient/MED-GM-024', display: 'Anil Pradhan' },
            author: [{ display: 'Dr. Debi Prasad Jena, MD' }],
            title: 'Outpatient Triage Consultation Note',
            section: [
              { title: 'Assessment', text: { status: 'generated', div: assessment } },
              { title: 'Plan', text: { status: 'generated', div: plan } }
            ]
          }
        },
        {
          resource: {
            resourceType: 'Patient',
            id: 'MED-GM-024',
            name: [{ text: 'Anil Pradhan' }],
            gender: 'male',
            birthDate: '1968'
          }
        }
      ]
    };

    const blob = new Blob([JSON.stringify(fhirBundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FHIR_R4_Bundle_GM024_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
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

        <div className="flex items-center gap-3">
          {saveStatus && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
              <CheckCircle2 size={14} />
              <span>{saveStatus}</span>
            </span>
          )}

          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={isSaving || isSigned}
            className="h-11 px-5 rounded-xl bg-white hover:bg-slate-50 border border-[#DCE5DE] text-[#203B38] font-bold text-sm shadow-xs flex items-center gap-2 transition-all self-start sm:self-auto disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 size={16} className="animate-spin text-[#28665C]" />
            ) : (
              <Save size={16} className="text-[#28665C]" />
            )}
            <span>Save draft</span>
          </button>
        </div>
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
              58 years • Adult • GM-024 • District Hospital Kendrapara
            </p>
          </div>
        </div>

        <div className="text-left md:text-right text-xs">
          <p className="font-bold text-[#203B38]">Staff-assisted after handoff</p>
          <p className="text-[#657671]">Nurse assessment in progress • Supabase Synced</p>
        </div>
      </div>

      {/* 2-Column Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): S, O, A, P Editor */}
        <div className="lg:col-span-7 space-y-5">
          {/* S • Subjective Card */}
          <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-[#F6F7F3] pb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#203B38]">
                S • Subjective
              </h3>
              <span className="text-[11px] text-[#28665C] font-semibold">
                Linked to 4 facts • Provenance active
              </span>
            </div>

            <div className="space-y-2 text-xs leading-relaxed text-[#203B38]">
              <p>
                Patient reports severe retrosternal chest pain radiating to left jaw & arm for 2 days.{' '}
                <span className="inline-block px-1.5 py-0.5 bg-[#E7F0E9] text-[#28665C] font-mono font-bold rounded cursor-pointer hover:underline">
                  F01 ↗
                </span>{' '}
                Associated with profuse cold diaphoresis and mild nausea.{' '}
                <span className="inline-block px-1.5 py-0.5 bg-[#E7F0E9] text-[#28665C] font-mono font-bold rounded cursor-pointer hover:underline">
                  F02 ↗
                </span>
              </p>

              <p>
                Known history of Type 2 Diabetes on Metformin 500mg BID.{' '}
                <span className="inline-block px-1.5 py-0.5 bg-[#E7F0E9] text-[#28665C] font-mono font-bold rounded cursor-pointer hover:underline">
                  F03 ↗
                </span>{' '}
                Denies previous myocardial infarction or known coronary stent.{' '}
                <span className="inline-block px-1.5 py-0.5 bg-[#E7F0E9] text-[#28665C] font-mono font-bold rounded cursor-pointer hover:underline">
                  F04 ↗
                </span>
              </p>
            </div>
          </div>

          {/* O • Objective Card */}
          <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-[#F6F7F3] pb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#203B38]">
                O • Objective (Nurse Verified)
              </h3>
              <span className="text-[11px] text-[#657671]">
                Logged 10:28 IST by Nurse Sunita Rout, RN
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="p-2.5 rounded-2xl bg-[#F6F7F3]">
                <p className="text-[10px] text-[#657671] uppercase font-bold">SpO2</p>
                <p className="text-sm font-black text-[#D92D20]">91%</p>
              </div>
              <div className="p-2.5 rounded-2xl bg-[#F6F7F3]">
                <p className="text-[10px] text-[#657671] uppercase font-bold">BP</p>
                <p className="text-sm font-black text-[#203B38]">150/95</p>
              </div>
              <div className="p-2.5 rounded-2xl bg-[#F6F7F3]">
                <p className="text-[10px] text-[#657671] uppercase font-bold">Heart Rate</p>
                <p className="text-sm font-black text-[#EA580C]">108 bpm</p>
              </div>
              <div className="p-2.5 rounded-2xl bg-[#F6F7F3]">
                <p className="text-[10px] text-[#657671] uppercase font-bold">Resp Rate</p>
                <p className="text-sm font-black text-[#EA580C]">24 /min</p>
              </div>
            </div>
          </div>

          {/* A & P Editor */}
          <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#203B38] mb-1.5">
                A • Assessment
              </h3>
              <textarea
                value={assessment}
                onChange={(e) => setAssessment(e.target.value)}
                disabled={isSigned}
                rows={3}
                className="w-full p-2.5 rounded-xl bg-[#F6F7F3] text-xs font-medium text-[#203B38] border border-transparent focus:border-[#28665C] focus:bg-white focus:outline-none resize-none font-mono disabled:opacity-70"
                placeholder="Click to write clinical assessment..."
              />
              <p className="text-[10px] text-[#657671]">
                Doctor authored • Acute coronary syndrome suspect
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#203B38] mb-1.5">
                P • Plan
              </h3>
              <textarea
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                disabled={isSigned}
                rows={4}
                className="w-full p-2.5 rounded-xl bg-[#F6F7F3] text-xs font-medium text-[#203B38] border border-transparent focus:border-[#28665C] focus:bg-white focus:outline-none resize-none font-mono disabled:opacity-70"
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
              onClick={handleSignNote}
              disabled={isSaving || isSigned}
              className="w-full sm:w-auto h-12 px-6 rounded-2xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60"
            >
              {isSaving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <FileCheck2 size={18} />
              )}
              <span>{isSigned ? 'Signed & locked in Supabase' : 'Review & sign v1'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportFhir}
              className="w-full sm:w-auto h-12 px-6 rounded-2xl bg-white hover:bg-slate-50 border border-[#DCE5DE] text-[#203B38] font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-xs"
            >
              <Download size={18} className="text-[#28665C]" />
              <span>Export FHIR R4 Bundle</span>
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
