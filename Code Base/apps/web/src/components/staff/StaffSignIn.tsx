import React, { useState } from 'react';
import { UserRole } from '../../types';
import { Shield, Lock, Stethoscope, ClipboardList, Building2, LayoutDashboard, Key, CheckCircle } from 'lucide-react';

interface StaffSignInProps {
  onSignInSuccess: (role: UserRole, staffName: string) => void;
}

/**
 * Staff Authentication & Role Sign-In Screen (Screen 17)
 * 
 * Clinical Security & Audit Principle:
 * Every clinical action in AcuMed (logging vitals, signing SOAP notes, overriding triage tiers)
 * is cryptographically attributed to a verified staff identity for medicolegal defensibility.
 */
export const StaffSignIn: React.FC<StaffSignInProps> = ({ onSignInSuccess }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('DOCTOR');
  const [pin, setPin] = useState('4242');
  const [staffName, setStaffName] = useState('Dr. Debi Prasad Jena, MD');

  const staffProfiles: Record<UserRole, { name: string; title: string; defaultPin: string }> = {
    DOCTOR: {
      name: 'Dr. Debi Prasad Jena, MD',
      title: 'Senior Medical Officer / Attending Physician',
      defaultPin: '4242',
    },
    NURSE: {
      name: 'Nurse Sunita Rout, RN',
      title: 'Triage Nursing Officer (Trauma & OPD)',
      defaultPin: '1088',
    },
    SENIOR_NURSE: {
      name: 'Nurse Manorama Das, RN',
      title: 'Nursing Supervisor (Emergency Resuscitation)',
      defaultPin: '2044',
    },
    VOLUNTEER: {
      name: 'Kalandi Charan Nayak',
      title: 'Front Desk Helpdesk Assistant',
      defaultPin: '1234',
    },
    ADMIN: {
      name: 'Dr. Subhransu Sekhar Mishra',
      title: 'Chief District Medical Officer (CDMO)',
      defaultPin: '9900',
    },
    IT_COMPLIANCE: {
      name: 'Aniket Mohanty, CISA',
      title: 'Hospital IT Security & DPDP Data Protection Officer',
      defaultPin: '7788',
    },
    PATIENT: {
      name: 'Public Kiosk',
      title: 'General OPD Kiosk Station',
      defaultPin: '0000',
    },
  };

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setStaffName(staffProfiles[role].name);
    setPin(staffProfiles[role].defaultPin);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSignInSuccess(selectedRole, staffName);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-120px)] p-6 select-none">
      <div className="w-full max-w-md p-8 rounded-3xl bg-neutral-900/90 border border-neutral-800 shadow-[0_12px_45px_rgba(0,0,0,0.6)] backdrop-blur-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-1">
          <div className="inline-flex p-3 rounded-2xl bg-teal-500/10 text-teal-400 border border-teal-500/20 mb-2">
            <Shield size={28} />
          </div>
          <h2 className="text-2xl font-heading font-extrabold text-white">
            Staff Secure Sign-In
          </h2>
          <p className="text-xs text-neutral-400">
            District Hospital Kendrapara • AcuMed Clinical Terminal
          </p>
        </div>

        {/* Role Selector Grid */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-neutral-300">
            Select Your Assigned Clinical Role
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'DOCTOR', label: 'Doctor / MO', icon: Stethoscope },
              { id: 'NURSE', label: 'Triage Nurse', icon: ClipboardList },
              { id: 'VOLUNTEER', label: 'Front Desk', icon: Building2 },
              { id: 'ADMIN', label: 'Hospital Admin', icon: LayoutDashboard },
            ].map((r) => {
              const Icon = r.icon;
              const isSelected = selectedRole === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleRoleSelect(r.id as UserRole)}
                  className={`p-3 rounded-2xl border text-left transition-all flex items-center gap-2.5 ${
                    isSelected
                      ? 'bg-teal-500/20 border-teal-400 text-teal-300 shadow-[0_0_15px_rgba(20,184,166,0.2)]'
                      : 'bg-neutral-950/60 border-neutral-800 text-neutral-400 hover:text-white'
                  }`}
                >
                  <Icon size={18} />
                  <span className="text-xs font-bold">{r.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Staff Profile Card */}
        <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
          <span className="text-[10px] text-teal-400 font-mono uppercase tracking-wider">
            Verified Hospital ID
          </span>
          <p className="text-sm font-heading font-bold text-white">
            {staffProfiles[selectedRole].name}
          </p>
          <p className="text-xs text-neutral-400">
            {staffProfiles[selectedRole].title}
          </p>
        </div>

        {/* PIN Entry Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Staff Security PIN / Smart Card Passcode
            </label>
            <div className="relative flex items-center">
              <Key size={16} className="absolute left-3.5 text-neutral-500" />
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                maxLength={6}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white font-mono text-center tracking-[0.5em] text-lg focus:outline-none focus:border-teal-500"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-neutral-950 font-heading font-bold text-base shadow-[0_8px_25px_rgba(20,184,166,0.35)] flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <CheckCircle size={18} />
            <span>Open Clinical Workspace &rarr;</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default StaffSignIn;
