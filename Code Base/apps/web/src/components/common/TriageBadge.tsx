import React from 'react';
import { TriageTier } from '../../types';
import { AlertOctagon, AlertTriangle, Clock, CheckCircle2 } from 'lucide-react';

/**
 * Props for TriageBadge component.
 * Supports multiple sizing, interactive animations, and optional clinical metadata displays.
 */
interface TriageBadgeProps {
  tier: TriageTier;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  pulse?: boolean;
  score?: number;
  className?: string;
}

/**
 * TriageBadge Component (Color-Blind Safe)
 * 
 * Clinical Safety Rule:
 * In accordance with WHO/MTS guidelines and accessibility standards, triage tier MUST NOT
 * rely on color alone. Every badge incorporates:
 * 1. Semantic Color (Red / Orange / Yellow / Green)
 * 2. Distinct Icon Geometry:
 *    - RED: Octagon (Stop / Critical)
 *    - ORANGE: Warning Triangle (Urgent hazard)
 *    - YELLOW: Clock / Timer (Prompt observation needed)
 *    - GREEN: Check Circle (Stable / Routine)
 * 3. High-Contrast Border and explicit Text Label
 * 4. Distinct tactile text indicator for screen readers (aria-label)
 */
export const TriageBadge: React.FC<TriageBadgeProps> = ({
  tier,
  size = 'md',
  showLabel = true,
  pulse = false,
  score,
  className = '',
}) => {
  // Mapping configuration for visual and accessibility indicators
  const config = {
    RED: {
      label: 'RED (Immediate)',
      shortLabel: 'RED',
      icon: AlertOctagon,
      bg: 'bg-red-500/15',
      text: 'text-red-400',
      border: 'border-red-500/40',
      glow: 'shadow-[0_0_15px_rgba(239,68,68,0.35)]',
      dotColor: 'bg-red-500',
      ariaDescription: 'Tier 1 Red: Life-threatening emergency, immediate doctor attention required.',
    },
    ORANGE: {
      label: 'ORANGE (Very Urgent)',
      shortLabel: 'ORANGE',
      icon: AlertTriangle,
      bg: 'bg-orange-500/15',
      text: 'text-orange-400',
      border: 'border-orange-500/40',
      glow: 'shadow-[0_0_15px_rgba(249,115,22,0.3)]',
      dotColor: 'bg-orange-500',
      ariaDescription: 'Tier 2 Orange: Very urgent condition, doctor attention within 10 minutes.',
    },
    YELLOW: {
      label: 'YELLOW (Urgent)',
      shortLabel: 'YELLOW',
      icon: Clock,
      bg: 'bg-amber-500/15',
      text: 'text-amber-400',
      border: 'border-amber-500/40',
      glow: 'shadow-[0_0_12px_rgba(245,158,11,0.25)]',
      dotColor: 'bg-amber-400',
      ariaDescription: 'Tier 3 Yellow: Urgent condition, doctor attention within 60 minutes.',
    },
    GREEN: {
      label: 'GREEN (Standard)',
      shortLabel: 'GREEN',
      icon: CheckCircle2,
      bg: 'bg-emerald-500/15',
      text: 'text-emerald-400',
      border: 'border-emerald-500/40',
      glow: '',
      dotColor: 'bg-emerald-500',
      ariaDescription: 'Tier 4 Green: Non-urgent / routine care.',
    },
  }[tier];

  const Icon = config.icon;

  // Size variations
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1.5 font-medium',
    md: 'text-sm px-3 py-1 gap-2 font-semibold',
    lg: 'text-base px-4 py-2 gap-2.5 font-bold',
  }[size];

  const iconSizes = {
    sm: 13,
    md: 16,
    lg: 20,
  }[size];

  return (
    <span
      role="status"
      aria-label={config.ariaDescription}
      className={`inline-flex items-center rounded-full border transition-all duration-200 select-none ${
        config.bg
      } ${config.text} ${config.border} ${pulse ? 'animate-pulse' : ''} ${
        config.glow
      } ${sizeClasses} ${className}`}
    >
      {/* Pulsing indicator dot for high-acuity tiers */}
      {(tier === 'RED' || tier === 'ORANGE') && (
        <span className="relative flex h-2 w-2">
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${config.dotColor}`}
          />
          <span
            className={`relative inline-flex rounded-full h-2 w-2 ${config.dotColor}`}
          />
        </span>
      )}

      {/* Distinct Shape Icon */}
      <Icon size={iconSizes} className="shrink-0" strokeWidth={2.5} />

      {/* Readable text label */}
      {showLabel && (
        <span className="tracking-wide">
          {size === 'sm' ? config.shortLabel : config.label}
        </span>
      )}

      {/* Optional priority score badge */}
      {score !== undefined && (
        <span className="ml-1 text-[10px] font-mono opacity-80 bg-black/30 px-1.5 py-0.5 rounded border border-white/10">
          Score: {score}
        </span>
      )}
    </span>
  );
};

export default TriageBadge;
