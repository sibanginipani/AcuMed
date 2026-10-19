import React from 'react';
import { Language, TriageTier } from '../../types';
import { TriageBadge } from '../common/TriageBadge';
import { Clock, Users, Bell, AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';

interface PatientQueueStatusProps {
  language: Language;
  tokenNumber: number;
  tier: TriageTier;
  estimatedWaitMinutes: number;
  currentCallingToken?: number;
  onConditionDeteriorated?: () => void;
  onOpenWallet?: () => void;
}

/**
 * Patient Live Queue Status Screen (Screen 13)
 * 
 * Operational Transparency & Dynamic Waiting:
 * Waiting in an overcrowded OPD creates severe patient anxiety. AcuMed provides transparent,
 * live queue positioning with:
 * 1. Token acuity badge (Color-blind safe).
 * 2. Current token being examined in consultation rooms.
 * 3. Real-time estimated wait time.
 * 4. Critical "Condition Deteriorating" red-button allowing patients who feel worse to
 *    trigger an immediate nurse reassessment.
 */
export const PatientQueueStatus: React.FC<PatientQueueStatusProps> = ({
  language,
  tokenNumber = 42,
  tier = 'RED',
  estimatedWaitMinutes = 2,
  currentCallingToken = 41,
  onConditionDeteriorated,
  onOpenWallet,
}) => {
  return (
    <div className="flex flex-col h-full max-w-md mx-auto p-6 justify-between select-none overflow-y-auto">
      {/* Top Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            Live Queue Sync
          </span>
          <span className="text-xs font-mono text-neutral-500">Kiosk #01</span>
        </div>

        <h2 className="text-xl font-heading font-bold text-white tracking-tight">
          ଧାଡ଼ି ସ୍ଥିତି (Live Queue Status)
        </h2>
        <p className="text-xs text-neutral-400 mt-0.5">
          Keep your token slip safe • You will be called by audio chime
        </p>
      </div>

      {/* Main Token Acuity Card */}
      <div className="my-auto py-3 space-y-4">
        <div className="p-6 rounded-3xl bg-neutral-900/90 border border-neutral-800 text-center space-y-3 shadow-xl">
          <div className="flex justify-center">
            <TriageBadge tier={tier} size="md" pulse={tier === 'RED' || tier === 'ORANGE'} />
          </div>

          <div>
            <span className="text-xs text-neutral-400 uppercase tracking-widest font-mono">
              Your OPD Token
            </span>
            <div className="text-6xl font-heading font-black text-white tracking-wider">
              #{tokenNumber}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-neutral-800 text-left">
            <div className="p-3 rounded-2xl bg-black/40 border border-white/5">
              <span className="text-[10px] text-neutral-400 block font-medium">Currently Serving</span>
              <span className="text-lg font-bold text-teal-400 font-mono">
                Token #{currentCallingToken}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-black/40 border border-white/5">
              <span className="text-[10px] text-neutral-400 block font-medium">Est. Wait Time</span>
              <span className="text-lg font-bold text-white font-mono">
                ~{estimatedWaitMinutes} mins
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Deterioration Escalation Button */}
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
            <AlertTriangle size={15} />
            <span>ଅଧିକ ଅସୁସ୍ଥ ଅନୁଭବ କରୁଛନ୍ତି କି?</span>
          </div>
          <p className="text-[11px] text-neutral-300 leading-relaxed">
            If your symptoms are worsening while waiting, tap below to request immediate nurse vital re-check.
          </p>
          <button
            type="button"
            onClick={onConditionDeteriorated}
            className="w-full py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold border border-amber-500/40 transition-colors"
          >
            ମୋର ଅବସ୍ଥା ବିଗିଡ଼ି ଯାଉଛି (Condition Deteriorating)
          </button>
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="space-y-2.5 pb-2">
        {onOpenWallet && (
          <button
            type="button"
            onClick={onOpenWallet}
            className="w-full py-3.5 rounded-2xl bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 font-bold text-sm border border-teal-500/40 flex items-center justify-center gap-2 transition-colors"
          >
            <span>ରୋଗୀ ୱାଲେଟ୍ ଦେଖନ୍ତୁ / Patient Health Wallet</span>
            <ArrowRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

export default PatientQueueStatus;
