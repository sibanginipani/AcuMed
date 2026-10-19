import React, { useState } from 'react';
import { Search, Printer, UserPlus, Phone, Barcode, CheckCircle2, Building2 } from 'lucide-react';
import { MOCK_QUEUE_ITEMS } from '../../data/mockData';
import { TriageBadge } from '../common/TriageBadge';

interface FrontDeskKioskProps {
  onIssueToken: (patientName: string, phone: string, reason: string) => void;
}

/**
 * Front Desk & Volunteer Walk-In Terminal (Screen 18)
 * 
 * Public Health Operational Purpose:
 * Up to 25% of patients in rural district hospitals require physical assistance (elderly,
 * injured, illiterate, or arriving without a smartphone).
 * 
 * Features:
 * 1. Rapid 15-second walk-in intake.
 * 2. Instant barcode search and thermal receipt reprint.
 * 3. Token queue throughput overview.
 */
export const FrontDeskKiosk: React.FC<FrontDeskKioskProps> = ({ onIssueToken }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [walkinName, setWalkinName] = useState('');
  const [walkinPhone, setWalkinPhone] = useState('');
  const [walkinReason, setWalkinReason] = useState('Acute chest tightness & dizziness');
  const [lastIssuedToken, setLastIssuedToken] = useState<number | null>(null);

  const handleCreateToken = (e: React.FormEvent) => {
    e.preventDefault();
    const token = Math.floor(Math.random() * 50) + 45;
    setLastIssuedToken(token);
    onIssueToken(walkinName || 'Walk-In Patient', walkinPhone || '9876543210', walkinReason);
    setWalkinName('');
    setWalkinPhone('');
  };

  const filteredItems = MOCK_QUEUE_ITEMS.filter(
    (item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tokenNumber.toString().includes(searchQuery)
  );

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6 select-none">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <Building2 className="text-teal-400" size={24} />
            <h1 className="text-2xl font-heading font-extrabold text-white">
              Front Desk Walk-In Terminal
            </h1>
          </div>
          <p className="text-xs text-neutral-400 mt-0.5">
            Manual Registration, Assisted Intake & Token Reprint Station
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center gap-2">
            <Barcode size={20} className="text-teal-400" />
            <span className="text-xs font-mono text-neutral-300">Scanner Ready</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Assisted Rapid Registration Form */}
        <div className="p-6 rounded-3xl bg-neutral-900/90 border border-neutral-800 space-y-4">
          <div className="flex items-center gap-2 text-teal-400 font-bold text-sm">
            <UserPlus size={18} />
            <span>Fast Walk-In Registration (15s)</span>
          </div>

          <form onSubmit={handleCreateToken} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-neutral-300 font-semibold mb-1">
                Patient Name
              </label>
              <input
                type="text"
                value={walkinName}
                onChange={(e) => setWalkinName(e.target.value)}
                placeholder="Full name or 'Unknown / Unconscious'"
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-teal-500"
                required
              />
            </div>

            <div>
              <label className="block text-neutral-300 font-semibold mb-1">
                Mobile Phone / Attendant Phone
              </label>
              <input
                type="tel"
                value={walkinPhone}
                onChange={(e) => setWalkinPhone(e.target.value)}
                placeholder="10-digit number"
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white font-mono focus:outline-none focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block text-neutral-300 font-semibold mb-1">
                Primary Reason / Visible Distress
              </label>
              <textarea
                value={walkinReason}
                onChange={(e) => setWalkinReason(e.target.value)}
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-teal-500 resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-neutral-950 font-heading font-bold text-sm shadow-[0_8px_20px_rgba(20,184,166,0.3)] flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              <Printer size={16} />
              <span>Print Thermal OPD Slip &rarr;</span>
            </button>
          </form>

          {/* Last Issued Receipt Feedback */}
          {lastIssuedToken && (
            <div className="p-3.5 rounded-2xl bg-teal-950/40 border border-teal-500/40 text-teal-300 text-xs flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-bold">
                <CheckCircle2 size={16} /> Token #{lastIssuedToken} Minted!
              </span>
              <button
                type="button"
                onClick={() => alert(`Reprinting Token #${lastIssuedToken} on thermal printer...`)}
                className="underline text-[11px] font-mono hover:text-white"
              >
                Reprint Slip
              </button>
            </div>
          )}
        </div>

        {/* Right 2 Columns: Search & Active Queue Roster */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search bar */}
          <div className="relative flex items-center">
            <Search size={18} className="absolute left-3.5 text-neutral-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Patient Name, Phone or Token #..."
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-neutral-900 border border-neutral-800 text-white text-sm focus:outline-none focus:border-teal-500"
            />
          </div>

          {/* Patient Roster Table */}
          <div className="rounded-3xl bg-neutral-900/90 border border-neutral-800 overflow-hidden">
            <div className="px-5 py-3 border-b border-neutral-800 flex justify-between items-center text-xs">
              <span className="font-bold text-white uppercase tracking-wider">
                Active Patients in OPD Pipeline ({filteredItems.length})
              </span>
              <span className="text-neutral-400 font-mono">Sorted by Clinical Acuity</span>
            </div>

            <div className="divide-y divide-neutral-800/60 max-h-[420px] overflow-y-auto">
              {filteredItems.map((item) => (
                <div
                  key={item.tokenNumber}
                  className="px-5 py-3.5 flex items-center justify-between hover:bg-neutral-800/40 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-xl font-heading font-black text-white font-mono w-12">
                      #{item.tokenNumber}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{item.name}</span>
                        <span className="text-xs text-neutral-400">
                          ({item.age} Y / {item.sex})
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-0.5 line-clamp-1">
                        {item.chiefComplaint}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <TriageBadge tier={item.tier} size="sm" />
                    <button
                      type="button"
                      onClick={() => alert(`Reprinting Token #${item.tokenNumber}`)}
                      className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors"
                      title="Reprint Token Slip"
                    >
                      <Printer size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FrontDeskKiosk;
