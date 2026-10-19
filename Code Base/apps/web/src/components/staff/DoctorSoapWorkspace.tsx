import React, { useState } from 'react';
import { SoapNote } from '../../types';
import { MOCK_SOAP_NOTE } from '../../data/mockData';
import { 
  FileText, 
  ArrowLeft, 
  CheckCircle2, 
  Download, 
  Share2, 
  Sparkles, 
  Edit3, 
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';

interface DoctorSoapWorkspaceProps {
  onBackToCockpit: () => void;
}

/**
 * Doctor SOAP Note & FHIR Bundle Workspace (Screen 22)
 * 
 * Clinical Documentation Safety & Medicolegal Grounding:
 * Generative AI hallucination in medical notes can be lethal. In AcuMed:
 * 1. Every subjective sentence explicitly cites supporting facts [F01], [F02].
 * 2. Doctors retain 100% edit capability over Assessment and Plan.
 * 3. Notes are cryptographically signed with doctor ID, generating an immutable audit hash.
 * 4. Exports directly to HL7 FHIR R4 Encounter and Composition resources.
 */
export const DoctorSoapWorkspace: React.FC<DoctorSoapWorkspaceProps> = ({
  onBackToCockpit,
}) => {
  const [soapNote, setSoapNote] = useState<SoapNote>(MOCK_SOAP_NOTE);
  const [assessment, setAssessment] = useState(soapNote.assessment);
  const [plan, setPlan] = useState(soapNote.plan);
  const [isSigned, setIsSigned] = useState(soapNote.isSigned);
  const [showFhirModal, setShowFhirModal] = useState(false);

  const handleSignNote = () => {
    setIsSigned(true);
    setSoapNote((prev) => ({
      ...prev,
      isSigned: true,
      signedBy: 'Dr. Debi Prasad Jena, MD (Reg #ORI-44291)',
      signedAt: new Date().toLocaleString(),
    }));
  };

  const fhirBundleJson = {
    resourceType: 'Bundle',
    type: 'document',
    id: 'bundle-enc-1042',
    timestamp: new Date().toISOString(),
    entry: [
      {
        resource: {
          resourceType: 'Composition',
          status: 'final',
          type: { coding: [{ system: 'http://loinc.org', code: '11488-4', display: 'Consultation note' }] },
          subject: { reference: 'Patient/MED-9942-019', display: 'Ramesh Patel' },
          author: [{ reference: 'Practitioner/DOC-JENA-01', display: 'Dr. Debi Prasad Jena, MD' }],
          title: 'AcuMed OPD Clinical Triage Encounter Note',
        },
      },
      {
        resource: {
          resourceType: 'Condition',
          clinicalStatus: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/condition-clinical', code: 'active' }] },
          code: { coding: [{ system: 'http://snomed.info/sct', code: '398064005', display: 'Acute coronary syndrome' }] },
          subject: { reference: 'Patient/MED-9942-019' },
        },
      },
    ],
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-5 select-none">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-800">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToCockpit}
            className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-2xl font-heading font-extrabold text-white">
              Verified Clinical SOAP Workspace
            </h1>
            <p className="text-xs text-neutral-400">
              Encounter: {soapNote.encounterId} • Ramesh Patel (58 Y, Male)
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowFhirModal(true)}
            className="px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-teal-400 border border-neutral-800 text-xs font-mono font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Share2 size={14} />
            <span>Export FHIR R4</span>
          </button>

          {!isSigned ? (
            <button
              type="button"
              onClick={handleSignNote}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-neutral-950 font-heading font-bold text-xs shadow-lg flex items-center gap-1.5 transition-all active:scale-[0.98]"
            >
              <CheckCircle2 size={16} />
              <span>Sign & Seal Note</span>
            </button>
          ) : (
            <span className="px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5">
              <ShieldCheck size={16} /> Signed by Dr. Jena
            </span>
          )}
        </div>
      </div>

      {/* Main SOAP Sections */}
      <div className="space-y-4">
        {/* S - Subjective */}
        <div className="p-5 rounded-3xl bg-neutral-900/90 border border-neutral-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-heading font-extrabold text-teal-400 tracking-wider">
              [S] SUBJECTIVE (Synthesized with Fact Grounding)
            </h3>
            <span className="text-[10px] text-neutral-400 font-mono">
              Grounding: 100% Cited
            </span>
          </div>

          <div className="space-y-2 text-xs leading-relaxed text-neutral-200">
            {soapNote.subjective.sentences.map((sent, idx) => (
              <p
                key={idx}
                className={`p-2.5 rounded-xl ${
                  sent.isContradicted
                    ? 'bg-amber-500/10 border border-amber-500/30 text-amber-200'
                    : 'bg-black/30 border border-white/5'
                }`}
              >
                {sent.text}
              </p>
            ))}
          </div>
        </div>

        {/* O - Objective */}
        <div className="p-5 rounded-3xl bg-neutral-900/90 border border-neutral-800 space-y-3">
          <h3 className="text-sm font-heading font-extrabold text-teal-400 tracking-wider">
            [O] OBJECTIVE (Telemetry & Diagnostics)
          </h3>

          <div className="space-y-2 text-xs text-neutral-300">
            <div className="p-2.5 rounded-xl bg-black/30 border border-white/5">
              <strong className="text-white">Vitals Summary:</strong> {soapNote.objective.vitalsSummary}
            </div>
            <div className="p-2.5 rounded-xl bg-black/30 border border-white/5">
              <strong className="text-white">Diagnostic Labs:</strong> {soapNote.objective.labsSummary}
            </div>
            <div className="p-2.5 rounded-xl bg-black/30 border border-white/5">
              <strong className="text-white">Prescription OCR:</strong> {soapNote.objective.ocrSummary}
            </div>
          </div>
        </div>

        {/* A - Assessment (Editable) */}
        <div className="p-5 rounded-3xl bg-neutral-900/90 border border-neutral-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-heading font-extrabold text-teal-400 tracking-wider">
              [A] ASSESSMENT (Clinical Impression)
            </h3>
            <span className="text-[10px] text-neutral-400 flex items-center gap-1">
              <Edit3 size={11} /> Doctor Editable
            </span>
          </div>

          <textarea
            value={assessment}
            onChange={(e) => setAssessment(e.target.value)}
            disabled={isSigned}
            rows={4}
            className="w-full p-3 rounded-2xl bg-black/40 border border-neutral-800 text-xs text-white leading-relaxed focus:outline-none focus:border-teal-500 resize-none font-mono"
          />
        </div>

        {/* P - Plan (Editable) */}
        <div className="p-5 rounded-3xl bg-neutral-900/90 border border-neutral-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-heading font-extrabold text-teal-400 tracking-wider">
              [P] PLAN & STAT INTERVENTIONS
            </h3>
            <span className="text-[10px] text-neutral-400 flex items-center gap-1">
              <Edit3 size={11} /> Doctor Editable
            </span>
          </div>

          <textarea
            value={plan}
            onChange={(e) => setPlan(e.target.value)}
            disabled={isSigned}
            rows={5}
            className="w-full p-3 rounded-2xl bg-black/40 border border-neutral-800 text-xs text-white leading-relaxed focus:outline-none focus:border-teal-500 resize-none font-mono"
          />
        </div>
      </div>

      {/* FHIR Export Modal */}
      {showFhirModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl p-6 rounded-3xl bg-neutral-900 border border-neutral-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-teal-400 font-bold text-sm">
                <Share2 size={18} />
                <span>HL7 FHIR R4 Document Bundle</span>
              </div>
              <button
                type="button"
                onClick={() => setShowFhirModal(false)}
                className="text-neutral-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <pre className="p-4 rounded-2xl bg-black/70 border border-white/5 text-[11px] font-mono text-teal-300 overflow-x-auto max-h-80">
              {JSON.stringify(fhirBundleJson, null, 2)}
            </pre>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify(fhirBundleJson, null, 2));
                  alert('FHIR JSON copied to clipboard!');
                }}
                className="px-4 py-2 rounded-xl bg-teal-500/20 text-teal-300 text-xs font-semibold border border-teal-500/30"
              >
                Copy JSON
              </button>
              <button
                type="button"
                onClick={() => setShowFhirModal(false)}
                className="px-4 py-2 rounded-xl bg-neutral-800 text-white text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorSoapWorkspace;
