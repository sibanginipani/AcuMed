import React, { useEffect, useState } from 'react';
import { Language, TRANSLATIONS } from '../../data/translations';
import { TriageBadge } from '../common/TriageBadge';
import { Siren, MapPin, HeartPulse, UserCheck } from 'lucide-react';

interface EmergencyHandoffProps {
  language: Language;
  tokenNumber?: number;
  ruleDescription?: string;
  onStaffArrived?: () => void;
}

/**
 * Emergency Handoff & Red-Flag Escalation Screen (Screen 11) - Responsive Civic Layout
 */
export const EmergencyHandoff: React.FC<EmergencyHandoffProps> = ({
  language,
  tokenNumber = 42,
  ruleDescription,
  onStaffArrived,
}) => {
  const t = TRANSLATIONS[language];
  const [secondsRemaining, setSecondsRemaining] = useState(58);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col justify-between select-none max-w-5xl mx-auto p-4 sm:p-6 md:p-8 space-y-6 bg-red-50/70 border-2 border-red-500 rounded-3xl shadow-xl shadow-red-500/10">
      {/* Top Warning Banner */}
      <div className="text-center pt-2">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-100 text-red-800 border border-red-300 text-xs sm:text-sm font-bold uppercase tracking-wider mb-3 shadow-xs animate-bounce">
          <Siren size={18} className="text-red-600" />
          <span>{t.emergency.badge}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-heading font-black text-red-950 tracking-tight">
          {t.emergency.title}
        </h1>
        <p className="text-sm sm:text-base text-red-800 font-bold mt-2">
          {t.emergency.subtitle}
        </p>
      </div>

      {/* Emergency Content (2 Columns on Desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-2">
        {/* Left Column: Emergency Token Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-red-400 shadow-md text-center space-y-4">
          <div className="flex justify-center">
            <TriageBadge tier="RED" size="lg" pulse={true} />
          </div>

          <div>
            <span className="text-xs text-slate-500 uppercase tracking-widest font-bold">
              {t.emergency.tokenLabel}
            </span>
            <div className="text-6xl sm:text-7xl font-mono font-black text-red-600 tracking-wider mt-1">
              #{tokenNumber}
            </div>
          </div>

          {ruleDescription && (
            <div className="pt-3 border-t border-slate-100 text-xs sm:text-sm text-slate-700">
              <p className="font-semibold">{ruleDescription}</p>
            </div>
          )}
        </div>

        {/* Right Column: SLA Timer & Room Direction */}
        <div className="space-y-4 flex flex-col justify-between">
          {/* SLA Countdown Timer */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-red-200 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-sm sm:text-base text-slate-800 font-bold">
              <HeartPulse size={22} className="text-red-600 animate-pulse" />
              <span>{t.emergency.slaLabel}</span>
            </div>
            <span className="font-mono text-lg sm:text-xl font-black text-red-600 bg-red-50 px-4 py-1.5 rounded-2xl border border-red-200">
              00:{secondsRemaining.toString().padStart(2, '0')}
            </span>
          </div>

          {/* Hospital Wayfinding & Room Direction */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-red-200 shadow-sm flex items-center gap-4">
            <div className="p-3.5 rounded-2xl bg-red-100 text-red-700 shrink-0">
              <MapPin size={28} />
            </div>
            <div>
              <p className="text-base sm:text-lg font-bold text-slate-900">
                {t.emergency.roomTitle}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
                {t.emergency.roomDesc}
              </p>
            </div>
          </div>

          {/* Action Button */}
          <button
            type="button"
            onClick={onStaffArrived}
            className="w-full py-4 sm:py-5 px-6 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-heading font-bold text-base sm:text-lg shadow-lg shadow-red-700/25 flex items-center justify-center gap-2.5 transition-all active:scale-[0.99]"
          >
            <UserCheck size={22} />
            <span>{t.emergency.arrivedBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmergencyHandoff;
