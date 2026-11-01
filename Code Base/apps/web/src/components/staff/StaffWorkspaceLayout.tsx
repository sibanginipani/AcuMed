import React from 'react';
import { 
  LayoutDashboard, 
  ListOrdered, 
  FileText, 
  Users, 
  BarChart3, 
  ShieldCheck, 
  FlaskConical, 
  HelpCircle, 
  Lock,
  User,
  ShieldAlert
} from 'lucide-react';
import { UserRole } from '../../types';
import { isSupabaseConfigured } from '../../lib/supabase';

export type StaffTab = 
  | 'OVERVIEW' 
  | 'CARE_QUEUE' 
  | 'CLINICAL_NOTES' 
  | 'REGISTRATION' 
  | 'HOSPITAL_INSIGHTS' 
  | 'ACCESS_AUDIT';

export const TAB_ROLE_PERMISSIONS: Record<StaffTab, UserRole[]> = {
  OVERVIEW: ['DOCTOR', 'ADMIN'],
  CARE_QUEUE: ['DOCTOR', 'NURSE', 'SENIOR_NURSE', 'ADMIN'],
  CLINICAL_NOTES: ['DOCTOR'],
  REGISTRATION: ['VOLUNTEER', 'ADMIN', 'DOCTOR', 'NURSE', 'SENIOR_NURSE'],
  HOSPITAL_INSIGHTS: ['ADMIN'],
  ACCESS_AUDIT: ['IT_COMPLIANCE', 'ADMIN'],
};

interface StaffWorkspaceLayoutProps {
  currentTab: StaffTab;
  onSelectTab: (tab: StaffTab) => void;
  staffRole?: UserRole;
  staffName?: string;
  onLockSession: () => void;
  breadcrumb?: string;
  children: React.ReactNode;
}

export const StaffWorkspaceLayout: React.FC<StaffWorkspaceLayoutProps> = ({
  currentTab,
  onSelectTab,
  staffRole = 'DOCTOR',
  staffName = 'Dr. Debi Prasad Jena, MD',
  onLockSession,
  breadcrumb = 'AcuMed / Doctor • D-003',
  children,
}) => {
  const navItems: { tab: StaffTab; label: string; icon: any }[] = [
    { tab: 'OVERVIEW', label: 'Overview', icon: LayoutDashboard },
    { tab: 'CARE_QUEUE', label: 'Care queue', icon: ListOrdered },
    { tab: 'CLINICAL_NOTES', label: 'Clinical notes', icon: FileText },
    { tab: 'REGISTRATION', label: 'Registration', icon: Users },
    { tab: 'HOSPITAL_INSIGHTS', label: 'Hospital insights', icon: BarChart3 },
    { tab: 'ACCESS_AUDIT', label: 'Access & audit', icon: ShieldCheck },
  ];

  return (
    <div className="w-full min-h-screen bg-[#F6F7F3] flex flex-col md:flex-row font-sans text-[#203B38] select-none">
      {/* 250px Left Navigation Sidebar */}
      <aside className="w-full md:w-[250px] bg-[#F6F7F3] border-r border-[#DCE5DE] p-6 flex flex-col justify-between shrink-0">
        <div>
          {/* Brand */}
          <div className="flex items-center gap-2 mb-4">
            <div className="h-7 w-7 rounded-lg bg-[#28665C] flex items-center justify-center text-white font-black text-base">
              ✚
            </div>
            <span className="font-heading font-black text-xl text-[#203B38] tracking-tight">
              AcuMed
            </span>
          </div>

          {/* Subtitle & Status Pill */}
          <div className="space-y-2 mb-6">
            <div>
              <p className="text-[13px] font-bold text-[#203B38] leading-tight">District Hospital OPD</p>
              <p className="text-[11px] text-[#657671]">Kendrapara • Clinical Pilot</p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isSupabaseConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
              <span className="text-[10px] font-mono font-bold tracking-wider text-[#28665C] uppercase">
                {isSupabaseConfigured ? 'Supabase Auth RBAC' : 'Sandbox Session'}
              </span>
            </div>
          </div>

          {/* Navigation Links with RBAC indicators */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.tab;
              const isAllowed = TAB_ROLE_PERMISSIONS[item.tab].includes(staffRole);

              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => onSelectTab(item.tab)}
                  className={`w-full h-10 px-3.5 rounded-xl flex items-center justify-between text-[13px] font-semibold transition-all text-left ${
                    isActive
                      ? 'bg-[#E7F0E9] text-[#203B38] font-bold'
                      : 'text-[#657671] hover:bg-slate-100 hover:text-[#203B38]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={17} className={isActive ? 'text-[#28665C]' : 'text-[#657671]'} />
                    <span>{item.label}</span>
                  </div>

                  {!isAllowed && (
                    <span title="Restricted role access" className="text-slate-400">
                      <Lock size={13} />
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Profile & Lock Session */}
        <div className="pt-6 border-t border-[#DCE5DE] space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] flex items-center justify-center text-[#28665C]">
              <User size={16} />
            </div>
            <div className="overflow-hidden">
              <p className="text-[12px] font-bold text-[#203B38] truncate">{staffName}</p>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-[#28665C] font-semibold uppercase tracking-wider">
                  {staffRole}
                </span>
                <span className="text-[9px] text-[#657671]">• Verified</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLockSession}
            className="w-full flex items-center gap-2 text-[12px] font-bold text-[#657671] hover:text-[#28665C] transition-colors py-1.5"
          >
            <Lock size={14} />
            <span>Lock workspace session</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace Body */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Breadcrumb Bar */}
        <header className="h-14 px-8 border-b border-[#DCE5DE] flex items-center justify-between shrink-0 bg-[#F6F7F3]">
          <div className="text-[12px] font-medium text-[#657671]">
            {breadcrumb}
          </div>

          <div className="flex items-center gap-4 text-[12px]">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] text-[#28665C] font-semibold text-[11px]">
              <FlaskConical size={13} />
              <span>DPDP 2023 Compliant</span>
            </span>

            <span className="text-[#657671] font-mono text-[11px] hidden sm:inline">
              ISO 13485 Audit Mode
            </span>

            <button
              type="button"
              className="text-[#657671] hover:text-[#203B38] transition-colors"
              title="Help & documentation"
            >
              <HelpCircle size={16} />
            </button>
          </div>
        </header>

        {/* Inner Content Area */}
        <div className="flex-1 p-6 sm:p-8 overflow-y-auto">
          {children}
        </div>

        {/* Bottom Disclaimer */}
        <footer className="px-8 py-3 border-t border-[#DCE5DE] flex items-center justify-between text-[11px] text-[#657671] bg-[#F6F7F3] shrink-0">
          <span>Decision support only • Clinical rules and values are draft, pending advisor sign-off.</span>
          <span>Not for live patient care</span>
        </footer>
      </main>
    </div>
  );
};

export default StaffWorkspaceLayout;
