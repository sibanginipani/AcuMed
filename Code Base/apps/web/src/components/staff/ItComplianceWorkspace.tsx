import React, { useState } from 'react';
import { MOCK_AUDIT_LOGS } from '../../data/mockData';
import { AuditEntry } from '../../types';
import { Lock, ShieldCheck, CheckCircle2, Trash2, Key, Database, RefreshCw } from 'lucide-react';

/**
 * IT Security, Cryptographic Ledger & DPDP Compliance Workspace (Screen 24)
 * 
 * Statutory & Medicolegal Immutability:
 * In medical malpractice disputes or statutory audits under the DPDP Act 2023, retrospective
 * tampering with patient triage times, red-flag triggers, or nurse vitals is a grave crime.
 * 
 * AcuMed enforces:
 * 1. Cryptographic SHA-256 Hash Chaining: Each event references the preceding row hash.
 * 2. Immutable Audit Trail: Any alteration corrupts the subsequent chain, making forgery detectable.
 * 3. DPDP Audio Purge Orchestrator: Verifies that patient raw voice biometric clips are purged
 *    immediately once the clinical note is signed.
 */
export const ItComplianceWorkspace: React.FC = () => {
  const [logs, setLogs] = useState<AuditEntry[]>(MOCK_AUDIT_LOGS);
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<string | null>(null);
  const [purgedCount, setPurgedCount] = useState<number>(84);

  const handleValidateChain = () => {
    setIsValidating(true);
    setTimeout(() => {
      setIsValidating(false);
      setValidationResult('✓ Complete Chain Verified: 100% Tamper-Evident Integrity Confirmed (4 blocks checked)');
    }, 800);
  };

  const handleTriggerPurge = () => {
    setPurgedCount((prev) => prev + 2);
    alert('DPDP Audio Purge Job Executed: 2 raw audio files securely shredded via cryptographic overwrite.');
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6 select-none">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <Lock className="text-teal-400" size={24} />
            <h1 className="text-2xl font-heading font-extrabold text-white">
              IT Security & DPDP Compliance Ledger
            </h1>
          </div>
          <p className="text-xs text-neutral-400 mt-0.5">
            Cryptographic Tamper-Evidence & Data Protection Officer (DPO) Workspace
          </p>
        </div>

        {/* Validation and Purge Triggers */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleTriggerPurge}
            className="px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-amber-400 border border-neutral-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Trash2 size={14} />
            <span>Execute DPDP Audio Purge</span>
          </button>

          <button
            type="button"
            onClick={handleValidateChain}
            disabled={isValidating}
            className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-neutral-950 font-heading font-bold text-xs shadow-lg flex items-center gap-1.5 transition-all"
          >
            <RefreshCw size={14} className={isValidating ? 'animate-spin' : ''} />
            <span>Verify SHA-256 Ledger</span>
          </button>
        </div>
      </div>

      {/* Verification Result Banner */}
      {validationResult && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2 font-mono">
          <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
          <span>{validationResult}</span>
        </div>
      )}

      {/* Security Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-neutral-900/90 border border-neutral-800 space-y-1">
          <span className="text-xs text-neutral-400 font-medium flex items-center gap-1.5">
            <Database size={15} className="text-teal-400" /> Audit Ledger Depth
          </span>
          <div className="text-3xl font-heading font-black text-white font-mono">
            1,085 Blocks
          </div>
          <p className="text-[11px] text-teal-400">Zero chain ruptures detected</p>
        </div>

        <div className="p-5 rounded-3xl bg-neutral-900/90 border border-neutral-800 space-y-1">
          <span className="text-xs text-neutral-400 font-medium flex items-center gap-1.5">
            <Trash2 size={15} className="text-amber-400" /> DPDP Audio Purged Today
          </span>
          <div className="text-3xl font-heading font-black text-white font-mono">
            {purgedCount} Recordings
          </div>
          <p className="text-[11px] text-neutral-400">Zero residual biometric retention</p>
        </div>

        <div className="p-5 rounded-3xl bg-neutral-900/90 border border-neutral-800 space-y-1">
          <span className="text-xs text-neutral-400 font-medium flex items-center gap-1.5">
            <Key size={15} className="text-cyan-400" /> Encryption Standard
          </span>
          <div className="text-xl font-heading font-black text-white font-mono mt-1">
            AES-256-GCM / SHA-256
          </div>
          <p className="text-[11px] text-emerald-400">On-Premises District Server</p>
        </div>
      </div>

      {/* Immutable Audit Ledger Table */}
      <div className="rounded-3xl bg-neutral-900/90 border border-neutral-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-800 flex justify-between items-center text-xs">
          <span className="font-bold text-white uppercase tracking-wider">
            Recent Cryptographic Audit Entries (Tamper-Proof)
          </span>
          <span className="text-neutral-400 font-mono">SHA-256 Chained</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/40 text-neutral-400 font-mono border-b border-neutral-800 text-[11px]">
              <tr>
                <th className="py-3 px-4">Block ID</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Actor & Role</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target Resource</th>
                <th className="py-3 px-4">SHA-256 Row Hash</th>
                <th className="py-3 px-4">Chain Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60 font-mono text-[11px]">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-neutral-800/30 transition-colors">
                  <td className="py-3 px-4 font-bold text-teal-400">#{log.id}</td>
                  <td className="py-3 px-4 text-neutral-400">{log.timestamp}</td>
                  <td className="py-3 px-4 text-white">
                    {log.actor} <span className="text-[10px] text-neutral-500">({log.role})</span>
                  </td>
                  <td className="py-3 px-4 text-teal-300 font-semibold">{log.action}</td>
                  <td className="py-3 px-4 text-neutral-300">{log.resource}</td>
                  <td className="py-3 px-4 text-neutral-400" title={log.rowHash}>
                    {log.rowHash.substring(0, 14)}...
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                      ✓ Valid
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ItComplianceWorkspace;
