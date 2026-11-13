import React, { useState } from 'react';
import { UserRole } from '../../types';
import { useAuth, DEFAULT_STAFF_CREDENTIALS } from '../../contexts/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabase';
import { apiStaffLogin } from '../../lib/apiClient';
import { AcuMedLogo } from '../common/AcuMedLogo';
import {
  Stethoscope,
  ClipboardList,
  Building2,
  LayoutDashboard,
  ShieldCheck,
  UserCheck,
  FlaskConical,
  LogIn,
  ArrowLeft,
  HeartPulse,
  FileCheck2,
  Activity,
  AlertCircle,
  KeyRound,
  Mail,
  Loader2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Fingerprint,
  BadgeCheck,
  Sparkles,
  Check,
  ShieldAlert,
  Info,
} from 'lucide-react';

interface StaffSignInProps {
  onSignInSuccess: (role: UserRole, staffName: string) => void;
  onCancel?: () => void;
}

interface RoleConfig {
  id: UserRole;
  label: string;
  badgeId: string;
  name: string;
  dept: string;
  clearanceLevel: string;
  room: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  accentColor: {
    bg: string;
    border: string;
    text: string;
    badgeBg: string;
    badgeText: string;
    ring: string;
    iconBg: string;
  };
  capabilities: string[];
  defaultPin: string;
  email: string;
  password: string;
}

