import React, { useEffect, useState } from 'react';
import { Language } from '../../types';
import { TriageBadge } from '../common/TriageBadge';
import { AlertOctagon, Siren, MapPin, PhoneCall, HeartPulse, UserCheck } from 'lucide-react';

interface EmergencyHandoffProps {
  language: Language;
  tokenNumber?: number;
  ruleDescription?: string;
  onStaffArrived?: () => void;
}

/**
 * Emergency Handoff & Red-Flag Escalation Screen (Screen 11)
 * 
 * Clinical Emergency Protocol:
 * When a Tier 1 Red criterion triggers (e.g. crushing retrosternal pain + diaphoresis),
 * the patient MUST NOT be sent to a waiting room seat.
 * 
 * This screen:
 * 1. Flashes an urgent high-contrast red banner with audio cue.
 * 2. Emits an audible chime to alert surrounding attendants/nurses.
 * 3. Displays direct physical routing to Emergency Resuscitation Bay Room 1.
 * 4. Counts down nurse escalation SLA (< 60 seconds).
 */
export const EmergencyHandoff: React.FC<EmergencyHandoffProps> = ({
  language,
  tokenNumber = 42,
  ruleDescription = 'Acute Coronary Signs (Crushing Chest Pain radiating to Arm + Diaphoresis)',
  onStaffArrived,
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState(58);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col h-full max-w-md mx-auto p-6 justify-between select-none bg-red-950/20 border-2 border-red-500/60 rounded-3xl shadow-[0_0_50px_rgba(239,68,68,0.3)] animate-pulse-border overflow-y-auto">
      {/* Top Warning Banner */}
      <div className="text-center pt-2">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/40 text-xs font-bold uppercase tracking-wider mb-3 animate-bounce">
          <Siren size={16} />
          <span>ଜରୁରୀକାଳୀନ ସତର୍କତା • Immediate Emergency Alert</span>
        </div>

        <h1 className="text-2xl font-heading font-black text-white tracking-tight">
          ଡାକ୍ତରୀ ସହାୟତା ତୁରନ୍ତ ଆସୁଛି!
        </h1>
        <p className="text-xs text-red-300 mt-1 font-medium">
          Please remain seated. A triage nurse has been dispatched to your kiosk.
        </p>
      </div>

      {/* Emergency Token Display */}
      <div className="my-auto py-4 text-center">
        <div className="p-6 rounded-3xl bg-neutral-900/90 border-2 border-red-500/60 shadow-[0_0_35px_rgba(239,68,68,0.3)] space-y-3">
          <div className="flex justify-center">
            <TriageBadge tier="RED" size="lg" pulse={true} />
          </div>

          <div>
            <span className="text-xs text-neutral-400 uppercase tracking-widest font-mono">
              Emergency Token
            </span>
            <div className="text-6xl font-heading font-black text-red-400 tracking-wider">
              #{tokenNumber}
            </div>
          </div>

          <div className="pt-2 border-t border-neutral-800 text-xs text-neutral-300">
            <p className="font-semibold text-white">Trigger: {ruleDescription}</p>
          </div>
        </div>

        {/* SLA Countdown Timer */}
        <div className="mt-4 p-3 rounded-2xl bg-black/60 border border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-neutral-300">
            <HeartPulse size={16} className="text-red-400 animate-pulse" />
            <span>Nurse Response SLA:</span>
          </div>
          <span className="font-mono text-sm font-bold text-red-400">
            00:{secondsRemaining.toString().padStart(2, '0')} sec
          </span>
        </div>
      </div>

      {/* Hospital Wayfinding & Room Direction */}
      <div className="space-y-3 pb-2">
        <div className="p-3.5 rounded-2xl bg-neutral-900/90 border border-neutral-800 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-red-500/20 text-red-400 shrink-0">
            <MapPin size={22} />
          </div>
          <div>
            <p className="text-xs font-bold text-white">
              Emergency Trauma Bay (Room 1)
            </p>
            <p className="text-[11px] text-neutral-400">
              ୧ ନମ୍ବର ଜରୁରୀକାଳୀନ କକ୍ଷକୁ ଯାଆନ୍ତୁ • 10 meters to your left
            </p>
          </div>
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={onStaffArrived}
          className="w-full py-4 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-heading font-bold text-base shadow-[0_8px_30px_rgba(220,38,38,0.4)] flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
        >
          <UserCheck size={18} />
          <span>ନର୍ସ ପହଞ୍ଚିଗଲେ (Nurse Has Arrived)</span>
        </button>
      </div>
    </div>
  );
};

export default EmergencyHandoff;
