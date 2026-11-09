import React, { useState } from 'react';
import { UserRole } from '../../types';
import { useAuth, DEFAULT_STAFF_CREDENTIALS } from '../../contexts/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabase';
import { apiStaffLogin } from '../../lib/apiClient';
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
  CheckCircle2
} from 'lucide-react';

interface StaffSignInProps {
  onSignInSuccess: (role: UserRole, staffName: string) => void;
  onCancel?: () => void;
}

export const StaffSignIn: React.FC<StaffSignInProps> = ({ onSignInSuccess, onCancel }) => {
  const { signInWithRolePin, signInWithEmail, isLoading, error: authError, clearError } = useAuth();

  const [authMethod, setAuthMethod] = useState<'PIN' | 'PASSWORD'>('PIN');
  const [selectedRole, setSelectedRole] = useState<UserRole>('DOCTOR');
  const [staffId, setStaffId] = useState('D-003 • Dr. Debi Prasad Jena');
  const [department, setDepartment] = useState('General Medicine OPD');
  const [pin, setPin] = useState('4242');

  // Direct Email/Password fields
  const [email, setEmail] = useState('doctor@acumed.hospital');
  const [password, setPassword] = useState('DoctorPassword4242!');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    clearError();
    setLocalError(null);
    const p = DEFAULT_STAFF_CREDENTIALS[role];
    if (p) {
      setStaffId(`${p.id} • ${p.name}`);
      setDepartment(p.dept);
      setPin(p.defaultPin);
      setEmail(p.email);
      setPassword(p.password);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setLocalError(null);

    const cred = DEFAULT_STAFF_CREDENTIALS[selectedRole];
    const badgeId = cred?.id || staffId.split(' ')[0] || 'D-003';
    const pwdOrPin = authMethod === 'PIN' ? pin : password;
    
    // Authenticate with FastAPI backend (non-blocking fallback)
    apiStaffLogin(badgeId, pwdOrPin).catch(() => {});

    if (authMethod === 'PIN') {
      const success = await signInWithRolePin(selectedRole, pin);
      if (success) {
        const staffName = cred?.name || 'Hospital Clinician';
        onSignInSuccess(selectedRole, staffName);
      }
    } else {
      const success = await signInWithEmail(email, password);
      if (success) {
        onSignInSuccess(selectedRole, cred?.name || email);
      }
    }
  };

  const rolesList: { id: UserRole; label: string; icon: any }[] = [
    { id: 'DOCTOR', label: 'Doctor / MO', icon: Stethoscope },
    { id: 'NURSE', label: 'Triage Nurse', icon: ClipboardList },
    { id: 'VOLUNTEER', label: 'Front Desk', icon: Building2 },
    { id: 'SENIOR_NURSE', label: 'Senior Nurse', icon: UserCheck },
    { id: 'ADMIN', label: 'Admin', icon: LayoutDashboard },
    { id: 'IT_COMPLIANCE', label: 'IT & Audit', icon: ShieldCheck },
  ];

  const activeError = authError || localError;

  return (
    <div className="w-full min-h-[1000px] bg-[#F6F7F3] flex flex-col md:flex-row select-none">
      {/* Left Column: Access Introduction (610px width, #E7F0E9) */}
      <div className="w-full md:w-[500px] lg:w-[610px] bg-[#E7F0E9] p-8 sm:p-12 lg:p-16 flex flex-col justify-between shrink-0 border-r border-[#DCE5DE]">
        <div>
          {/* Brand */}
          <div className="flex items-center gap-2.5 mb-12">
            <div className="h-8 w-8 rounded-lg bg-[#28665C] flex items-center justify-center text-white font-black text-lg">
              ✚
            </div>
            <span className="font-heading font-black text-2xl text-[#203B38] tracking-tight">
              AcuMed
            </span>
          </div>

          {/* Welcome Text */}
          <div className="space-y-3 mb-10">
            <h1 className="text-3xl sm:text-4xl font-black text-[#203B38] tracking-tight leading-tight">
              Clinical tools for care teams.
            </h1>
            <p className="text-sm sm:text-base text-[#657671] leading-relaxed font-medium">
              AcuMed supports triage, intake summaries, and clinical documentation for government hospitals.
            </p>
          </div>

          {/* Supabase Connection Status Card */}
          <div className="p-4 rounded-2xl bg-white/80 border border-[#DCE5DE] mb-6">
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${isSupabaseConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
              <p className="text-xs font-bold text-[#203B38]">
                {isSupabaseConfigured ? 'Supabase Auth & PostgreSQL Live' : 'Local Sandbox Mode'}
              </p>
            </div>
            <p className="text-[11px] text-[#657671] font-mono leading-relaxed">
              {isSupabaseConfigured 
                ? 'Connected to Project: xrxbpstlxvupkymfpksm • JWT RBAC Active'
                : 'Using in-memory verified fallback credentials'}
            </p>
          </div>

          {/* Workflow Steps Preview */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/70 border border-[#DCE5DE]">
              <div className="w-10 h-10 rounded-xl bg-[#E7F0E9] flex items-center justify-center text-[#28665C]">
                <Activity size={20} />
              </div>
              <div>
                <p className="text-[14px] font-bold text-[#203B38]">Fast triage queue</p>
                <p className="text-[12px] text-[#657671]">Real-time acuity tiers with fail-safe rules</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/70 border border-[#DCE5DE]">
              <div className="w-10 h-10 rounded-xl bg-[#E7F0E9] flex items-center justify-center text-[#28665C]">
                <HeartPulse size={20} />
              </div>
              <div>
                <p className="text-[14px] font-bold text-[#203B38]">Vitals & re-evaluation</p>
                <p className="text-[12px] text-[#657671]">Audited nursing overrides and vital trends</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/70 border border-[#DCE5DE]">
              <div className="w-10 h-10 rounded-xl bg-[#E7F0E9] flex items-center justify-center text-[#28665C]">
                <FileCheck2 size={20} />
              </div>
              <div>
                <p className="text-[14px] font-bold text-[#203B38]">Traceable SOAP notes</p>
                <p className="text-[12px] text-[#657671]">One-click provenance back to patient voice quotes</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer / Cancel back */}
        {onCancel && (
          <div className="pt-8 border-t border-[#DCE5DE]/60">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#657671] hover:text-[#28665C] transition-colors"
            >
              <ArrowLeft size={16} />
              <span>Back to Patient Kiosk</span>
            </button>
          </div>
        )}
      </div>

      {/* Right Column: Sign In Form (#F6F7F3) */}
      <div className="flex-1 p-8 sm:p-12 lg:p-16 flex flex-col justify-center max-w-2xl mx-auto">
        <div className="space-y-6">
          {/* Header */}
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7F0E9] text-[#28665C] text-xs font-mono font-bold tracking-wider uppercase border border-[#DCE5DE] mb-3">
              <FlaskConical size={14} />
              <span>DPDP 2023 SECURE PORTAL</span>
            </div>
            <h2 className="text-3xl font-black text-[#203B38] tracking-tight mb-2">
              Sign in to your station.
            </h2>
            <p className="text-sm text-[#657671]">
              Choose your clinical role and authenticate with your station credentials.
            </p>
          </div>

          {/* Authentication Mode Switcher */}
          <div className="flex p-1 rounded-xl bg-slate-200/70 border border-[#DCE5DE]">
            <button
              type="button"
              onClick={() => {
                setAuthMethod('PIN');
                clearError();
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                authMethod === 'PIN'
                  ? 'bg-white text-[#203B38] shadow-xs'
                  : 'text-[#657671] hover:text-[#203B38]'
              }`}
            >
              <KeyRound size={15} />
              <span>Fast Station PIN</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMethod('PASSWORD');
                clearError();
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                authMethod === 'PASSWORD'
                  ? 'bg-white text-[#203B38] shadow-xs'
                  : 'text-[#657671] hover:text-[#203B38]'
              }`}
            >
              <Mail size={15} />
              <span>Email & Password</span>
            </button>
          </div>

          {/* Error Banner */}
          {activeError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2.5 animate-in fade-in">
              <AlertCircle size={16} className="shrink-0" />
              <span>{activeError}</span>
            </div>
          )}

          {/* Role Selection Matrix (2 rows of 3) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-[#657671]">
                Clinical Role
              </label>
              <span className="text-[11px] text-[#28665C] font-semibold flex items-center gap-1">
                <CheckCircle2 size={13} />
                <span>Supabase Role-Bound</span>
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {rolesList.map((r) => {
                const Icon = r.icon;
                const isSelected = selectedRole === r.id;

                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleRoleSelect(r.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col gap-1.5 ${
                      isSelected
                        ? 'bg-[#E7F0E9] border-[#28665C] ring-1 ring-[#28665C] text-[#203B38] shadow-xs'
                        : 'bg-white border-[#DCE5DE] text-[#657671] hover:bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <Icon size={18} className={isSelected ? 'text-[#28665C]' : 'text-[#657671]'} />
                    <span className="text-xs font-bold">{r.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form Fields */}
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            {authMethod === 'PIN' ? (
              <>
                <div>
                  <label className="block text-xs font-bold text-[#657671] uppercase tracking-wider mb-1.5">
                    Staff Identity
                  </label>
                  <input
                    type="text"
                    value={staffId}
                    onChange={(e) => setStaffId(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#DCE5DE] text-[#203B38] text-sm font-semibold focus:outline-none focus:border-[#28665C] focus:ring-1 focus:ring-[#28665C]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#657671] uppercase tracking-wider mb-1.5">
                    Department
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#DCE5DE] text-[#203B38] text-sm font-semibold focus:outline-none focus:border-[#28665C] focus:ring-1 focus:ring-[#28665C]"
                    required
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-[#657671] uppercase tracking-wider">
                      Station PIN / Passcode
                    </label>
                    <span className="text-[11px] text-[#657671] font-mono">
                      Default: {DEFAULT_STAFF_CREDENTIALS[selectedRole]?.defaultPin}
                    </span>
                  </div>
                  <input
                    type="password"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    maxLength={6}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#DCE5DE] text-[#203B38] font-mono tracking-[0.5em] text-center text-lg focus:outline-none focus:border-[#28665C] focus:ring-1 focus:ring-[#28665C]"
                    required
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold text-[#657671] uppercase tracking-wider mb-1.5">
                    Hospital Staff Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#DCE5DE] text-[#203B38] text-sm font-semibold focus:outline-none focus:border-[#28665C] focus:ring-1 focus:ring-[#28665C]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#657671] uppercase tracking-wider mb-1.5">
                    Account Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#DCE5DE] text-[#203B38] text-sm font-semibold focus:outline-none focus:border-[#28665C] focus:ring-1 focus:ring-[#28665C]"
                    required
                  />
                </div>
              </>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-14 rounded-2xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-base shadow-sm flex items-center justify-center gap-2.5 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    <span>Verifying credentials...</span>
                  </>
                ) : (
                  <>
                    <LogIn size={20} />
                    <span>Sign in with Supabase Auth</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StaffSignIn;