const CLINICAL_ROLES: RoleConfig[] = [
  {
    id: 'DOCTOR',
    label: 'Doctor / MO',
    badgeId: 'D-003',
    name: 'Dr. Debi Prasad Jena, MD',
    dept: 'General Medicine OPD',
    clearanceLevel: 'Tier 4: Full Prescribing & Diagnostic Authority',
    room: 'Chamber 3 (OPD Consultation)',
    icon: Stethoscope,
    accentColor: {
      bg: 'bg-emerald-50/80',
      border: 'border-emerald-600',
      text: 'text-emerald-950',
      badgeBg: 'bg-emerald-700',
      badgeText: 'text-white',
      ring: 'ring-2 ring-emerald-600',
      iconBg: 'bg-emerald-100 text-emerald-800',
    },
    capabilities: [
      'OPD Clinical Cockpit',
      'AI SOAP Notes & Voice Evidence',
      'Prescription & Chamber 1 Escalation',
      'Triage Re-evaluation & Discharge',
    ],
    defaultPin: '4242',
    email: 'doctor@acumed.hospital',
    password: 'DoctorPassword4242!',
  },
  {
    id: 'NURSE',
    label: 'Triage Nurse',
    badgeId: 'N-007',
    name: 'Nurse Sunita Rout, RN',
    dept: 'Triage & Vitals Counter 2',
    clearanceLevel: 'Tier 2: Acute Intake & Physiological Vitals Logging',
    room: 'Triage Station Counter 2',
    icon: ClipboardList,
    accentColor: {
      bg: 'bg-sky-50/80',
      border: 'border-sky-600',
      text: 'text-sky-950',
      badgeBg: 'bg-sky-700',
      badgeText: 'text-white',
      ring: 'ring-2 ring-sky-600',
      iconBg: 'bg-sky-100 text-sky-800',
    },
    capabilities: [
      'Triage Queue Board',
      'Vitals Entry (SpO2, BP, HR, Temp)',
      'Chamber 1 Escalation',
      'Acuity Tier Assessment (RED/ORANGE/YELLOW/GREEN)',
    ],
    defaultPin: '1088',
    email: 'nurse@acumed.hospital',
    password: 'NursePassword1088!',
  },
  {
    id: 'SENIOR_NURSE',
    label: 'Senior Nurse',
    badgeId: 'SN-002',
    name: 'Nurse Manorama Das, RN',
    dept: 'Emergency Resuscitation',
    clearanceLevel: 'Tier 3: Emergency Resuscitation & Monotonic Escalation',
    room: 'Chamber 1 (Emergency Crash Room)',
    icon: UserCheck,
    accentColor: {
      bg: 'bg-rose-50/80',
      border: 'border-rose-600',
      text: 'text-rose-950',
      badgeBg: 'bg-rose-700',
      badgeText: 'text-white',
      ring: 'ring-2 ring-rose-600',
      iconBg: 'bg-rose-100 text-rose-800',
    },
    capabilities: [
      'Emergency Crash Cart & Resuscitation',
      'Monotonic Triage Override',
      'Doctor Chamber Allocation',
      'Code Red Siren & Bed Allotment',
    ],
    defaultPin: '2044',
    email: 'seniornurse@acumed.hospital',
    password: 'SeniorNursePassword2044!',
  },
  {
    id: 'ADMIN',
    label: 'Hospital Admin',
    badgeId: 'A-002',
    name: 'Dr. Subhransu Sekhar Mishra',
    dept: 'Administration & Analytics',
    clearanceLevel: 'Tier 4: Hospital Operational & Capacity Analytics',
    room: 'Administrative Block (Office 104)',
    icon: LayoutDashboard,
    accentColor: {
      bg: 'bg-indigo-50/80',
      border: 'border-indigo-600',
      text: 'text-indigo-950',
      badgeBg: 'bg-indigo-700',
      badgeText: 'text-white',
      ring: 'ring-2 ring-indigo-600',
      iconBg: 'bg-indigo-100 text-indigo-800',
    },
    capabilities: [
      'Hospital Operational Analytics',
      'Real-Time OPD Footfall',
      'Staff Shift Rostering',
      'BSKY Scheme & Drug Audits',
    ],
    defaultPin: '9900',
    email: 'admin@acumed.hospital',
    password: 'AdminPassword9900!',
  },
  {
    id: 'IT_COMPLIANCE',
    label: 'IT & Compliance',
    badgeId: 'IT-004',
    name: 'Aniket Mohanty, CISA',
    dept: 'DPDP Audit & Security',
    clearanceLevel: 'Tier 5: DPDP Act 2023 Ledger & Security Auditor',
    room: 'Server Room & Security Operations',
    icon: ShieldCheck,
    accentColor: {
      bg: 'bg-amber-50/80',
      border: 'border-amber-600',
      text: 'text-amber-950',
      badgeBg: 'bg-amber-700',
      badgeText: 'text-white',
      ring: 'ring-2 ring-amber-600',
      iconBg: 'bg-amber-100 text-amber-800',
    },
    capabilities: [
      'DPDP Act 2023 Cryptographic Ledger',
      'SHA-256 Audit Trail Verification',
      'Break-Glass Access Review & Telemetry',
      'System Security & ABHA Gateway Health',
    ],
    defaultPin: '7788',
    email: 'it@acumed.hospital',
    password: 'ItCompliancePassword7788!',
  },
  {
    id: 'VOLUNTEER',
    label: 'Front Desk',
    badgeId: 'V-014',
    name: 'Volunteer Kalandi Nayak',
    dept: 'Kiosk Assistance',
    clearanceLevel: 'Tier 1: Assisted Intake & Token Generation',
    room: 'Hospital Entrance Registration Kiosk',
    icon: Building2,
    accentColor: {
      bg: 'bg-teal-50/80',
      border: 'border-teal-600',
      text: 'text-teal-950',
      badgeBg: 'bg-teal-700',
      badgeText: 'text-white',
      ring: 'ring-2 ring-teal-600',
      iconBg: 'bg-teal-100 text-teal-800',
    },
    capabilities: [
      'Multilingual Voice Kiosk Setup',
      'Assisted Registration & Token Issuance',
      'Queue Ticket Printing',
      'Kendrapara Block Patient Routing',
    ],
    defaultPin: '1234',
    email: 'frontdesk@acumed.hospital',
    password: 'FrontDeskPassword1234!',
  },
];

