import React, { useState } from 'react';
import { UserRole } from '../../types';
import { Stethoscope, ClipboardList, Building2, LayoutDashboard, ShieldCheck, UserCheck, FlaskConical, LogIn, ArrowLeft, HeartPulse, FileCheck2, Activity } from 'lucide-react';

interface StaffSignInProps {
  onSignInSuccess: (role: UserRole, staffName: string) => void;
  onCancel?: () => void;
}

export const StaffSignIn: React.FC<StaffSignInProps> = ({ onSignInSuccess, onCancel }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('DOCTOR');
  const [staffId, setStaffId] = useState('D-003 • Dr. Debi Prasad Jena');
  const [department, setDepartment] = useState('General Medicine OPD');
  const [pin, setPin] = useState('4242');

  const staffProfiles: Record<UserRole, { id: string; name: string; dept: string; defaultPin: string }> = {
    DOCTOR: {
      id: 'D-003',
      name: 'Dr. Debi Prasad Jena, MD',
      dept: 'General Medicine OPD',
      defaultPin: '4242',
    },
    NURSE: {
      id: 'N-007',
      name: 'Nurse Sunita Rout, RN',
      dept: 'Triage & Acute Care',
      defaultPin: '1088',
    },
    SENIOR_NURSE: {
      id: 'SN-002',
      name: 'Nurse Manorama Das, RN',
      dept: 'Emergency Resuscitation',
      defaultPin: '2044',
    },
    VOLUNTEER: {
      id: 'V-014',
      name: 'Volunteer Kalandi Nayak',
      dept: 'Front Desk Helpdesk',
      defaultPin: '1234',
    },
    ADMIN: {
      id: 'A-002',
      name: 'Dr. Subhransu Sekhar Mishra',
      dept: 'Hospital Administration',
      defaultPin: '9900',
    },
    IT_COMPLIANCE: {
      id: 'IT-004',
      name: 'Aniket Mohanty, CISA',
      dept: 'IT & DPDP Compliance',
      defaultPin: '7788',
    },
    PATIENT: {
      id: 'P-000',
      name: 'Public Kiosk',
      dept: 'Self-Service Station',
      defaultPin: '0000',
    },
  };

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    const p = staffProfiles[role];
    setStaffId(`${p.id} • ${p.name}`);
    setDepartment(p.dept);
    setPin(p.defaultPin);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSignInSuccess(selectedRole, staffProfiles[selectedRole].name);
  };

  const rolesList: { id: UserRole; label: string; icon: any }[] = [
    { id: 'DOCTOR', label: 'Doctor / MO', icon: Stethoscope },
    { id: 'NURSE', label: 'Triage Nurse', icon: ClipboardList },
    { id: 'VOLUNTEER', label: 'Front Desk', icon: Building2 },
    { id: 'SENIOR_NURSE', label: 'Senior Nurse', icon: UserCheck },
    { id: 'ADMIN', label: 'Admin', icon: LayoutDashboard },
    { id: 'IT_COMPLIANCE', label: 'IT & Audit', icon: ShieldCheck },
  ];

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
          <div className="space-y-3 mb-12">
            <h1 className="text-3xl sm:text-4xl font-black text-[#203B38] tracking-tight leading-tight">
              Clinical tools for care teams.
            </h1>
            <p className="text-sm sm:text-base text-[#657671] leading-relaxed font-medium">
              AcuMed supports triage, intake summaries, and clinical documentation for government hospitals.
            </p>
          </div>

          {/* Workflow Steps Preview */}
          <div className="space-y-4">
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
              <span>RESEARCH / SANDBOX</span>
            </div>
            <h2 className="text-3xl font-black text-[#203B38] tracking-tight mb-2">
              Sign in to your station.
            </h2>
            <p className="text-sm text-[#657671]">
              Choose your clinical role and enter your staff PIN.
            </p>
          </div>

          {/* Role Selection Matrix (2 rows of 3) */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-[#657671]">
              Clinical Role
            </label>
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
              <label className="block text-xs font-bold text-[#657671] uppercase tracking-wider mb-1.5">
                PIN / Passcode
              </label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                maxLength={6}
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#DCE5DE] text-[#203B38] font-mono tracking-[0.5em] text-center text-lg focus:outline-none focus:border-[#28665C] focus:ring-1 focus:ring-[#28665C]"
                required
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full h-14 rounded-2xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-base shadow-sm flex items-center justify-center gap-2.5 transition-all"
              >
                <LogIn size={20} />
                <span>Sign in to workspace</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StaffSignIn;
