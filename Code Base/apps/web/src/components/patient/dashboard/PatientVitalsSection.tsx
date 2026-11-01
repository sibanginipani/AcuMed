import React from 'react';
import { Activity, Droplet, Heart, CircleDot } from 'lucide-react';
import { VitalStatisticCard } from './VitalStatisticCard';

interface PatientVitalsSectionProps {
  bpSystolic?: number;
  bpDiastolic?: number;
  heartRate?: number;
  glucose?: number;
  spo2?: number;
  isLiveSyncActive?: boolean;
  onOpenLogReading?: () => void;
}

/**
 * Patient Vitals & Telemetry Section
 * Matches Section 8 and reference image:
 * - Header: Pulse icon + "Patient Vitals & Telemetry" + "Live Sync" badge with green glowing dot
 * - 4-card responsive grid: Blood Pressure, Heart Rate, Glucose Level, Oxygen Saturation
 */
export const PatientVitalsSection: React.FC<PatientVitalsSectionProps> = ({
  bpSystolic = 128,
  bpDiastolic = 82,
  heartRate = 74,
  glucose = 142,
  spo2 = 98,
  isLiveSyncActive = true,
  onOpenLogReading,
}) => {
  return (
    <div className="w-full space-y-3">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity size={18} className="text-[#1688E8]" />
          <h3 className="text-sm sm:text-base font-bold text-[#101D3A] tracking-tight">
            Patient Vitals & Telemetry
          </h3>
        </div>

        {/* Live Sync Indicator */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#DDF6E9] text-[#24A765] text-xs font-bold border border-[#C6EFD9]">
          <span className="relative flex h-2 w-2">
            {isLiveSyncActive && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#24A765] opacity-75" />
            )}
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#24A765]" />
          </span>
          <span>Live Sync</span>
        </div>
      </div>

      {/* 4 Vitals Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {/* 1. Blood Pressure */}
        <VitalStatisticCard
          icon={<Droplet size={14} className="text-[#1688E8]" />}
          label="Blood Status (BP)"
          reading={`${bpSystolic}/${bpDiastolic}`}
          unit="mmHg"
          status="Normal"
          statusType="normal"
          visualizationType="bp-bars"
          onClick={onOpenLogReading}
        />

        {/* 2. Heart Rate */}
        <VitalStatisticCard
          icon={<Heart size={14} className="text-[#D94B50]" />}
          label="Heart Rate"
          reading={`${heartRate}`}
          unit="BPM"
          status="Steady"
          statusType="steady"
          visualizationType="ecg-line"
          onClick={onOpenLogReading}
        />

        {/* 3. Glucose Level */}
        <VitalStatisticCard
          icon={<Droplet size={14} className="text-[#1688E8]" />}
          label="Glucose Level (GRBS)"
          reading={`${glucose}`}
          unit="mg/dL"
          status="Elevated"
          statusType="elevated"
          visualizationType="glucose-bars"
          onClick={onOpenLogReading}
        />

        {/* 4. Oxygen Saturation */}
        <VitalStatisticCard
          icon={<CircleDot size={14} className="text-[#1688E8]" />}
          label="Oxygen Saturation"
          reading={`${spo2}%`}
          status="Optimal"
          statusType="optimal"
          visualizationType="wave-line"
          onClick={onOpenLogReading}
        />
      </div>
    </div>
  );
};