export const StaffSignIn: React.FC<StaffSignInProps> = ({ onSignInSuccess, onCancel }) => {
  const { signInWithRolePin, signInWithEmail, isLoading, error: authError, clearError } = useAuth();

  const [authMethod, setAuthMethod] = useState<'PIN' | 'PASSWORD'>('PIN');
  const [selectedRole, setSelectedRole] = useState<UserRole>('DOCTOR');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Form Fields
  const [pin, setPin] = useState<string>('4242');
  const [email, setEmail] = useState<string>('doctor@acumed.hospital');
  const [password, setPassword] = useState<string>('DoctorPassword4242!');
  const [localError, setLocalError] = useState<string | null>(null);

  const activeConfig = CLINICAL_ROLES.find((r) => r.id === selectedRole) || CLINICAL_ROLES[0];

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    clearError();
    setLocalError(null);

    const cfg = CLINICAL_ROLES.find((r) => r.id === role);
    if (cfg) {
      setPin('4242'); // Master clinic PIN as default, or role defaultPin
      setEmail(cfg.email);
      setPassword(cfg.password);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setLocalError(null);

    const badgeId = activeConfig.badgeId;
    const pwdOrPin = authMethod === 'PIN' ? pin : password;

    if (authMethod === 'PIN' && !pin.trim()) {
      setLocalError('Please enter the 4-digit security PIN for this station.');
      return;
    }

    if (authMethod === 'PASSWORD' && (!email.trim() || !password.trim())) {
      setLocalError('Please enter both hospital staff email and password.');
      return;
    }

    // Authenticate with FastAPI backend (non-blocking fallback for local sandbox)
    apiStaffLogin(badgeId, pwdOrPin).catch(() => {});

    if (authMethod === 'PIN') {
      const success = await signInWithRolePin(selectedRole, pin);
      if (success) {
        onSignInSuccess(selectedRole, activeConfig.name);
      }
    } else {
      const success = await signInWithEmail(email, password);
      if (success) {
        onSignInSuccess(selectedRole, activeConfig.name);
      }
    }
  };

  const activeError = authError || localError;

  return (
    <div className="w-full max-w-6xl mx-auto rounded-3xl overflow-hidden shadow-2xl border-2 border-slate-300 bg-white select-none">
      {/* Official Institutional Header: Kendrapara District Hospital */}
      <div className="bg-gradient-to-r from-[#0C3831] via-[#134E4A] to-[#0A2E28] text-white px-6 sm:px-10 py-5 border-b-4 border-emerald-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-2.5 flex items-center justify-center shrink-0 shadow-inner">
              <AcuMedLogo size="sm" idPrefix="staffKendraparaHeaderLogo" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 text-[11px] font-mono font-bold tracking-wider uppercase">
                  Govt. of Odisha • Health & Family Welfare
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-amber-400/20 text-amber-200 border border-amber-300/30 text-[11px] font-mono font-bold tracking-wider uppercase">
                  DHH Kendrapara Pilot
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                <span>District Headquarters Hospital, Kendrapara</span>
                <span className="hidden sm:inline text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200">
                  ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/80 font-medium">
                AcuMed™ Clinical Operating System • OPD & Emergency Ward Staff Station
              </p>
            </div>
          </div>

          {/* System Telemetry Badges */}
          <div className="flex flex-wrap md:flex-col items-start md:items-end gap-2 text-xs">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isSupabaseConfigured ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span className="font-semibold text-white">
                {isSupabaseConfigured ? 'Supabase RBAC: Live' : 'Sandbox Session Mode'}
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-[11px] font-mono">
              <ShieldCheck size={13} className="text-emerald-400" />
              <span>DPDP 2023 Cryptographic Ledger</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col lg:flex-row">
        {/* Left Column: Hospital Workstation Context & Instructions (lg:w-80) */}
        <div className="lg:w-80 bg-slate-50 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between shrink-0">
          <div className="space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-mono font-bold tracking-wider uppercase border border-emerald-300 mb-2">
                <FlaskConical size={14} />
                <span>Station Terminal</span>
              </div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                Staff Authentication
              </h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Choose your clinical role and verify your session using the station PIN or hospital email.
              </p>
            </div>

            {/* Quick Status Cards */}
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Activity size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">High-Acuity Priority</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                    Emergency and Red/Orange queue items trigger live visual and siren alerts.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                  <HeartPulse size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Vitals & Overrides</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                    Nursing vitals entries are cryptographically hashed for clinical accountability.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                  <FileCheck2 size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Traceable SOAP</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                    1-click provenance back to patient Odia voice clips and prescription scans.
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Pin Cheat Sheet for Kendrapara Pilot */}
            <div className="p-3.5 rounded-2xl bg-emerald-900/5 border border-emerald-300 text-emerald-950 text-xs">
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <KeyRound size={14} className="text-emerald-700" />
                <span>Station Fast-Access Hint:</span>
              </div>
              <p className="text-[11px] text-emerald-900 leading-relaxed">
                Default Master PIN is <code className="font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-emerald-300 text-emerald-900">4242</code>.
                Each badge also accepts its individual PIN (e.g. D-003: 4242, N-007: 1088).
              </p>
            </div>
          </div>

          {/* Back button if onCancel provided */}
          {onCancel && (
            <div className="pt-6 mt-6 border-t border-slate-200">
              <button
                type="button"
                onClick={onCancel}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs border border-slate-300 shadow-xs transition-colors"
              >
                <ArrowLeft size={16} />
                <span>Back to Patient Kiosk</span>
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Role Selection Matrix & Sign In Form */}
        <div className="flex-1 p-6 sm:p-8 lg:p-10 space-y-6">
          {/* Section 1: Role Selection Matrix */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-800">
                  1. Select Clinical Role & Staff Identity
                </h3>
                <p className="text-xs text-slate-500">
                  Choose the authorized clinical station profile for Kendrapara District Hospital.
                </p>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
                <BadgeCheck size={14} />
                <span>6 Station Roles</span>
              </span>
            </div>

            {/* Grid of 6 Role Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {CLINICAL_ROLES.map((roleItem) => {
                const IconComponent = roleItem.icon;
                const isSelected = selectedRole === roleItem.id;

                return (
                  <button
                    key={roleItem.id}
                    type="button"
                    onClick={() => handleRoleSelect(roleItem.id)}
                    className={`p-4 rounded-2xl text-left transition-all relative border flex flex-col justify-between ${
                      isSelected
                        ? `${roleItem.accentColor.bg} ${roleItem.accentColor.border} ${roleItem.accentColor.ring} shadow-md`
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50 shadow-xs'
                    }`}
                  >
                    {/* Top Header of Card */}
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              isSelected ? roleItem.accentColor.iconBg : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <IconComponent size={19} />
                          </div>
                          <div>
                            <span className="text-xs font-black uppercase tracking-wider block text-slate-900">
                              {roleItem.label}
                            </span>
                            <span className="text-[10px] text-slate-500 font-medium">
                              {roleItem.dept}
                            </span>
                          </div>
                        </div>

                        {/* Badge ID pill */}
                        <span
                          className={`text-[11px] font-mono font-black px-2 py-0.5 rounded-md ${
                            isSelected
                              ? `${roleItem.accentColor.badgeBg} ${roleItem.accentColor.badgeText}`
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}
                        >
                          {roleItem.badgeId}
                        </span>
                      </div>

                      {/* Staff Name */}
                      <p
                        className={`text-sm font-bold truncate mb-2 ${
                          isSelected ? 'text-slate-950 font-black' : 'text-slate-800'
                        }`}
                      >
                        {roleItem.name}
                      </p>
                    </div>

                    {/* Allowed Capabilities preview */}
                    <div className="pt-2 border-t border-slate-200/80 mt-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
                        <span>Capabilities</span>
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {roleItem.capabilities.slice(0, 2).map((cap, i) => (
                          <span
                            key={i}
                            className={`text-[10px] px-1.5 py-0.5 rounded font-medium truncate max-w-[145px] ${
                              isSelected
                                ? 'bg-white/90 text-slate-900 border border-slate-300 font-semibold'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {cap}
                          </span>
                        ))}
                        {roleItem.capabilities.length > 2 && (
                          <span className="text-[10px] text-slate-500 font-medium self-center">
                            +{roleItem.capabilities.length - 2} more
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Selected Checkmark Indicator */}
                    {isSelected && (
                      <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                        <Check size={13} strokeWidth={3} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Selected Role Verification & Clearance Summary */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-[#134E4A] to-[#0A2E28] text-white shadow-md border border-emerald-700/50">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-white shrink-0 shadow-inner">
                  {React.createElement(activeConfig.icon, { size: 24 })}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-emerald-400 text-slate-950">
                      BADGE: {activeConfig.badgeId}
                    </span>
                    <span className="text-xs text-emerald-200 font-bold uppercase tracking-wider">
                      {activeConfig.label}
                    </span>
                  </div>
                  <h4 className="text-lg font-black tracking-tight text-white mt-0.5">
                    {activeConfig.name}
                  </h4>
                  <p className="text-xs text-emerald-100/90 font-medium">
                    {activeConfig.dept} • {activeConfig.room}
                  </p>
                </div>
              </div>

              <div className="sm:text-right">
                <span className="inline-block px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-[11px] font-mono text-emerald-200 font-semibold">
                  {activeConfig.clearanceLevel}
                </span>
                <p className="text-[10px] text-emerald-200/70 mt-1">
                  Cryptographically audited session
                </p>
              </div>
            </div>

            {/* Allowed Capabilities Full List for Active Role */}
            <div className="pt-3 border-t border-white/15">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-200 mb-2 flex items-center gap-1.5">
                <Sparkles size={13} className="text-amber-300" />
                <span>Authorized Clinical Capabilities:</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {activeConfig.capabilities.map((cap, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 bg-white/10 px-2.5 py-1.5 rounded-lg border border-white/10 backdrop-blur-xs text-emerald-50"
                  >
                    <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                    <span className="font-medium text-[11px]">{cap}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section 3: Authentication Mode Switcher & Form */}
          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-800">
                2. Authenticate Session
              </h3>
              <span className="text-xs text-slate-500">
                Select your preferred sign-in method
              </span>
            </div>

            {/* Authentication Mode Switcher Tabs */}
            <div className="flex p-1.5 rounded-2xl bg-slate-200/80 border border-slate-300">
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('PIN');
                  clearError();
                  setLocalError(null);
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                  authMethod === 'PIN'
                    ? 'bg-white text-emerald-950 shadow-sm border border-slate-300'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Fingerprint size={17} className={authMethod === 'PIN' ? 'text-emerald-700' : ''} />
                <span>Quick 4-Digit Security PIN</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                  Fast
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMethod('PASSWORD');
                  clearError();
                  setLocalError(null);
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                  authMethod === 'PASSWORD'
                    ? 'bg-white text-emerald-950 shadow-sm border border-slate-300'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Mail size={17} className={authMethod === 'PASSWORD' ? 'text-emerald-700' : ''} />
                <span>Hospital Email & Password</span>
              </button>
            </div>

            {/* Error Banner with Dismiss */}
            {activeError && (
              <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-900 text-xs sm:text-sm font-semibold flex items-start justify-between gap-3 animate-in fade-in">
                <div className="flex items-start gap-2.5">
                  <AlertCircle size={18} className="text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-rose-950">Authentication Notice</p>
                    <p className="text-rose-800 mt-0.5">{activeError}</p>
                    <p className="text-[11px] text-rose-700 font-mono mt-1">
                      Tip: You can use default clinic PIN <strong>4242</strong> or the badge PIN (
                      {activeConfig.defaultPin}).
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    clearError();
                    setLocalError(null);
                  }}
                  className="px-2 py-1 rounded text-[11px] font-bold text-rose-700 hover:bg-rose-100 transition-colors"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Authentication Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {authMethod === 'PIN' ? (
                <div className="space-y-4 p-5 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <label className="block text-xs font-black uppercase tracking-wider text-slate-700">
                        Station Security PIN / Passcode
                      </label>
                      <p className="text-xs text-slate-500">
                        Enter 4-digit code to authorize {activeConfig.name} ({activeConfig.badgeId})
                      </p>
                    </div>

                    {/* Quick PIN Load Helpers */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setPin('4242');
                          clearError();
                          setLocalError(null);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[11px] font-bold border border-emerald-300 transition-colors"
                      >
                        Default PIN: 4242
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPin(activeConfig.defaultPin);
                          clearError();
                          setLocalError(null);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-[11px] font-bold border border-slate-300 transition-colors"
                      >
                        Badge PIN: {activeConfig.defaultPin}
                      </button>
                    </div>
                  </div>

                  <div className="relative max-w-md mx-auto">
                    <input
                      type="password"
                      inputMode="numeric"
                      value={pin}
                      onChange={(e) => {
                        setPin(e.target.value);
                        if (localError) setLocalError(null);
                      }}
                      maxLength={6}
                      placeholder="••••"
                      autoFocus
                      className="w-full px-4 py-3.5 rounded-2xl bg-white border-2 border-slate-300 text-slate-900 font-mono tracking-[0.75em] text-center text-2xl font-black focus:outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/20 shadow-inner"
                      required
                    />
                    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                      <KeyRound size={20} />
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-xs text-slate-500 font-medium">
                    <ShieldCheck size={14} className="text-emerald-600" />
                    <span>
                      Standard clinic sandbox master PIN is <strong>4242</strong>
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 p-5 rounded-2xl bg-slate-50 border border-slate-200">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-black uppercase tracking-wider text-slate-700">
                        Hospital Staff Email
                      </label>
                      <button
                        type="button"
                        onClick={() => setEmail(activeConfig.email)}
                        className="text-[11px] text-emerald-700 hover:text-emerald-800 font-bold"
                      >
                        Use {activeConfig.email}
                      </button>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-slate-400">
                        <Mail size={18} />
                      </div>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (localError) setLocalError(null);
                        }}
                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-white border-2 border-slate-300 text-slate-900 text-sm font-semibold focus:outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/20 shadow-xs"
                        placeholder="staff@acumed.hospital"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-black uppercase tracking-wider text-slate-700">
                        Account Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setPassword(activeConfig.password)}
                        className="text-[11px] text-emerald-700 hover:text-emerald-800 font-bold"
                      >
                        Fill Station Password
                      </button>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock size={18} />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (localError) setLocalError(null);
                        }}
                        className="w-full pl-11 pr-12 py-3 rounded-xl bg-white border-2 border-slate-300 text-slate-900 text-sm font-semibold focus:outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/20 shadow-xs"
                        placeholder="••••••••••••"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-3.5 flex items-center text-slate-500 hover:text-slate-800 transition-colors"
                        title={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-14 rounded-2xl bg-[#134E4A] hover:bg-[#0E3B38] active:scale-[0.99] text-white font-black text-base shadow-lg hover:shadow-xl flex items-center justify-center gap-3 transition-all disabled:opacity-60 disabled:cursor-not-allowed border-2 border-emerald-400/30"
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={22} className="animate-spin text-emerald-300" />
                      <span>Verifying credentials with Kendrapara Keyring...</span>
                    </>
                  ) : (
                    <>
                      <LogIn size={20} />
                      <span>
                        Authorize & Open {activeConfig.label} Station ({activeConfig.badgeId})
                      </span>
                    </>
                  )}
                </button>
              </div>

              {/* Legal & Governance Footer Pill */}
              <div className="pt-2 text-center">
                <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
                  <ShieldCheck size={13} className="text-emerald-700" />
                  <span>
                    Compliant with Digital Personal Data Protection (DPDP) Act 2023 & ABDM M1/M2/M3.
                  </span>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffSignIn;
