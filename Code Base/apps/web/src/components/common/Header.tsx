import React from 'react';
import { Language, UserRole } from '../../types';
import { 
  Activity, 
  ShieldCheck, 
  Languages, 
  User, 
  Stethoscope, 
  ClipboardList, 
  LayoutDashboard, 
  Lock, 
  Building2,
  PhoneCall,
  Accessibility
} from 'lucide-react';

interface HeaderProps {
  currentRole: UserRole;
  currentLanguage: Language;
  onRoleChange: (role: UserRole) => void;
  onLanguageChange: (lang: Language) => void;
  isElderlyMode?: boolean;
  onToggleElderlyMode?: () => void;
  activePatientToken?: number;
}

/**
 * Universal Header & Clinical Command Navigation Bar
 * 
 * Clinical & Operational Context:
 * In a real hospital environment, staff often jump between roles (e.g. nurse logging vitals
 * at bedside vs doctor reviewing in OPD room). For administrative transparency and testing,
 * this header allows seamless switching between all 6 primary operating workspaces:
 * 
 * 1. PATIENT: Public Touchscreen Kiosk (Intake, Consent, Red-flag, Pain map, Voice story)
 * 2. VOLUNTEER (Front Desk): Quick manual registration & paper token assistance
 * 3. NURSE: Stage-2 Physiological Vitals Verification & Dynamic MTS Queue
 * 4. DOCTOR: One-Page Clinical Cockpit & Verified SOAP Generator with Provenance
 * 5. ADMIN: Hospital Throughput, Queue Times & Syndromic Surveillance
 * 6. IT_COMPLIANCE: SHA-256 Tamper-Proof Audit Trail & DPDP 2023 Compliance
 */
export const Header: React.FC<HeaderProps> = ({
  currentRole,
  currentLanguage,
  onRoleChange,
  onLanguageChange,
  isElderlyMode = false,
  onToggleElderlyMode,
  activePatientToken = 42,
}) => {
  const roles: Array<{ id: UserRole; label: string; icon: React.ElementType }> = [
    { id: 'PATIENT', label: 'Patient Kiosk', icon: User },
    { id: 'VOLUNTEER', label: 'Front Desk', icon: Building2 },
    { id: 'NURSE', label: 'Nurse Station', icon: ClipboardList },
    { id: 'DOCTOR', label: 'Doctor Cockpit', icon: Stethoscope },
    { id: 'ADMIN', label: 'Hospital Admin', icon: LayoutDashboard },
    { id: 'IT_COMPLIANCE', label: 'IT & Audit', icon: Lock },
  ];

  const languages: Array<{ code: Language; label: string; native: string }> = [
    { code: 'or', label: 'Odia', native: 'ଓଡ଼ିଆ' },
    { code: 'hi', label: 'Hindi', native: 'हिंदी' },
    { code: 'en', label: 'English', native: 'English' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-neutral-950/90 backdrop-blur-md border-b border-white/10 px-4 py-2.5 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand & Hospital Identity */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => onRoleChange('PATIENT')}>
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center shadow-[0_0_15px_rgba(20,184,166,0.4)]">
              <Activity className="text-neutral-950 h-5 w-5" strokeWidth={2.5} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-bold text-lg text-white tracking-tight">
                  AcuMed
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  AI-Triage v2.4
                </span>
              </div>
              <p className="text-[11px] text-neutral-400">
                District Hospital Kendrapara • OPD & Trauma
              </p>
            </div>
          </div>

          {/* Quick Emergency / Help Hotline for Mobile View */}
          <div className="md:hidden flex items-center gap-2">
            <a
              href="tel:108"
              className="p-1.5 rounded-lg bg-red-500/20 text-red-400 border border-red-500/30 flex items-center gap-1 text-xs font-semibold"
            >
              <PhoneCall size={14} /> 108
            </a>
          </div>
        </div>

        {/* Clinical Workspace Switcher */}
        <div className="flex items-center gap-1 bg-neutral-900/90 p-1 rounded-xl border border-white/10 overflow-x-auto max-w-full">
          {roles.map((r) => {
            const Icon = r.icon;
            const isActive = currentRole === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onRoleChange(r.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 whitespace-nowrap ${
                  isActive
                    ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40 shadow-[0_0_10px_rgba(20,184,166,0.25)]'
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={14} />
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>

        {/* Global Controls: Language, Accessibility, Live Telemetry */}
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
          {/* Elderly / Large Text Toggle */}
          {onToggleElderlyMode && (
            <button
              type="button"
              onClick={onToggleElderlyMode}
              title="Toggle Large Text / Senior Citizen Accessibility Mode"
              className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-colors ${
                isElderlyMode
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold'
                  : 'bg-neutral-900 text-neutral-400 border-white/10 hover:text-white'
              }`}
            >
              <Accessibility size={15} />
              <span className="hidden sm:inline">Elderly Mode</span>
            </button>
          )}

          {/* Tri-Lingual Language Selector */}
          <div className="flex items-center bg-neutral-900 rounded-lg border border-white/10 p-0.5">
            {languages.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => onLanguageChange(l.code)}
                className={`px-2 py-1 rounded text-xs transition-colors ${
                  currentLanguage === l.code
                    ? 'bg-teal-600 text-white font-semibold shadow'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {l.native}
              </button>
            ))}
          </div>

          {/* Live System Heartbeat & Security Status */}
          <div className="hidden lg:flex items-center gap-2 text-[11px] text-neutral-400 pl-2 border-l border-white/10">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="font-mono text-emerald-400">Live</span>
            <ShieldCheck size={13} className="text-teal-400 ml-1" />
            <span className="text-neutral-400">DPDP 2023</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
