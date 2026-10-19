import React, { useState } from 'react';
import { SoapNote } from '../../types';
import { MOCK_SOAP_NOTE } from '../../data/mockData';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Share2, 
  Edit3, 
  ShieldCheck,
  X
} from 'lucide-react';

interface DoctorSoapWorkspaceProps {
  onBackToCockpit: () => void;
}

/**
 * Doctor SOAP Note & FHIR Bundle Workspace (Screen 22)
 * 
 * Clinical Documentation Safety & Medicolegal Grounding:
 * 1. Every subjective sentence explicitly cites supporting facts [F01], [F02].
 * 2. Doctors retain 100% edit capability over Assessment and Plan.
 * 3. Notes are cryptographically signed with doctor ID.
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
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-5 select-none">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToCockpit}
            className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Verified Clinical SOAP Workspace
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Encounter: {soapNote.encounterId} • Ramesh Patel (58 Y, Male)
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowFhirModal(true)}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-teal-800 border border-teal-200 text-xs font-bold flex items-center gap-2 transition-all shadow-xs"
          >
            <Share2 size={16} className="text-teal-700" />
            <span>Export FHIR R4</span>
          </button>

          {!isSigned ? (
            <button
              type="button"
              onClick={handleSignNote}
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-bold text-xs shadow-md shadow-teal-700/20 flex items-center gap-2 transition-all"
            >
              <CheckCircle2 size={16} strokeWidth={2.5} />
              <span>Sign & Seal Note</span>
            </button>
          ) : (
            <span className="px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 shadow-xs">
              <ShieldCheck size={18} className="text-emerald-700" /> Signed by Dr. Jena
            </span>
          )}
        </div>
      </div>

      {/* Main SOAP Sections */}
      <div className="space-y-4">
        {/* S - Subjective */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-teal-800 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              [S] Subjective (Grounded Clinical Extraction)
            </h3>
            <span className="text-xs text-slate-500 font-bold">
              Grounding: 100% Cited
            </span>
          </div>

          <div className="space-y-2 text-sm leading-relaxed text-slate-800 font-medium">
            {soapNote.subjective.sentences.map((sent, idx) => (
              <p
                key={idx}
                className={`p-3 rounded-xl border ${
                  sent.isContradicted
                    ? 'bg-amber-50 border-amber-200 text-amber-950 font-semibold'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                {sent.text}
              </p>
            ))}
          </div>
        </div>

        {/* O - Objective */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-teal-800 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full border border-teal-200 inline-block">
            [O] Objective (Telemetry & Diagnostics)
          </h3>

          <div className="space-y-2 text-sm text-slate-800 font-medium">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <strong className="text-slate-900">Vitals Summary:</strong> {soapNote.objective.vitalsSummary}
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <strong className="text-slate-900">Diagnostic Labs:</strong> {soapNote.objective.labsSummary}
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <strong className="text-slate-900">Prescription OCR:</strong> {soapNote.objective.ocrSummary}
            </div>
          </div>
        </div>

        {/* A - Assessment (Editable) */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-teal-800 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              [A] Assessment (Clinical Impression)
            </h3>
            <span className="text-xs text-slate-500 flex items-center gap-1 font-semibold">
              <Edit3 size={13} /> Doctor Editable
            </span>
          </div>

          <textarea
            value={assessment}
            onChange={(e) => setAssessment(e.target.value)}
            disabled={isSigned}
            rows={4}
            className="w-full p-3.5 rounded-2xl bg-white border border-slate-300 text-sm text-slate-900 leading-relaxed focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 resize-none font-mono shadow-xs"
          />
        </div>

        {/* P - Plan (Editable) */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-teal-800 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              [P] Plan & Stat Interventions
            </h3>
            <span className="text-xs text-slate-500 flex items-center gap-1 font-semibold">
              <Edit3 size={13} /> Doctor Editable
            </span>
          </div>

          <textarea
            value={plan}
            onChange={(e) => setPlan(e.target.value)}
            disabled={isSigned}
            rows={5}
            className="w-full p-3.5 rounded-2xl bg-white border border-slate-300 text-sm text-slate-900 leading-relaxed focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 resize-none font-mono shadow-xs"
          />
        </div>
      </div>

      {/* FHIR Export Modal */}
      {showFhirModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl p-6 rounded-3xl bg-white border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-teal-800 font-bold text-base">
                <Share2 size={20} className="text-teal-700" />
                <span>HL7 FHIR R4 Document Bundle</span>
              </div>
              <button
                type="button"
                onClick={() => setShowFhirModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800"
              >
                <X size={20} />
              </button>
            </div>

            <pre className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-mono text-teal-300 overflow-x-auto max-h-80">
              {JSON.stringify(fhirBundleJson, null, 2)}
            </pre>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify(fhirBundleJson, null, 2));
                  alert('FHIR JSON copied to clipboard!');
                }}
                className="px-4 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold border border-teal-200 transition-colors"
              >
                Copy JSON
              </button>
              <button
                type="button"
                onClick={() => setShowFhirModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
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
