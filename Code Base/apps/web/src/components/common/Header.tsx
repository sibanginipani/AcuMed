import React from 'react';
import { Language, UserRole } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { 
  Activity, 
  Languages, 
  PhoneCall, 
  Lock, 
  LogOut, 
  UserCheck, 
  Stethoscope, 
  ClipboardList, 
  LayoutDashboard, 
  ShieldCheck,
  Building2,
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
  onOpenStaffPortal?: () => void;
  onSignOutStaff?: () => void;
}

/**
 * Clean, Trustworthy Clinical Command Header (Gov & Healthcare Redesign Style)
 * 
 * Role Isolation Rules:
 * - When in PATIENT mode: ONLY hospital branding, language selector, emergency hotline,
 *   and a discrete "Staff Access 🔒" link are visible. Patients CANNOT see doctor/nurse boards.
 * - When in STAFF mode: Displays active staff identity, verified license, role switch,
 *   and a "Sign Out to Kiosk" button.
 */
export const Header: React.FC<HeaderProps> = ({
  currentRole,
  currentLanguage,
  onRoleChange,
  onLanguageChange,
  isElderlyMode = false,
  onToggleElderlyMode,
  activePatientToken = 42,
  onOpenStaffPortal,
  onSignOutStaff,
}) => {
  const t = TRANSLATIONS[currentLanguage].common;
  const isPatientMode = currentRole === 'PATIENT';

  const languages: Array<{ code: Language; label: string; native: string }> = [
    { code: 'or', label: 'Odia', native: 'ଓଡ଼ିଆ' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
    { code: 'en', label: 'English', native: 'English' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
        
        {/* Left: Hospital Brand & Civic Crest */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center shadow-md shadow-teal-600/20 text-white shrink-0">
            <Activity className="h-5 w-5" strokeWidth={2.5} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-heading font-black text-lg text-slate-900 tracking-tight">
                AcuMed
              </span>
              <span className="hidden sm:inline-flex text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                AI Triage OS
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium line-clamp-1">
              {t.hospitalName} • {t.subDistrict}
            </p>
          </div>
        </div>

        {/* Right: Role-Dependent Control Group */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* PATIENT KIOSK HEADER CONTROLS */}
          {isPatientMode ? (
            <>
              {/* Emergency 108 Hotline */}
              <a
                href="tel:108"
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold transition-colors"
                title="Call 108 Emergency Ambulance"
              >
                <PhoneCall size={14} className="text-red-600" />
                <span>{t.emergencyCall}</span>
              </a>

              {/* Language Switcher Pills */}
              <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => onLanguageChange(lang.code)}
                    className={`px-2.5 sm:px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                      currentLanguage === lang.code
                        ? 'bg-white text-teal-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lang.native}
                  </button>
                ))}
              </div>

              {/* Senior Citizen / High-Contrast Mode Toggle */}
              {onToggleElderlyMode && (
                <button
                  type="button"
                  onClick={onToggleElderlyMode}
                  title="Senior Citizen Large-Text Mode"
                  className={`p-2 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1.5 ${
                    isElderlyMode
                      ? 'bg-amber-100 text-amber-900 border-amber-300'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Accessibility size={16} />
                  <span className="hidden md:inline">
                    {isElderlyMode ? 'ବରିଷ୍ଠ ମୋଡ୍ ଅନ୍' : 'ବରିଷ୍ଠ ନାଗରିକ'}
                  </span>
                </button>
              )}

              {/* Secure Staff Portal Entry (Discrete Link) */}
              <button
                type="button"
                onClick={onOpenStaffPortal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 border border-slate-200 hover:border-teal-300 text-xs font-semibold transition-all"
                title="Hospital Staff Authentication Gateway"
              >
                <Lock size={13} />
                <span className="hidden sm:inline">{t.staffPortal}</span>
              </button>
            </>
          ) : (
            /* HOSPITAL STAFF PORTAL HEADER (DOCTOR / NURSE / ADMIN / IT) */
            <>
              {/* Active Role Indicator */}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-teal-50 border border-teal-200 text-teal-800">
                <UserCheck size={16} className="text-teal-600" />
                <div className="text-left hidden sm:block">
                  <span className="text-[10px] text-teal-600 uppercase font-mono font-bold block leading-none">
                    Verified Staff Session
                  </span>
                  <span className="text-xs font-bold text-slate-900">
                    {currentRole === 'DOCTOR' && 'Dr. Debi Prasad Jena, MD (Attending)'}
                    {currentRole === 'NURSE' && 'Nurse Sunita Rout, RN (Triage Desk)'}
                    {currentRole === 'VOLUNTEER' && 'Front Desk Assistant Kalandi'}
                    {currentRole === 'ADMIN' && 'Dr. S. S. Mishra (CDMO Hospital Admin)'}
                    {currentRole === 'IT_COMPLIANCE' && 'Aniket Mohanty (IT & DPDP Officer)'}
                  </span>
                </div>
              </div>

              {/* Staff Workspaces Switcher (Only visible to authenticated staff) */}
              <div className="hidden lg:flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => onRoleChange('DOCTOR')}
                  className={`px-2.5 py-1 rounded-xl transition-all ${
                    currentRole === 'DOCTOR' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Doctor Cockpit
                </button>
                <button
                  type="button"
                  onClick={() => onRoleChange('NURSE')}
                  className={`px-2.5 py-1 rounded-xl transition-all ${
                    currentRole === 'NURSE' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Nurse Station
                </button>
                <button
                  type="button"
                  onClick={() => onRoleChange('VOLUNTEER')}
                  className={`px-2.5 py-1 rounded-xl transition-all ${
                    currentRole === 'VOLUNTEER' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Front Desk
                </button>
                <button
                  type="button"
                  onClick={() => onRoleChange('ADMIN')}
                  className={`px-2.5 py-1 rounded-xl transition-all ${
                    currentRole === 'ADMIN' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => onRoleChange('IT_COMPLIANCE')}
                  className={`px-2.5 py-1 rounded-xl transition-all ${
                    currentRole === 'IT_COMPLIANCE' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  IT Audit
                </button>
              </div>

              {/* Sign Out Back to Patient Kiosk */}
              <button
                type="button"
                onClick={onSignOutStaff}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700 border border-slate-200 hover:border-red-200 text-xs font-bold transition-all"
                title="Log out of Staff Session and return to Public Patient Kiosk"
              >
                <LogOut size={14} />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          )}

        </div>
      </div>
    </header>
  );
};

export default Header;
