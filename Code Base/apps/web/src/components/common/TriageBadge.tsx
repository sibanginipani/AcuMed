import React from 'react';
import { TriageTier } from '../../types';
import { AlertOctagon, AlertTriangle, Clock, CheckCircle2 } from 'lucide-react';

interface TriageBadgeProps {
  tier: TriageTier;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  pulse?: boolean;
  score?: number;
  className?: string;
}

/**
 * TriageBadge Component (Color-Blind Safe, Clean Civic Healthcare Style)
 * 
 * Clinical & Accessibility Guarantee:
 * Every badge combines:
 * 1. High-contrast semantic color (Red, Orange, Amber/Yellow, Green)
 * 2. Distinct geometric icon (Octagon, Triangle, Clock, Circle)
 * 3. Explicit text label and clear border
 * 4. High accessibility ratio (WCAG AAA)
 */
export const TriageBadge: React.FC<TriageBadgeProps> = ({
  tier,
  size = 'md',
  showLabel = true,
  pulse = false,
  score,
  className = '',
}) => {
  const config = {
    RED: {
      label: 'RED (Immediate)',
      shortLabel: 'RED',
      icon: AlertOctagon,
      bg: 'bg-red-50',
      text: 'text-red-700',
      border: 'border-red-300',
      dotColor: 'bg-red-600',
      ringColor: 'ring-red-400',
      ariaDescription: 'Tier 1 Red: Life-threatening emergency, immediate doctor attention required.',
    },
    ORANGE: {
      label: 'ORANGE (Very Urgent)',
      shortLabel: 'ORANGE',
      icon: AlertTriangle,
      bg: 'bg-orange-50',
      text: 'text-orange-800',
      border: 'border-orange-300',
      dotColor: 'bg-orange-600',
      ringColor: 'ring-orange-400',
      ariaDescription: 'Tier 2 Orange: Very urgent condition, doctor attention within 10 minutes.',
    },
    YELLOW: {
      label: 'YELLOW (Urgent)',
      shortLabel: 'YELLOW',
      icon: Clock,
      bg: 'bg-amber-50',
      text: 'text-amber-800',
      border: 'border-amber-300',
      dotColor: 'bg-amber-600',
      ringColor: 'ring-amber-400',
      ariaDescription: 'Tier 3 Yellow: Urgent condition, doctor attention within 60 minutes.',
    },
    GREEN: {
      label: 'GREEN (Standard)',
      shortLabel: 'GREEN',
      icon: CheckCircle2,
      bg: 'bg-emerald-50',
      text: 'text-emerald-800',
      border: 'border-emerald-300',
      dotColor: 'bg-emerald-600',
      ringColor: 'ring-emerald-400',
      ariaDescription: 'Tier 4 Green: Non-urgent standard outpatient care.',
    },
  }[tier];

  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2.5 py-1 gap-1.5 font-bold',
    md: 'text-sm px-3.5 py-1.5 gap-2 font-bold',
    lg: 'text-base px-5 py-2.5 gap-2.5 font-extrabold shadow-sm',
  }[size];

  const iconSizes = {
    sm: 14,
    md: 16,
    lg: 20,
  }[size];

  return (
    <span
      role="status"
      aria-label={config.ariaDescription}
      className={`inline-flex items-center rounded-full border transition-all duration-200 select-none ${
        config.bg
      } ${config.text} ${config.border} ${pulse ? 'animate-pulse' : ''} ${sizeClasses} ${className}`}
    >
      {/* High-acuity pulsing indicator dot */}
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

      {/* Distinct geometry icon */}
      <Icon size={iconSizes} className="shrink-0" strokeWidth={2.5} />

      {/* Human-readable label */}
      {showLabel && (
        <span className="tracking-wide">
          {size === 'sm' ? config.shortLabel : config.label}
        </span>
      )}

      {/* Priority score chip */}
      {score !== undefined && (
        <span className="ml-1 text-[10px] font-mono font-bold bg-white/80 px-1.5 py-0.5 rounded-full border border-current opacity-80">
          #{score}
        </span>
      )}
    </span>
  );
};

export default TriageBadge;
