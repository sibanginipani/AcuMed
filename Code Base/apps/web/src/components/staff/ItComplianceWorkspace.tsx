import React, { useState } from 'react';
import { MOCK_AUDIT_LOGS } from '../../data/mockData';
import { AuditEntry } from '../../types';
import { Lock, CheckCircle2, Trash2, Key, Database, RefreshCw } from 'lucide-react';

/**
 * IT Security, Cryptographic Ledger & DPDP Compliance Workspace (Screen 24)
 * 
 * Statutory & Medicolegal Immutability:
 * 1. Cryptographic SHA-256 Hash Chaining.
 * 2. Immutable Audit Trail.
 * 3. DPDP Audio Purge Orchestrator.
 */
export const ItComplianceWorkspace: React.FC = () => {
  const [logs] = useState<AuditEntry[]>(MOCK_AUDIT_LOGS);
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
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 select-none">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <Lock className="text-teal-700" size={26} />
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              IT Security & DPDP Compliance Ledger
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
            Cryptographic Tamper-Evidence & Data Protection Officer (DPO) Workspace
          </p>
        </div>

        {/* Validation and Purge Triggers */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleTriggerPurge}
            className="px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <Trash2 size={15} className="text-amber-700" />
            <span>Execute DPDP Audio Purge</span>
          </button>

          <button
            type="button"
            onClick={handleValidateChain}
            disabled={isValidating}
            className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-bold text-xs shadow-md shadow-teal-700/20 flex items-center gap-1.5 transition-all"
          >
            <RefreshCw size={15} className={isValidating ? 'animate-spin' : ''} />
            <span>Verify SHA-256 Ledger</span>
          </button>
        </div>
      </div>

      {/* Verification Result Banner */}
      {validationResult && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs sm:text-sm flex items-center gap-2 font-mono font-bold shadow-xs">
          <CheckCircle2 size={18} className="text-emerald-700 shrink-0" />
          <span>{validationResult}</span>
        </div>
      )}

      {/* Security Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-1 shadow-sm">
          <span className="text-xs text-slate-500 font-bold flex items-center gap-1.5">
            <Database size={16} className="text-teal-700" /> Audit Ledger Depth
          </span>
          <div className="text-3xl font-black text-slate-900 font-mono">
            1,085 Blocks
          </div>
          <p className="text-xs text-teal-800 font-medium">Zero chain ruptures detected</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-1 shadow-sm">
          <span className="text-xs text-slate-500 font-bold flex items-center gap-1.5">
            <Trash2 size={16} className="text-amber-700" /> DPDP Audio Purged Today
          </span>
          <div className="text-3xl font-black text-slate-900 font-mono">
            {purgedCount} Recordings
          </div>
          <p className="text-xs text-amber-800 font-medium">Zero residual biometric retention</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-1 shadow-sm">
          <span className="text-xs text-slate-500 font-bold flex items-center gap-1.5">
            <Key size={16} className="text-cyan-700" /> Encryption Standard
          </span>
          <div className="text-xl font-black text-slate-900 font-mono mt-1">
            AES-256-GCM / SHA-256
          </div>
          <p className="text-xs text-emerald-800 font-medium">On-Premises District Server</p>
        </div>
      </div>

      {/* Immutable Audit Ledger Table */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center text-xs">
          <span className="font-bold text-slate-900 uppercase tracking-wider">
            Recent Cryptographic Audit Entries (Tamper-Proof)
          </span>
          <span className="text-slate-500 font-mono font-medium">SHA-256 Chained</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-mono border-b border-slate-200 text-xs">
              <tr>
                <th className="py-3 px-4 font-bold">Block ID</th>
                <th className="py-3 px-4 font-bold">Timestamp</th>
                <th className="py-3 px-4 font-bold">Actor & Role</th>
                <th className="py-3 px-4 font-bold">Action</th>
                <th className="py-3 px-4 font-bold">Target Resource</th>
                <th className="py-3 px-4 font-bold">SHA-256 Row Hash</th>
                <th className="py-3 px-4 font-bold">Chain Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-xs">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-teal-800">#{log.id}</td>
                  <td className="py-3.5 px-4 text-slate-500">{log.timestamp}</td>
                  <td className="py-3.5 px-4 text-slate-900 font-medium">
                    {log.actor} <span className="text-slate-500">({log.role})</span>
                  </td>
                  <td className="py-3.5 px-4 text-teal-900 font-bold">{log.action}</td>
                  <td className="py-3.5 px-4 text-slate-600">{log.resource}</td>
                  <td className="py-3.5 px-4 text-slate-400 font-mono" title={log.rowHash}>
                    {log.rowHash.substring(0, 14)}...
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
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
