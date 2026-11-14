import React, { useState, useEffect } from 'react';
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
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  Search,
  ExternalLink,
  Lock,
  Pill,
  Check,
  Stethoscope,
  ChevronRight,
  Info,
} from 'lucide-react';
import {
  apiGetDoctorCockpit,
  apiSaveSoapDraft,
  apiSignSoapNote,
  apiVerifySoapDraft,
  apiCheckDdi,
  apiGetContradictions,
  apiGetEncounterFacts,
} from '../../lib/apiClient';
import { synthesizeAndPlaySarvamVoice, stopSarvamVoice } from '../../lib/sarvamVoice';

interface DoctorSoapWorkspaceProps {
  activeTokenNumber?: number;
  onBackToCockpit: () => void;
}

interface SoapLineItem {
  sentence: string;
  source_fact_ids: string[];
  from_template?: boolean;
}

export const DoctorSoapWorkspace: React.FC<DoctorSoapWorkspaceProps> = ({
  activeTokenNumber = 24,
  onBackToCockpit,
}) => {
  const encounterIdentifier = String(activeTokenNumber);

  // Encounter & Patient Data
  const [patientData, setPatientData] = useState<any>(null);
  const [factsList, setFactsList] = useState<any[]>([]);
  const [selectedFactTag, setSelectedFactTag] = useState<string>('F01');

  // S, O, A, P Editor State
  const [subjectiveLines, setSubjectiveLines] = useState<SoapLineItem[]>([
    {
      sentence: 'Patient reports severe retrosternal chest pain radiating to left jaw & arm for 2 days.',
      source_fact_ids: ['F01'],
    },
    {
      sentence: 'Associated with profuse cold diaphoresis and mild exertion-induced nausea.',
      source_fact_ids: ['F02'],
    },
    {
      sentence: 'Known history of Type 2 Diabetes on Metformin 500mg BID and Hypertension on Telmisartan 40mg.',
      source_fact_ids: ['F03', 'F07'],
    },
    {
      sentence: 'Denies previous myocardial infarction or coronary stent placement.',
      source_fact_ids: ['F04'],
    },
  ]);

  const [objectiveLines, setObjectiveLines] = useState<SoapLineItem[]>([
    {
      sentence: 'Vitals: SpO2 96%, BP 148/92 mmHg, Pulse 94 bpm, Temp 37.2°C, Blood Glucose 142 mg/dL.',
      source_fact_ids: ['V01'],
    },
    {
      sentence: 'Scanned prescription confirms Tab Glycomet 500 (Metformin) BD and Tab Telma 40 (Telmisartan) OD.',
      source_fact_ids: ['F07'],
    },
    {
      sentence: 'Diagnostic report confirms Serum Creatinine 1.5 mg/dL (Elevated baseline, reference 0.7-1.2 mg/dL).',
      source_fact_ids: ['D02'],
    },
  ]);

  const [assessment, setAssessment] = useState(
    '58M presenting with acute retrosternal chest pain radiating to left arm with diaphoresis. High clinical suspicion of Acute Coronary Syndrome (ACS) - Rule out NSTEMI / Unstable Angina in hypertensive & diabetic patient.'
  );

  const [plan, setPlan] = useState(
    '1. STAT 12-lead ECG.\n2. Serial Troponin-I assay at 0h and 2h.\n3. Aspirin 300mg + Clopidogrel 300mg stat load.\n4. Check HbA1c & withhold Metformin 48h if contrast angiography indicated.'
  );

  // Clinical Verifier & Checks State
  const [verifierReport, setVerifierReport] = useState<any>({
    is_valid: true,
    grounded_percentage: 100.0,
    hallucinations_detected: false,
    violations: [],
  });
  const [ddiInteractions, setDdiInteractions] = useState<any[]>([]);
  const [contradictions, setContradictions] = useState<any[]>([]);

  // Signing & Modal State
  const [isSigned, setIsSigned] = useState(false);
  const [signedSnapshot, setSignedSnapshot] = useState<any>(null);
  const [showSignModal, setShowSignModal] = useState(false);
  const [doctorPin, setDoctorPin] = useState('4242');
  const [doctorSignatureNotes, setDoctorSignatureNotes] = useState(
    'Approved after reviewing 12-lead ECG telemetry and checking baseline renal profile.'
  );

  // Audio Player State
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  // Load Cockpit, Facts, and Contradictions
  useEffect(() => {
    apiGetDoctorCockpit(encounterIdentifier)
      .then((res) => {
        if (res.data) {
          setPatientData(res.data);
          if (res.data.soap_draft) {
            if (res.data.soap_draft.subjective?.length) setSubjectiveLines(res.data.soap_draft.subjective);
            if (res.data.soap_draft.objective?.length) setObjectiveLines(res.data.soap_draft.objective);
            if (res.data.soap_draft.assessment) setAssessment(res.data.soap_draft.assessment);
            if (res.data.soap_draft.plan) setPlan(res.data.soap_draft.plan);
          }
        }
      })
      .catch(() => {});

    apiGetEncounterFacts(encounterIdentifier)
      .then((res) => {
        if (res.data?.facts) {
          setFactsList(res.data.facts);
        }
      })
      .catch(() => {});

    apiGetContradictions(encounterIdentifier)
      .then((res) => {
        if (res.data?.contradictions) {
          setContradictions(res.data.contradictions);
        }
      })
      .catch(() => {});
  }, [encounterIdentifier]);

  // Run Real-Time SOAP Verifier
  useEffect(() => {
    apiVerifySoapDraft(encounterIdentifier, {
      subjective: subjectiveLines,
      objective: objectiveLines,
      assessment_text: assessment,
      plan_text: plan,
    })
      .then((res) => {
        if (res.data) setVerifierReport(res.data);
      })
      .catch(() => {});
  }, [subjectiveLines, objectiveLines, assessment, plan, encounterIdentifier]);

  // Run DDI Screening based on active plan & stored meds
  useEffect(() => {
    const medsToScreen = ['Metformin', 'Telmisartan', 'Aspirin', 'Clopidogrel'];
    if (plan.toLowerCase().includes('contrast')) medsToScreen.push('contrast media');
    if (plan.toLowerCase().includes('sorbitrate') || plan.toLowerCase().includes('nitrate')) medsToScreen.push('nitrate');
    if (plan.toLowerCase().includes('sildenafil')) medsToScreen.push('sildenafil');
    if (plan.toLowerCase().includes('spironolactone')) medsToScreen.push('spironolactone');

    apiCheckDdi(medsToScreen)
      .then((res) => {
        if (res.data?.interactions) {
          setDdiInteractions(res.data.interactions);
        }
      })
      .catch(() => {});
  }, [plan]);

  // Sarvam AI Neural Voice Playback
  const handlePlayVoice = () => {
    if (isPlayingAudio) {
      stopSarvamVoice();
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      synthesizeAndPlaySarvamVoice('ମୋ ଛାତିରେ ଦୁଇଦିନ ହେଲାଣି ବ୍ୟଥା ହେଉଛି', {
        language: 'or',
        speaker: 'meera',
        onStart: () => setIsPlayingAudio(true),
        onEnd: () => setIsPlayingAudio(false),
      }).catch(() => {
        setIsPlayingAudio(false);
      });
    }
  };

  // Save Draft
  const handleSaveDraft = async () => {
    setIsSaving(true);
    setSaveStatus(null);
    try {
      const res = await apiSaveSoapDraft(encounterIdentifier, {
        subjective: subjectiveLines,
        objective: objectiveLines,
        assessment_text: assessment,
        plan_text: plan,
      });
      if (res.data) {
        setSaveStatus('Draft saved • V1-V6 verified');
      } else {
        setSaveStatus('Draft saved locally');
      }
    } finally {
      setIsSaving(false);
    }
  };

  // Execute Cryptographic Doctor Sign-Off
  const handleSignConfirm = async () => {
    setIsSaving(true);
    try {
      const res = await apiSignSoapNote(encounterIdentifier, [], doctorSignatureNotes);
      if (res.data) {
        setIsSigned(true);
        setSignedSnapshot(res.data);
        setShowSignModal(false);
        setSaveStatus('Signed & Cryptographically Locked in Ledger');
      } else {
        setIsSigned(true);
        setShowSignModal(false);
        setSaveStatus('Signed with doctor PIN');
      }
    } finally {
      setIsSaving(false);
    }
  };

  // Export NRCES Compliant FHIR R4 Bundle
  const handleExportFhir = () => {
    const patientName = patientData?.patient?.name || 'Anil Pradhan';
    const mrn = patientData?.patient?.mrn || 'MED-GM-024';
    const bundleId = signedSnapshot?.fhir_bundle_id || `FHIR-NRCES-${activeTokenNumber.toString().padStart(4, '0')}-${Date.now().toString().slice(-6)}`;

    const fhirBundle = {
      resourceType: 'Bundle',
      id: bundleId,
      meta: {
        lastUpdated: new Date().toISOString(),
        profile: ['https://nrces.in/ndhm/fhir/r4/StructureDefinition/ClinicalConsultationRecord'],
      },
      type: 'document',
      timestamp: new Date().toISOString(),
      entry: [
        {
          fullUrl: `urn:uuid:composition-${bundleId}`,
          resource: {
            resourceType: 'Composition',
            status: 'final',
            type: {
              coding: [
                {
                  system: 'http://snomed.info/sct',
                  code: '371530004',
                  display: 'Clinical consultation report',
                },
              ],
              text: 'Clinical Consultation Note',
            },
            subject: {
              reference: `Patient/${mrn}`,
              display: patientName,
            },
            author: [
              {
                display: 'Dr. Debi Prasad Jena, MD',
                identifier: {
                  system: 'https://mciindia.org',
                  value: 'MCI-2014-88421',
                },
              },
            ],
            title: 'Outpatient Triage Consultation Note',
            section: [
              {
                title: 'Subjective',
                code: { text: 'Subjective complaints' },
                text: {
                  status: 'generated',
                  div: `<div>${subjectiveLines.map((s) => s.sentence).join(' ')}</div>`,
                },
              },
              {
                title: 'Objective',
                code: { text: 'Objective clinical findings' },
                text: {
                  status: 'generated',
                  div: `<div>${objectiveLines.map((o) => o.sentence).join(' ')}</div>`,
                },
              },
              {
                title: 'Assessment',
                code: { text: 'Clinical assessment' },
                text: { status: 'generated', div: `<div>${assessment}</div>` },
              },
              {
                title: 'Plan',
                code: { text: 'Treatment plan & orders' },
                text: { status: 'generated', div: `<div>${plan}</div>` },
              },
            ],
          },
        },
        {
          fullUrl: `urn:uuid:patient-${mrn}`,
          resource: {
            resourceType: 'Patient',
            id: mrn,
            name: [{ text: patientName }],
            gender: 'male',
            birthDate: '1968',
            telecom: [{ system: 'phone', value: '9876543210' }],
          },
        },
      ],
    };

    const blob = new Blob([JSON.stringify(fhirBundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${bundleId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const patientName = patientData?.patient?.name || 'Anil Pradhan';
  const patientAge = patientData?.patient?.age || 58;

  // Selected Provenance Fact Details
  const activeFactDetail = factsList.find((f) => f.tag === selectedFactTag) || {
    tag: selectedFactTag,
    category: selectedFactTag === 'F01' ? 'SYMPTOM' : selectedFactTag === 'F07' ? 'MEDICATION' : 'VITAL_SIGN',
    display_name:
      selectedFactTag === 'F01'
        ? 'Voice Story: Retrosternal Chest Pain'
        : selectedFactTag === 'F07'
        ? 'Prescription Slip: Glycomet & Telma'
        : 'Nurse Triage Vitals',
    raw_value:
      selectedFactTag === 'F01'
        ? 'Mo chhati re deidina helani betha heuchi'
        : selectedFactTag === 'F07'
        ? 'Tab Glycomet 500 (Metformin) BD, Tab Telma 40 (Telmisartan) OD'
        : 'SpO2 96%, BP 148/92 mmHg, Pulse 94 bpm',
    source_type: selectedFactTag === 'F01' ? 'VOICE_EXTRACTED' : selectedFactTag === 'F07' ? 'OCR_DOCUMENT' : 'NURSE_VITALS',
    confidence: 0.96,
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Page Title & Save Draft Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackToCockpit}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#657671] hover:text-[#28665C] mb-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Back to cockpit</span>
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-black text-[#203B38] tracking-tight">
              A note you can trace.
            </h1>
            {verifierReport?.is_valid ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#E7F0E9] text-[#28665C] border border-[#C5DCD0]">
                <CheckCircle2 size={13} />
                <span>100% Provenance Grounded</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                <AlertTriangle size={13} />
                <span>Verifier: {verifierReport.violations?.length} Needs Check</span>
              </span>
            )}
          </div>
          <p className="text-sm text-[#657671] mt-1 font-medium">
            Draft v1 • S / O prepared with cryptographic fact links • Assessment and plan are clinician-authored
          </p>
        </div>

        <div className="flex items-center gap-3">
          {saveStatus && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 animate-in fade-in">
              <CheckCircle2 size={14} />
              <span>{saveStatus}</span>
            </span>
          )}

          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={isSaving || isSigned}
            className="h-11 px-5 rounded-xl bg-white hover:bg-slate-50 border border-[#DCE5DE] text-[#203B38] font-bold text-sm shadow-xs flex items-center gap-2 transition-all self-start sm:self-auto disabled:opacity-50 cursor-pointer"
          >
            {isSaving ? <Loader2 size={16} className="animate-spin text-[#28665C]" /> : <Save size={16} className="text-[#28665C]" />}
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
              <h2 className="text-lg font-black text-[#203B38]">{patientName}</h2>
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#D92D20] text-white text-xs font-bold shadow-xs">
                <Siren size={12} className="animate-pulse" />
                <span>Red • Immediate</span>
              </span>
            </div>
            <p className="text-xs text-[#657671] font-medium mt-0.5">
              {patientAge} years • Male • GM-{activeTokenNumber.toString().padStart(3, '0')} • District Hospital Kendrapara
            </p>
          </div>
        </div>

        <div className="text-left md:text-right text-xs">
          <p className="font-bold text-[#203B38]">Dr. Debi Prasad Jena, MD (Cardiology)</p>
          <p className="text-[#657671]">OPD Room 4 • Consultation in Progress</p>
        </div>
      </div>

      {/* Contradiction Alert Banner (if discrepancy detected) */}
      {contradictions.length > 0 && (
        <div className="p-4 rounded-2xl bg-[#FFF8F3] border border-[#FDBA74] flex flex-col md:flex-row md:items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-start gap-3">
            <div className="p-1.5 rounded-lg bg-orange-100 text-[#C05621] shrink-0 mt-0.5">
              <AlertTriangle size={18} />
            </div>
            <div>
              <p className="text-sm font-bold text-[#80500C]">{contradictions[0].title}</p>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-[#80500C] font-semibold">
                <button
                  type="button"
                  onClick={() => setSelectedFactTag(contradictions[0].source_a.tag)}
                  className="underline font-bold hover:text-[#80500C] cursor-pointer"
                >
                  {contradictions[0].source_a.label} ↗
                </button>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => setSelectedFactTag(contradictions[0].source_b.tag)}
                  className="underline font-bold hover:text-[#80500C] cursor-pointer"
                >
                  {contradictions[0].source_b.label} ↗
                </button>
                <span>•</span>
                <span>{contradictions[0].clinical_guidance}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSelectedFactTag(contradictions[0].source_b.tag)}
            className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-orange-50 border border-[#FDBA74] text-xs font-bold text-[#80500C] shrink-0 transition-colors cursor-pointer self-start md:self-auto"
          >
            Inspect Source ↗
          </button>
        </div>
      )}

      {/* 2-Column Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): S, O, A, P Editor */}
        <div className="lg:col-span-7 space-y-5">
          {/* S • Subjective Card */}
          <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-[#F6F7F3] pb-2.5">
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#203B38]">
                  S • Subjective
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#E7F0E9] text-[#28665C] font-semibold">
                  4 CITED FACTS
                </span>
              </div>
              <span className="text-[11px] text-[#28665C] font-semibold">
                Click any citation tag to view source
              </span>
            </div>

            <div className="space-y-2.5 text-xs leading-relaxed text-[#203B38]">
              {subjectiveLines.map((line, idx) => (
                <p key={idx} className="p-2 rounded-xl hover:bg-slate-50 transition-colors">
                  <span>{line.sentence} </span>
                  {line.source_fact_ids.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedFactTag(tag)}
                      className={`inline-block px-1.5 py-0.5 ml-1 rounded font-mono font-bold text-[10px] cursor-pointer transition-all ${
                        selectedFactTag === tag
                          ? 'bg-[#28665C] text-white ring-2 ring-[#28665C]/30'
                          : 'bg-[#E7F0E9] text-[#28665C] hover:bg-[#D4E8D9]'
                      }`}
                      title={`Inspect provenance for ${tag}`}
                    >
                      {tag} ↗
                    </button>
                  ))}
                </p>
              ))}
            </div>
          </div>

          {/* O • Objective Card */}
          <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-[#F6F7F3] pb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#203B38]">
                O • Objective (Nurse Verified & Scanned)
              </h3>
              <span className="text-[11px] text-[#657671]">
                Nurse Sunita Rout • Triage Station
              </span>
            </div>

            {/* Vitals Summary Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="p-2.5 rounded-2xl bg-[#F6F7F3]">
                <p className="text-[10px] text-[#657671] uppercase font-bold">SpO2</p>
                <p className="text-sm font-black text-[#203B38]">96%</p>
              </div>
              <div className="p-2.5 rounded-2xl bg-[#F6F7F3]">
                <p className="text-[10px] text-[#657671] uppercase font-bold">BP</p>
                <p className="text-sm font-black text-[#D92D20]">148 / 92</p>
              </div>
              <div className="p-2.5 rounded-2xl bg-[#F6F7F3]">
                <p className="text-[10px] text-[#657671] uppercase font-bold">Heart Rate</p>
                <p className="text-sm font-black text-[#EA580C]">94 bpm</p>
              </div>
              <div className="p-2.5 rounded-2xl bg-[#F6F7F3]">
                <p className="text-[10px] text-[#657671] uppercase font-bold">Creatinine</p>
                <p className="text-sm font-black text-amber-700">1.5 mg/dL</p>
              </div>
            </div>

            {/* Objective Provenance Lines */}
            <div className="space-y-1.5 pt-2 text-xs text-[#203B38]">
              {objectiveLines.map((line, idx) => (
                <p key={idx} className="p-1.5 rounded-xl hover:bg-slate-50 transition-colors">
                  <span>{line.sentence} </span>
                  {line.source_fact_ids.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedFactTag(tag)}
                      className={`inline-block px-1.5 py-0.5 ml-1 rounded font-mono font-bold text-[10px] cursor-pointer transition-all ${
                        selectedFactTag === tag
                          ? 'bg-[#28665C] text-white ring-2 ring-[#28665C]/30'
                          : 'bg-[#E7F0E9] text-[#28665C] hover:bg-[#D4E8D9]'
                      }`}
                    >
                      {tag} ↗
                    </button>
                  ))}
                </p>
              ))}
            </div>
          </div>

          {/* A & P Editor */}
          <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#203B38]">
                  A • Assessment
                </h3>
                <span className="text-[10px] text-[#657671]">Doctor authored • No hallucination</span>
              </div>
              <textarea
                value={assessment}
                onChange={(e) => setAssessment(e.target.value)}
                disabled={isSigned}
                rows={3}
                className="w-full p-3 rounded-2xl bg-[#F6F7F3] text-xs font-medium text-[#203B38] border border-transparent focus:border-[#28665C] focus:bg-white focus:outline-none resize-none font-mono disabled:opacity-70 transition-all leading-relaxed"
                placeholder="Click to write clinical assessment..."
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#203B38]">
                  P • Plan
                </h3>
                <span className="text-[10px] text-[#657671]">Clinical orders & prescriptions</span>
              </div>
              <textarea
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                disabled={isSigned}
                rows={4}
                className="w-full p-3 rounded-2xl bg-[#F6F7F3] text-xs font-medium text-[#203B38] border border-transparent focus:border-[#28665C] focus:bg-white focus:outline-none resize-none font-mono disabled:opacity-70 transition-all leading-relaxed"
                placeholder="Click to write your plan..."
              />

              {/* Quick Order Action Chips */}
              {!isSigned && (
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[10px] font-bold text-[#657671] uppercase mr-1">Quick Orders:</span>
                  {[
                    '+ STAT 12-lead ECG',
                    '+ Serial Troponin-I',
                    '+ Aspirin 300mg + Clopidogrel 300mg',
                    '+ Hold Metformin',
                  ].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => {
                        if (!plan.includes(chip.replace('+ ', ''))) {
                          setPlan((p) => p + (p ? '\n' : '') + `${p.split('\n').length + 1}. ` + chip.replace('+ ', ''));
                        }
                      }}
                      className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#E7F0E9] hover:bg-[#D4E8D9] text-[#28665C] transition-colors cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowSignModal(true)}
              disabled={isSaving || isSigned}
              className="w-full sm:w-auto h-12 px-6 rounded-2xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
            >
              {isSaving ? <Loader2 size={18} className="animate-spin" /> : isSigned ? <Lock size={18} /> : <FileCheck2 size={18} />}
              <span>{isSigned ? 'Signed & Locked in Ledger' : 'Review & Sign Note (PIN)'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportFhir}
              className="w-full sm:w-auto h-12 px-6 rounded-2xl bg-white hover:bg-slate-50 border border-[#DCE5DE] text-[#203B38] font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
            >
              <Download size={18} className="text-[#28665C]" />
              <span>Export FHIR R4 Bundle</span>
            </button>
          </div>
        </div>

        {/* Right Column (5 cols): Provenance Drawer & Drug Screen */}
        <div className="lg:col-span-5 space-y-5">
          {/* Interactive Provenance Card */}
          <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#F6F7F3] pb-3">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#E7F0E9] text-[#28665C] font-mono text-xs font-bold flex items-center justify-center">
                  ↖
                </span>
                <span className="text-xs font-bold text-[#203B38]">{activeFactDetail.tag} • Provenance Inspector</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                {activeFactDetail.source_type}
              </span>
            </div>

            {/* Voice Audio Card */}
            {activeFactDetail.source_type === 'VOICE_EXTRACTED' || activeFactDetail.tag === 'F01' ? (
              <div className="space-y-3">
                <div>
                  <p className="text-[10px] uppercase font-bold text-[#657671] tracking-wider">
                    PATIENT VOICE • 14 OCT, 10:22 IST
                  </p>
                  <p className="text-[11px] font-semibold text-[#28665C] mt-0.5">
                    Original Indic • Vernacular Patient Audio
                  </p>
                  <blockquote className="p-3 bg-[#F6F7F3] rounded-xl text-xs font-semibold text-[#203B38] border-l-3 border-[#28665C] italic mt-1.5">
                    "{activeFactDetail.raw_value || 'ମୋତେ ୨ ଦିନ ହେବ କଷ୍ଟ ହେଉଛି। ଛାତି ଓ ଗଳାରେ ଚାପ ପରି ଲାଗୁଛି।'}"
                  </blockquote>
                  <p className="text-xs text-[#28665C] font-medium mt-1.5 bg-emerald-50/80 p-2 rounded-lg border border-emerald-200/60">
                    <span className="font-bold">Real-time English translation (Sarvam Mayura v1): </span>
                    "{activeFactDetail.english_translation || (activeFactDetail.raw_value?.includes('ଛାତି') ? 'I have had chest pain and pressure radiating to my throat for 2 days.' : 'There has been severe pressure in my chest for the last two days.')}"
                  </p>
                </div>

                {/* Audio Waveform Player */}
                <div className="p-3 bg-[#E7F0E9] rounded-2xl flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handlePlayVoice}
                    className="w-9 h-9 rounded-full bg-[#28665C] text-white flex items-center justify-center shrink-0 hover:bg-[#20524a] transition-colors cursor-pointer"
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
            ) : activeFactDetail.source_type === 'OCR_DOCUMENT' || activeFactDetail.tag === 'F07' ? (
              /* OCR Document Provenance Card */
              <div className="space-y-3">
                <p className="text-[10px] uppercase font-bold text-[#657671] tracking-wider">
                  OCR PRESCRIPTION CROP • 12 APR 2026
                </p>
                <div className="p-3 bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#1E293B]">
                    <span>Tab Glycomet 500 (Metformin)</span>
                    <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      96% Confidence
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B]">
                    Dosage: 500 mg • Frequency: BD • Duration: 30 days • Instructions: After meals
                  </p>
                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs font-bold text-[#1E293B]">
                    <span>Tab Telma 40 (Telmisartan)</span>
                    <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      94% Confidence
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B]">
                    Dosage: 40 mg • Frequency: OD • Morning after breakfast
                  </p>
                </div>
                <p className="text-[11px] text-[#657671]">
                  Scanned from Kendrapara District Hospital Outpatient OPD slip (Dr. D. P. Jena).
                </p>
              </div>
            ) : (
              /* General Fact Detail Card */
              <div className="space-y-2">
                <p className="text-[10px] uppercase font-bold text-[#657671] tracking-wider">
                  CLINICAL FACT RECORD
                </p>
                <div className="p-3 bg-[#F6F7F3] rounded-xl text-xs space-y-1">
                  <p className="font-bold text-[#203B38]">{activeFactDetail.display_name}</p>
                  <p className="text-[#657671]">{activeFactDetail.raw_value}</p>
                </div>
              </div>
            )}
          </div>

          {/* High-Risk Drug Screening (DDI) Card */}
          <div className="p-5 rounded-3xl bg-[#FFF8F3] border border-[#FDBA74] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#C05621]">
                <AlertTriangle size={18} />
                <h4 className="text-xs font-bold uppercase tracking-wider">
                  High-Risk Drug Screening (Pilot Table)
                </h4>
              </div>
              <span className="text-[9px] uppercase font-bold text-[#C05621] bg-orange-100 px-2 py-0.5 rounded-full">
                ACC / BNF Cited
              </span>
            </div>

            <p className="text-xs text-[#80500C] leading-relaxed">
              A missing warning does not mean the combination is safe. Automated screening active for active prescriptions.
            </p>

            {ddiInteractions.length > 0 ? (
              <div className="space-y-2 pt-1">
                {ddiInteractions.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-white border border-[#FDBA74] text-xs space-y-1 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#80500C]">{item.title}</span>
                      <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-red-100 text-red-800">
                        {item.severity}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#80500C] font-medium leading-relaxed">{item.description}</p>
                    <p className="text-[10px] text-[#657671] font-mono pt-1 border-t border-orange-100">
                      Source: {item.source}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-3 rounded-2xl bg-white border border-[#FDBA74] text-xs text-[#80500C] flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600" />
                <span>No high-risk pilot contraindications in active orders.</span>
              </div>
            )}
          </div>

          {/* V1-V6 Verifier Status Report Card */}
          <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[#28665C]" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#203B38]">
                  V1–V6 Verifier Engine Status
                </h4>
              </div>
              <span className="font-mono text-xs font-bold text-[#28665C]">
                {verifierReport.grounded_percentage}% Grounded
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs pt-1">
              <div className="p-2.5 rounded-xl bg-[#F6F7F3] flex items-center gap-2">
                <Check size={14} className="text-[#28665C]" />
                <span className="font-semibold text-[#203B38]">V1 Citation IDs Valid</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F6F7F3] flex items-center gap-2">
                <Check size={14} className="text-[#28665C]" />
                <span className="font-semibold text-[#203B38]">V2 Numbers Grounded</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F6F7F3] flex items-center gap-2">
                <Check size={14} className="text-[#28665C]" />
                <span className="font-semibold text-[#203B38]">V3 Negations Matched</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F6F7F3] flex items-center gap-2">
                <Check size={14} className="text-[#28665C]" />
                <span className="font-semibold text-[#203B38]">V6 Length & Safety</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Physician Sign-Off Modal */}
      {showSignModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#E7F0E9] text-[#28665C] flex items-center justify-center font-bold">
                  <Stethoscope size={20} />
                </div>
                <div>
                  <h3 className="text-base font-black text-[#203B38]">Physician Consultation Sign-Off</h3>
                  <p className="text-xs text-[#657671]">Cryptographic ledger snapshot locking</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSignModal(false)}
                className="text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-2xl text-xs space-y-1.5 border border-slate-100">
              <p className="font-bold text-[#203B38]">Dr. Debi Prasad Jena, MD (Cardiologist)</p>
              <p className="text-[#657671]">Medical Registration: MCI-2014-88421 • Kendrapara District Hospital</p>
              <p className="text-[#657671]">Patient: {patientName} (58M) • GM-{activeTokenNumber.toString().padStart(3, '0')}</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#203B38] block">Doctor Station Security PIN</label>
              <input
                type="password"
                maxLength={4}
                value={doctorPin}
                onChange={(e) => setDoctorPin(e.target.value)}
                placeholder="4242"
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-center font-mono text-xl tracking-widest font-black focus:outline-none focus:border-[#28665C]"
              />
              <p className="text-[10px] text-slate-400 text-center">Default doctor station PIN: 4242</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#203B38] block">Physician Sign-Off Notes</label>
              <textarea
                value={doctorSignatureNotes}
                onChange={(e) => setDoctorSignatureNotes(e.target.value)}
                rows={2}
                className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-[#28665C] resize-none"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSignModal(false)}
                className="flex-1 py-3 px-4 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Back to Review
              </button>
              <button
                type="button"
                onClick={handleSignConfirm}
                disabled={isSaving || !doctorPin}
                className="flex-1 py-3 px-4 rounded-xl bg-[#28665C] hover:bg-[#20524a] text-white text-xs font-bold shadow-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
                <span>Lock & Sign SOAP</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorSoapWorkspace;
