import React, { useState } from 'react';
import { Search, Printer, UserPlus, Barcode, CheckCircle2, Building2 } from 'lucide-react';
import { MOCK_QUEUE_ITEMS } from '../../data/mockData';
import { TriageBadge } from '../common/TriageBadge';

interface FrontDeskKioskProps {
  onIssueToken: (patientName: string, phone: string, reason: string) => void;
}

/**
 * Front Desk & Volunteer Walk-In Terminal (Screen 18)
 * 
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
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 select-none">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <Building2 className="text-teal-700" size={26} />
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Front Desk Walk-In Terminal
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
            Manual Registration, Assisted Intake & Token Reprint Station
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2.5 px-3.5 rounded-2xl bg-white border border-slate-200 flex items-center gap-2 shadow-xs">
            <Barcode size={20} className="text-teal-700" />
            <span className="text-xs font-mono font-bold text-slate-700">Scanner Ready</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Assisted Rapid Registration Form */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 text-teal-800 font-bold text-sm">
            <UserPlus size={18} className="text-teal-700" />
            <span>Fast Walk-In Registration (15s)</span>
          </div>

          <form onSubmit={handleCreateToken} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Patient Name
              </label>
              <input
                type="text"
                value={walkinName}
                onChange={(e) => setWalkinName(e.target.value)}
                placeholder="Full name or 'Unknown / Unconscious'"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 shadow-xs"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Mobile Phone / Attendant Phone
              </label>
              <input
                type="tel"
                value={walkinPhone}
                onChange={(e) => setWalkinPhone(e.target.value)}
                placeholder="10-digit number"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 font-mono focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 shadow-xs"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Primary Reason / Visible Distress
              </label>
              <textarea
                value={walkinReason}
                onChange={(e) => setWalkinReason(e.target.value)}
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 resize-none shadow-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-bold text-sm shadow-md shadow-teal-700/20 flex items-center justify-center gap-2 transition-all"
            >
              <Printer size={18} />
              <span>Print Thermal OPD Slip</span>
            </button>
          </form>

          {/* Last Issued Receipt Feedback */}
          {lastIssuedToken && (
            <div className="p-3.5 rounded-2xl bg-teal-50 border border-teal-200 text-teal-900 text-xs flex items-center justify-between shadow-xs">
              <span className="flex items-center gap-1.5 font-bold">
                <CheckCircle2 size={16} className="text-teal-700" /> Token #{lastIssuedToken} Minted!
              </span>
              <button
                type="button"
                onClick={() => alert(`Reprinting Token #${lastIssuedToken} on thermal printer...`)}
                className="underline text-xs font-bold text-teal-800 hover:text-teal-950"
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
            <Search size={18} className="absolute left-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Patient Name, Phone or Token #..."
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 shadow-xs"
            />
          </div>

          {/* Patient Roster Table */}
          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex justify-between items-center text-xs">
              <span className="font-bold text-slate-900 uppercase tracking-wider">
                Active Patients in OPD Pipeline ({filteredItems.length})
              </span>
              <span className="text-slate-500 font-mono font-medium">Sorted by Clinical Acuity</span>
            </div>

            <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
              {filteredItems.map((item) => (
                <div
                  key={item.tokenNumber}
                  className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-xl font-mono font-black text-slate-900 w-12">
                      #{item.tokenNumber}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{item.name}</span>
                        <span className="text-xs text-slate-500">
                          ({item.age} Y / {item.sex})
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                        {item.chiefComplaint}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <TriageBadge tier={item.tier} size="sm" />
                    <button
                      type="button"
                      onClick={() => alert(`Reprinting Token #${item.tokenNumber}`)}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                      title="Reprint Token Slip"
                    >
                      <Printer size={16} />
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
