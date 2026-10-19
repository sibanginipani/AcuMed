import React from 'react';
import { QueueItem } from '../../types';
import { HeartPulse, WifiOff, Siren, Clock, ArrowRight, ArrowUpRight } from 'lucide-react';

interface NurseQueueBoardProps {
  onOpenVitalsModal: (patient: QueueItem) => void;
  onSelectPatientForDoctor: (tokenNumber: number) => void;
}

export const NurseQueueBoard: React.FC<NurseQueueBoardProps> = ({
  onOpenVitalsModal,
  onSelectPatientForDoctor,
}) => {
  const patients: {
    token: string;
    tokenNumber: number;
    name: string;
    age: number;
    tier: 'Red' | 'Orange' | 'Yellow' | 'Green';
    note: string;
    provenance: string;
    wait: string;
    isOverdue?: boolean;
    actionLabel: string;
    isUrgentRow?: boolean;
  }[] = [
    {
      token: 'GM-024',
      tokenNumber: 24,
      name: 'Anil Pradhan',
      age: 58,
      tier: 'Red',
      note: 'Chest pain → left arm + sweating',
      provenance: 'RF_ACS_01 · F01, F02 ↗',
      wait: '2 min',
      actionLabel: 'Acknowledge →',
      isUrgentRow: true,
    },
    {
      token: 'GM-019',
      tokenNumber: 19,
      name: 'Meera Sahu',
      age: 46,
      tier: 'Orange',
      note: 'Breathless at rest',
      provenance: 'View source ↗',
      wait: '18 min',
      isOverdue: true,
      actionLabel: 'Overdue →',
    },
    {
      token: 'GM-021',
      tokenNumber: 21,
      name: 'Demo patient C',
      age: 31,
      tier: 'Orange',
      note: 'Manual triage needed · engine unavailable',
      provenance: 'Fail-safe · human review required',
      wait: '8 min',
      actionLabel: 'Review →',
    },
    {
      token: 'GM-012',
      tokenNumber: 12,
      name: 'Demo patient D',
      age: 62,
      tier: 'Yellow',
      note: 'Other complaint · nurse review',
      provenance: 'View source ↗',
      wait: '64 min',
      isOverdue: true,
      actionLabel: 'Overdue →',
    },
    {
      token: 'GM-022',
      tokenNumber: 22,
      name: 'Demo patient E',
      age: 28,
      tier: 'Yellow',
      note: 'Fever & cough',
      provenance: 'View source ↗',
      wait: '12 min',
      actionLabel: 'Waiting →',
    },
    {
      token: 'GM-023',
      tokenNumber: 23,
      name: 'Demo patient F',
      age: 40,
      tier: 'Green',
      note: 'Completed intake · no rule fired',
      provenance: 'View source ↗',
      wait: '9 min',
      actionLabel: 'Waiting →',
    },
  ];

  const tierBadge = (tier: string) => {
    switch (tier) {
      case 'Red':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D92D20] text-white text-[11px] font-bold shadow-xs">
            <Siren size={11} className="animate-pulse" />
            <span>Red</span>
          </span>
        );
      case 'Orange':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white text-[11px] font-bold shadow-xs">
            <span>Orange</span>
          </span>
        );
      case 'Yellow':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF3E8] border border-[#FDBA74] text-[#80500C] text-[11px] font-bold">
            <Clock size={11} />
            <span>Yellow</span>
          </span>
        );
      case 'Green':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] text-[#28665C] text-[11px] font-bold">
            <span>Green</span>
          </span>
        );
    }
  };

  const handleRowClick = (tokenNum: number) => {
    onOpenVitalsModal({
      tokenNumber: tokenNum,
      patientId: `MED-GM-${tokenNum}`,
      name: tokenNum === 24 ? 'Anil Pradhan' : tokenNum === 19 ? 'Meera Sahu' : `Demo patient ${tokenNum}`,
      age: 58,
      sex: 'M',
      chiefComplaint: 'Chest pain',
      tier: tokenNum === 24 ? 'RED' : tokenNum === 19 ? 'ORANGE' : 'YELLOW',
      waitMinutes: 2,
      arrivedTime: '10:20',
      vitalsLogged: false,
      ruleId: 'RF_ACS_01',
      ruleDescription: 'Acute coronary signs',
      score: 1,
      isOverdue: false,
    });
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Page Title & Enter Vitals CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#203B38] tracking-tight">
            Every patient, in clear view.
          </h1>
          <p className="text-sm text-[#657671] mt-1 font-medium">
            General medicine • Morning shift • 6 synthetic patients
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleRowClick(24)}
          className="h-11 px-5 rounded-xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-sm shadow-sm flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <HeartPulse size={16} />
          <span>Enter vitals</span>
        </button>
      </div>

      {/* Connection Fallback Banner */}
      <div className="p-3.5 rounded-2xl bg-[#FFF1EF] border border-[#FDA29B] flex items-center justify-between text-xs text-[#A01D1D] font-medium">
        <div className="flex items-center gap-2">
          <WifiOff size={16} />
          <span>Live connection lost • Polling fallback every 5s</span>
        </div>
        <span className="font-mono text-[#A01D1D]/80">Demo snapshot • polled 10:32:00 IST</span>
      </div>

      {/* Queue Table */}
      <div className="bg-white rounded-3xl border border-[#DCE5DE] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DCE5DE] bg-[#F6F7F3] text-[11px] font-bold text-[#657671] uppercase tracking-wider">
                <th className="py-3 px-5">Token</th>
                <th className="py-3 px-5">Patient</th>
                <th className="py-3 px-4">Urgency tier</th>
                <th className="py-3 px-5">Clinical note & provenance</th>
                <th className="py-3 px-4">Wait time</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F6F7F3] text-xs">
              {patients.map((p) => (
                <tr
                  key={p.token}
                  onClick={() => handleRowClick(p.tokenNumber)}
                  className={`cursor-pointer transition-colors ${
                    p.isUrgentRow
                      ? 'bg-[#FFF8F8] hover:bg-[#FFF0F0]'
                      : 'hover:bg-[#F6F7F3]'
                  }`}
                >
                  <td className="py-4 px-5 font-mono font-bold text-[#203B38]">
                    {p.token}
                  </td>
                  <td className="py-4 px-5">
                    <p className="font-bold text-[#203B38] text-[13px]">{p.name}</p>
                    <p className="text-[11px] text-[#657671]">{p.age} years</p>
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    {tierBadge(p.tier)}
                  </td>
                  <td className="py-4 px-5">
                    <p className="font-medium text-[#203B38]">{p.note}</p>
                    <p className="text-[11px] text-[#28665C] font-semibold hover:underline">
                      {p.provenance}
                    </p>
                  </td>
                  <td className="py-4 px-4 font-mono whitespace-nowrap">
                    <span className={p.isOverdue ? 'font-bold text-[#A01D1D]' : 'font-medium text-[#203B38]'}>
                      {p.wait}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    <span className="font-bold text-[#28665C] hover:underline">
                      {p.actionLabel}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Safety Footnotes */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#657671]">
        <span>Review targets are suggested demo targets, pending hospital approval — not guarantees.</span>
        <span>Every override needs a reason. Software never lowers urgency.</span>
      </div>
    </div>
  );
};

export default NurseQueueBoard;
