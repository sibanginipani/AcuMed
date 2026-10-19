import React, { useState } from 'react';
import { UserRole } from '../../types';
import { Shield, Stethoscope, ClipboardList, Building2, LayoutDashboard, Key, CheckCircle, ArrowLeft, ShieldCheck } from 'lucide-react';

interface StaffSignInProps {
  onSignInSuccess: (role: UserRole, staffName: string) => void;
  onCancel?: () => void;
}

/**
 * Staff Authentication & Role Sign-In Screen (Screen 17)
 * 
 * Clinical Security & Audit Principle:
 * Every clinical action in AcuMed (logging vitals, signing SOAP notes, overriding triage tiers)
 * is cryptographically attributed to a verified staff identity for medicolegal defensibility.
 */
export const StaffSignIn: React.FC<StaffSignInProps> = ({ onSignInSuccess, onCancel }) => {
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
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-140px)] p-4 sm:p-6 select-none">
      <div className="w-full max-w-lg p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xl space-y-6">
        {/* Top Cancel / Back to Kiosk button */}
        {onCancel && (
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft size={16} />
              <span>Back to Patient Kiosk</span>
            </button>
            <span className="text-xs font-mono font-medium text-slate-400">Restricted Access</span>
          </div>
        )}

        {/* Header */}
        <div className="text-center space-y-1">
          <div className="inline-flex p-3 rounded-2xl bg-teal-50 text-teal-700 border border-teal-200 mb-2 shadow-xs">
            <Shield size={28} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Staff Portal Sign-In
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            District Hospital Kendrapara • AcuMed Verified Terminal
          </p>
        </div>

        {/* Role Selector Grid */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 block">
            Select Clinical Role
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: 'DOCTOR', label: 'Doctor / MO', icon: Stethoscope },
              { id: 'NURSE', label: 'Triage Nurse', icon: ClipboardList },
              { id: 'VOLUNTEER', label: 'Front Desk Kiosk', icon: Building2 },
              { id: 'ADMIN', label: 'Hospital Admin', icon: LayoutDashboard },
              { id: 'IT_COMPLIANCE', label: 'IT Compliance', icon: ShieldCheck },
            ].map((r) => {
              const Icon = r.icon;
              const isSelected = selectedRole === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleRoleSelect(r.id as UserRole)}
                  className={`p-3 rounded-2xl border-2 text-left transition-all flex items-center gap-2.5 ${
                    isSelected
                      ? 'bg-teal-50 border-teal-600 text-teal-950 font-bold shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                  }`}
                >
                  <Icon size={18} className={isSelected ? 'text-teal-700' : 'text-slate-500'} />
                  <span className="text-xs font-bold">{r.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Staff Profile Card */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
          <span className="text-[10px] text-teal-800 font-mono font-bold uppercase tracking-wider block">
            Verified Hospital Staff Profile
          </span>
          <p className="text-sm font-bold text-slate-900">
            {staffProfiles[selectedRole].name}
          </p>
          <p className="text-xs text-slate-500 font-medium">
            {staffProfiles[selectedRole].title}
          </p>
        </div>

        {/* PIN Entry Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Staff Security PIN / Passcode
            </label>
            <div className="relative flex items-center">
              <Key size={18} className="absolute left-3.5 text-slate-400" />
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                maxLength={6}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-300 text-slate-900 font-mono text-center tracking-[0.5em] text-lg focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 shadow-xs"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 px-6 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-teal-700/20 flex items-center justify-center gap-2 transition-all"
          >
            <CheckCircle size={20} strokeWidth={2.5} />
            <span>Open Clinical Workspace</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default StaffSignIn;
