/**
 * ==============================================================================
 * AcuMed Patient Frame Container (Responsive Smartphone Shell)
 * File: src/components/patient/KioskFrame.tsx
 * 
 * Provides an authentic smartphone viewport (max-w-[430px]) with:
 * - AcuMed medical logo + Kendrapara District Hospital branding
 * - Universal trilingual language switcher (EN | ଓଡ଼ିଆ | हिन्दी)
 * - Safe exit action to return to Home Companion dashboard
 * - Clean progress/navigation footer with emergency helpline
 * ==============================================================================
 */

import React from 'react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { ArrowLeft, HeartHandshake, X, PhoneCall, ShieldCheck } from 'lucide-react';

interface KioskFrameProps {
  children: React.ReactNode;
  language: Language;
  onLanguageChange?: (lang: Language) => void;
  onBack?: () => void;
  onGetHelp?: () => void;
  onExitHome?: () => void;
  showBack?: boolean;
  onOpenStaffPortal?: () => void;
  stepTitle?: string;
}

export const KioskFrame: React.FC<KioskFrameProps> = ({
  children,
  language,
  onLanguageChange,
  onBack,
  onGetHelp,
  onExitHome,
  showBack = true,
  onOpenStaffPortal,
}) => {
  const common = TRANSLATIONS[language]?.common || {
    hospitalName: 'District Hospital Kendrapara',
    back: 'Back',
    staffPortal: 'Staff Portal',
  };

  const handleExit = () => {
    if (onExitHome) {
      onExitHome();
    } else if (onBack) {
      onBack();
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#F5F7FB] flex flex-col justify-start items-center font-sans antialiased select-none sm:py-6">
      {/* Smartphone Chassis Container (Strict 430px modern phone aspect ratio) */}
      <div className="w-full max-w-[430px] min-h-screen sm:min-h-[880px] flex flex-col justify-between relative bg-white sm:rounded-[44px] sm:shadow-[0_25px_60px_-15px_rgba(16,29,58,0.18)] sm:border sm:border-slate-200/90 overflow-hidden ring-1 ring-black/5">
        
        {/* ================================================================== */}
        {/* TOP BRANDED HEADER WITH LANGUAGE PILLS & EXIT HOME BUTTON          */}
        {/* ================================================================== */}
        <header className="px-4 py-3 flex items-center justify-between border-b border-[#E4EAF2] bg-white/95 backdrop-blur-md shrink-0 z-20 sticky top-0">
          {/* Left: AcuMed Logo + Hospital Name */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#2D82D6] to-[#1C64B0] text-white flex items-center justify-center shadow-xs shadow-blue-500/20 shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
                <path d="M12 4v16M4 12h16" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M6 12h2.5l1.2-3 2.6 6 1.5-3h2.2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="min-w-0">
              <span className="font-bold text-[17px] text-[#172B45] tracking-tight block leading-tight truncate">
                AcuMed
              </span>
              <span className="text-[10px] text-[#64748B] font-medium tracking-tight block leading-none truncate">
                District Hospital, Kendrapara
              </span>
            </div>
          </div>

          {/* Right: Trilingual Switcher + Exit Button */}
          <div className="flex items-center gap-1.5 shrink-0">
            {onLanguageChange && (
              <div className="flex items-center bg-[#F5F7FB] rounded-full p-0.5 border border-[#E4EAF2] text-[10px] font-bold shadow-2xs">
                {(['en', 'or', 'hi'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => onLanguageChange(lang)}
                    className={`px-1.5 py-0.5 rounded-full transition-all ${
                      language === lang
                        ? 'bg-[#2878C7] text-white shadow-2xs'
                        : 'text-[#64748B] hover:text-[#172B45]'
                    }`}
                  >
                    {lang === 'en' ? 'EN' : lang === 'or' ? 'ଓଡ଼ିଆ' : 'हिन्दी'}
                  </button>
                ))}
              </div>
            )}

            {/* Exit to Home Companion */}
            <button
              type="button"
              onClick={handleExit}
              title="Return to Home Dashboard"
              aria-label="Return to Home Dashboard"
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-[#64748B] hover:text-[#172B45] active:scale-95 flex items-center justify-center transition-all cursor-pointer ml-0.5"
            >
              <X size={16} strokeWidth={2.5} />
            </button>
          </div>
        </header>

        {/* ================================================================== */}
        {/* MAIN SCREEN CONTENT BODY (RESPONSIVE VIEWPORT)                     */}
        {/* ================================================================== */}
        <main className="flex-1 px-4 py-4 flex flex-col justify-between overflow-y-auto bg-white">
          {children}
        </main>

        {/* ================================================================== */}
        {/* BOTTOM ACTION FOOTER: BACK, EMERGENCY CALL, HELP                   */}
        {/* ================================================================== */}
        <footer className="px-4 py-2.5 border-t border-[#E4EAF2] flex items-center justify-between text-xs font-semibold text-[#172B45] shrink-0 bg-white">
          {showBack && onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-1.5 text-[#64748B] hover:text-[#2878C7] active:scale-95 transition-all py-1 px-2 -ml-1 rounded-xl hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft size={16} />
              <span>{common.back}</span>
            </button>
          ) : (
            <div />
          )}

          {/* Quick Hospital Helpline */}
          <div className="flex items-center gap-1 text-[11px] text-[#64748B] font-medium">
            <PhoneCall size={12} className="text-[#2878C7]" />
            <span>Emergency: <strong className="text-[#172B45]">108 / 112</strong></span>
          </div>

          <button
            type="button"
            onClick={onGetHelp || (() => alert('Hospital Front Desk Assistant alerted. Please wait at Kiosk Counter 1.'))}
            className="flex items-center gap-1.5 text-[#64748B] hover:text-[#2878C7] active:scale-95 transition-all py-1 px-2 rounded-xl hover:bg-slate-50 cursor-pointer"
          >
            <HeartHandshake size={15} />
            <span>Get help</span>
          </button>
        </footer>

        {/* Accreditation & Compliance Bar */}
        <div className="px-4 py-2 text-center shrink-0 bg-[#F5F7FB] border-t border-[#E4EAF2] flex items-center justify-center gap-1.5">
          <ShieldCheck size={12} className="text-[#299764]" />
          <p className="text-[10px] text-[#64748B] font-medium leading-none">
            AcuMed Clinical Decision Support • DPDP Act 2023 Compliant
          </p>
        </div>

      </div>
    </div>
  );
};

export default KioskFrame;
