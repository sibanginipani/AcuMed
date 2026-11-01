/**
 * AcuMed Protected Route & Clinical Role Authorization Guard
 *
 * Clinical & Governance Intent:
 * Under the DPDP Act 2023 and hospital clinical governance (ISO 13485):
 * 1. Clinical staff may only inspect patient health queues, vitals, or audit records
 *    commensurate with their licensed role.
 * 2. Doctors cannot be impeded from life-saving triage or EHR notes, but nurses must
 *    not access IT cryptographic audit ledgers, and volunteers cannot view confidential SOAP notes.
 * 3. Any unauthorized attempt is caught at the UI boundary and rendered with a transparent,
 *    auditable explanation and a one-click safe redirection to their authorized workspace.
 */

import React from 'react';
import { UserRole } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { ShieldAlert, ArrowLeft, LogOut, CheckCircle2 } from 'lucide-react';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  currentRole: UserRole;
  tabName: string;
  onNavigateAuthorized: (role: UserRole) => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  currentRole,
  tabName,
  onNavigateAuthorized,
  onSignOut,
  children,
}) => {
  const { staffProfile } = useAuth();
  const isAuthorized = allowedRoles.includes(currentRole);

  if (isAuthorized) {
    return <>{children}</>;
  }

  // Format readable role names
  const roleNameMap: Record<UserRole, string> = {
    DOCTOR: 'Doctor / Medical Officer',
    NURSE: 'Triage Nurse',
    SENIOR_NURSE: 'Senior Resuscitation Nurse',
    VOLUNTEER: 'Front Desk Volunteer',
    ADMIN: 'Hospital Administrator',
    IT_COMPLIANCE: 'IT & DPDP Compliance Officer',
    PATIENT: 'Patient / Kiosk User',
  };

  return (
    <div className="w-full max-w-3xl mx-auto my-8 p-8 rounded-3xl bg-white border border-rose-200 shadow-sm animate-in fade-in duration-200">
      <div className="flex items-start gap-4 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
          <ShieldAlert size={26} />
        </div>

        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-mono font-bold tracking-wider uppercase border border-rose-200 mb-2">
            DPDP ACT 2023 • CLINICAL PRIVILEGE BOUNDARY
          </span>
          <h2 className="text-2xl font-black text-[#203B38] tracking-tight">
            Restricted Clinical Workspace: {tabName}
          </h2>
          <p className="text-sm text-[#657671] mt-1 leading-relaxed">
            Your active clinical identity (
            <span className="font-semibold text-[#203B38]">
              {staffProfile?.fullName || 'Active Staff'}
            </span>
            ) carries the role of{' '}
            <span className="font-bold text-rose-600">
              {roleNameMap[currentRole] || currentRole}
            </span>
            , which does not have authorized clearance to access this department.
          </p>
        </div>
      </div>

      {/* Allowed Roles Matrix */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 mb-6">
        <p className="text-xs font-bold text-[#657671] uppercase tracking-wider mb-2.5">
          Permitted Roles for this Workspace:
        </p>
        <div className="flex flex-wrap gap-2">
          {allowedRoles.map((r) => (
            <span
              key={r}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-[#203B38]"
            >
              <CheckCircle2 size={13} className="text-emerald-600" />
              <span>{roleNameMap[r] || r}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={() => onNavigateAuthorized(currentRole)}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#28665C] hover:bg-[#20524a] text-white text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-sm"
        >
          <ArrowLeft size={16} />
          <span>Return to my authorized workspace</span>
        </button>

        <button
          type="button"
          onClick={onSignOut}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-slate-50 border border-[#DCE5DE] text-[#657671] text-sm font-bold flex items-center justify-center gap-2 transition-all"
        >
          <LogOut size={16} />
          <span>Switch clinical account</span>
        </button>
      </div>
    </div>
  );
};

