import React, { useState, useEffect } from 'react';
import { QueueItem } from '../../types';
import { HeartPulse, WifiOff, Siren, Clock, ArrowRight, ArrowUpRight, Bell, Volume2 } from 'lucide-react';
import { clinicalStore } from '../../services/clinicalStore';

interface NurseQueueBoardProps {
  onOpenVitalsModal: (patient: QueueItem) => void;
  onSelectPatientForDoctor: (tokenNumber: number) => void;
}

export const NurseQueueBoard: React.FC<NurseQueueBoardProps> = ({
  onOpenVitalsModal,
  onSelectPatientForDoctor,
}) => {
  // Live Queue State from real-time synchronization store
  const [queue, setQueue] = useState<QueueItem[]>(() => clinicalStore.getQueue());
  const [liveAlert, setLiveAlert] = useState<{
    tokenNumber: number;
    patientName: string;
    rule: string;
  } | null>(null);

  // Subscribe to real-time events across tabs/windows
  useEffect(() => {
    const unsubscribe = clinicalStore.subscribe((event) => {
      setQueue(clinicalStore.getQueue());
      if (event.type === 'RED_FLAG_ALERT') {
        setLiveAlert({
          tokenNumber: event.payload.tokenNumber,
          patientName: event.payload.patientName,
          rule: event.payload.rule,
        });
        // Auto-dismiss alert banner after 12 seconds
        setTimeout(() => setLiveAlert(null), 12000);
      }
    });
    return unsubscribe;
  }, []);

  const tierBadge = (tier: string) => {
    const t = tier.toUpperCase();
    switch (t) {
      case 'RED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D92D20] text-white text-[11px] font-bold shadow-xs">
            <Siren size={11} className="animate-pulse" />
            <span>Red • Immediate</span>
          </span>
        );
      case 'ORANGE':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white text-[11px] font-bold shadow-xs">
            <span>Orange • Very urgent</span>
          </span>
        );
      case 'YELLOW':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF3E8] border border-[#FDBA74] text-[#80500C] text-[11px] font-bold">
            <Clock size={11} />
            <span>Yellow • Urgent</span>
          </span>
        );
      case 'GREEN':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] text-[#28665C] text-[11px] font-bold">
            <span>Green • Standard</span>
          </span>
        );
    }
  };

  const handleRowClick = (patient: QueueItem) => {
    onOpenVitalsModal(patient);
  };

  const handleCallPatient = (e: React.MouseEvent, tokenNumber: number) => {
    e.stopPropagation();
    clinicalStore.callPatient(tokenNumber, 'Room 3');
    alert(`Calling Token #${tokenNumber} to Room 3. Broadcast sent to patient app.`);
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
          onClick={() => {
            const targetPatient = queue.find(q => q.tokenNumber === 24) || queue[0];
            if (targetPatient) handleRowClick(targetPatient);
          }}
          className="h-11 px-5 rounded-xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-sm shadow-sm flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <HeartPulse size={16} />
          <span>Enter vitals</span>
        </button>
      </div>

      {/* Emergency Live Alert Banner */}
      {liveAlert && (
        <div className="p-4 rounded-2xl bg-[#D92D20] text-white flex items-center justify-between shadow-lg animate-pulse">
          <div className="flex items-center gap-3">
            <Siren size={22} className="animate-spin" />
            <div>
              <p className="font-bold text-sm">
                EMERGENCY RED FLAG INCOMING: Token #{liveAlert.tokenNumber} ({liveAlert.patientName})
              </p>
              <p className="text-xs text-red-100">
                {liveAlert.rule} • Immediate nurse assessment required at Counter 1
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLiveAlert(null)}
            className="px-3.5 py-1.5 rounded-xl bg-white text-[#D92D20] text-xs font-bold hover:bg-slate-100 transition-colors shadow-xs"
          >
            Acknowledge
          </button>
        </div>
      )}

      {/* Connection Fallback Banner */}
      <div className="p-3.5 rounded-2xl bg-[#FFF1EF] border border-[#FDA29B] flex items-center justify-between text-xs text-[#A01D1D] font-medium">
        <div className="flex items-center gap-2">
          <WifiOff size={16} />
          <span>Real-time clinical sync active • BroadcastChannel live bus</span>
        </div>
        <span className="font-mono text-[#A01D1D]/80">Connected to Patient Kiosk</span>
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
              {queue.map((p) => {
                const isUrgent = p.tier === 'RED';
                return (
                  <tr
                    key={p.tokenNumber}
                    onClick={() => handleRowClick(p)}
                    className={`cursor-pointer transition-colors ${
                      isUrgent
                        ? 'bg-[#FFF8F8] hover:bg-[#FFF0F0]'
                        : 'hover:bg-[#F6F7F3]'
                    }`}
                  >
                    <td className="py-4 px-5 font-mono font-bold text-[#203B38]">
                      GM-{p.tokenNumber.toString().padStart(3, '0')}
                    </td>
                    <td className="py-4 px-5">
                      <p className="font-bold text-[#203B38] text-[13px]">{p.name}</p>
                      <p className="text-[11px] text-[#657671]">{p.age} years • {p.sex}</p>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {tierBadge(p.tier)}
                    </td>
                    <td className="py-4 px-5">
                      <p className="font-medium text-[#203B38]">{p.chiefComplaint}</p>
                      <p className="text-[11px] text-[#28665C] font-semibold hover:underline">
                        {p.ruleId} ↗
                      </p>
                    </td>
                    <td className="py-4 px-4 font-mono whitespace-nowrap">
                      <span className={p.isOverdue ? 'font-bold text-[#A01D1D]' : 'font-medium text-[#203B38]'}>
                        {p.waitMinutes} min
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={(e) => handleCallPatient(e, p.tokenNumber)}
                          className="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 border border-teal-600/30 text-teal-800 text-[11px] font-bold transition-colors"
                          title="Call to Room 3"
                        >
                          Call →
                        </button>
                        <span className="font-bold text-[#28665C] hover:underline">
                          {p.vitalsLogged ? 'Vitals logged' : 'Enter vitals →'}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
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
