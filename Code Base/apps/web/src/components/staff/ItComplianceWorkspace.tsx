import React from 'react';
import { ShieldCheck, Database, Radio, Key, CheckCircle2, ChevronDown, RefreshCw } from 'lucide-react';

export const ItComplianceWorkspace: React.FC = () => {
  const auditEntries = [
    {
      time: '10:20:04',
      actor: 'PATIENT · P-DEMO',
      event: 'CONSENT_RECORDED',
      hash: 'a4f1...79d0',
      status: 'Linked',
    },
    {
      time: '10:25:00',
      actor: 'IT · IT-004',
      event: 'CHAIN_VERIFY',
      hash: 'b806...3e1c',
      status: 'Snapshot verified',
      isVerified: true,
    },
    {
      time: '10:30:12',
      actor: 'NURSE · N-007',
      event: 'VITALS_SAVED',
      hash: 'ca39...f012',
      status: 'Linked',
    },
    {
      time: '10:31:08',
      actor: 'DOCTOR · D-003',
      event: 'SOURCE_VIEWED',
      hash: 'd781...2a8b',
      status: 'After verified snapshot',
    },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Page Title & Verify Audit Chain Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#203B38] tracking-tight">
            Access that stays accountable.
          </h1>
          <p className="text-sm text-[#657671] mt-1 font-medium">
            Demo hospital • Privacy, access and monitoring • Synthetic metadata only
          </p>
        </div>

        <button
          type="button"
          onClick={() => alert('Cryptographic audit chain verified: All 4 SHA-256 blocks valid.')}
          className="h-11 px-5 rounded-xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-sm shadow-sm flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <ShieldCheck size={16} />
          <span>Verify audit chain</span>
        </button>
      </div>

      {/* 3 Top Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Audit Chain */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-2">
          <div className="w-8 h-8 rounded-xl bg-[#E7F0E9] flex items-center justify-center text-[#28665C]">
            <ShieldCheck size={16} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#657671]">
              Audit chain
            </p>
            <p className="text-xl font-bold text-[#203B38] mt-0.5">
              Snapshot verified
            </p>
            <p className="text-[11px] text-[#657671] mt-0.5">
              Demo run • 10:25 IST
            </p>
          </div>
        </div>

        {/* Card 2: Daily Anchor */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-2">
          <div className="w-8 h-8 rounded-xl bg-[#E7F0E9] flex items-center justify-center text-[#28665C]">
            <Database size={16} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#657671]">
              Daily anchor
            </p>
            <p className="text-xl font-bold text-[#203B38] mt-0.5">
              Pending write
            </p>
            <p className="text-[11px] text-[#657671] mt-0.5">
              Next demo job • 23:59 IST
            </p>
          </div>
        </div>

        {/* Card 3: Monitoring */}
        <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-2">
          <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700">
            <Radio size={16} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#657671]">
              Monitoring
            </p>
            <p className="text-xl font-bold text-amber-800 mt-0.5">
              1 connection warning
            </p>
            <p className="text-[11px] text-[#657671] mt-0.5">
              GM board • polling fallback
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid: Roles on Left, Break-Glass on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Role & Department Scope */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#203B38]">
              Role & department scope
            </h3>
            <button
              type="button"
              className="px-3 py-1 rounded-full bg-[#F6F7F3] border border-[#DCE5DE] text-xs font-bold text-[#203B38] flex items-center gap-1.5"
            >
              <span>General medicine</span>
              <ChevronDown size={14} className="text-[#657671]" />
            </button>
          </div>

          <div className="divide-y divide-[#F6F7F3] text-xs">
            <div className="py-2.5 flex items-center justify-between">
              <span className="font-bold text-[#203B38]">Nurse · N-007</span>
              <span className="text-[#657671]">GM only</span>
              <span className="text-[#203B38]">Vitals / raise urgency</span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="font-bold text-[#203B38]">Senior nurse · SN-002</span>
              <span className="text-[#657671]">GM only</span>
              <span className="text-[#203B38]">Lower Red / Orange + reason</span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="font-bold text-[#203B38]">Doctor · D-003</span>
              <span className="text-[#657671]">GM only</span>
              <span className="text-[#203B38]">Sign SOAP / order investigations</span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="font-bold text-[#203B38]">Volunteer · V-014</span>
              <span className="text-[#657671]">GM only</span>
              <span className="text-[#203B38]">Assisted registration • no clinical edit</span>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Emergency Access */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-[#FFF8F3] border border-[#FDBA74] flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-8 h-8 rounded-xl bg-orange-100 flex items-center justify-center text-[#C05621]">
              <Key size={16} />
            </div>
            <h3 className="text-sm font-bold text-[#80500C]">
              Emergency access
            </h3>
            <p className="text-xs text-[#80500C] leading-relaxed">
              Break-glass is time-limited and audited. Explain the emergency before requesting access outside your assigned department.
            </p>
          </div>

          <button
            type="button"
            onClick={() => alert('Break-glass emergency workflow initiated. Reason will be permanently logged to audit ledger.')}
            className="w-full h-11 rounded-xl bg-white hover:bg-orange-50 border border-[#FDBA74] text-xs font-bold text-[#80500C] flex items-center justify-center gap-2 transition-colors shadow-xs"
          >
            <span>Request break-glass access</span>
          </button>
        </div>
      </div>

      {/* Bottom Tamper-Evident Audit Trail */}
      <div className="bg-white rounded-3xl border border-[#DCE5DE] overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-[#DCE5DE] bg-[#F6F7F3] flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#203B38]">
            Tamper-Evident Audit Trail
          </h3>
          <span className="font-mono text-[11px] text-[#28665C] font-semibold">
            Hash chain • Demo snapshot
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#DCE5DE] bg-[#F6F7F3] text-[11px] font-bold text-[#657671]">
                <th className="py-2.5 px-6">Time · IST</th>
                <th className="py-2.5 px-6">Actor role / ID</th>
                <th className="py-2.5 px-6">Event</th>
                <th className="py-2.5 px-6">Record hash</th>
                <th className="py-2.5 px-6">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F6F7F3]">
              {auditEntries.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#F6F7F3] transition-colors">
                  <td className="py-3 px-6 font-mono text-[#657671]">{row.time}</td>
                  <td className="py-3 px-6 font-bold text-[#203B38]">{row.actor}</td>
                  <td className="py-3 px-6 font-mono font-semibold text-[#203B38]">{row.event}</td>
                  <td className="py-3 px-6 font-mono text-[#657671]">{row.hash}</td>
                  <td className="py-3 px-6">
                    <span
                      className={`inline-block font-semibold ${
                        row.isVerified ? 'text-[#28665C]' : 'text-[#657671]'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[11px] text-[#657671]">
        Metadata excludes names, phones and transcripts. Verification is a demo status, not a production security certification.
      </p>
    </div>
  );
};

export default ItComplianceWorkspace;
