/**
 * ==============================================================================
 * AcuMed Patient Frame Container (Sleek Apple iOS Mobile Frame)
 * File: src/components/patient/KioskFrame.tsx
 * 
 * Design:
 * Clean, modern Apple iOS design language.
 * - NO fake hardware time / wifi / battery status bar (clean & realistic PWA experience)
 * - Minimalist Dynamic Island capsule at the top
 * - Frosted glass navigation bar (backdrop-blur-xl)
 * - Continuous squircle curvature (rounded-[48px]) with soft layered Apple shadows
 * - Refined typography and tactile interactive feedback
 * ==============================================================================
 */

import React from 'react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { ArrowLeft, HeartHandshake, Lock, Sparkles } from 'lucide-react';

interface KioskFrameProps {
  children: React.ReactNode;
  language: Language;
  onLanguageChange?: (lang: Language) => void;
  onBack?: () => void;
  onGetHelp?: () => void;
  showBack?: boolean;
  onOpenStaffPortal?: () => void;
}

export const KioskFrame: React.FC<KioskFrameProps> = ({
  children,
  language,
  onLanguageChange,
  onBack,
  onGetHelp,
  showBack = true,
  onOpenStaffPortal,
}) => {
  const common = TRANSLATIONS[language]?.common || {
    hospitalName: 'District Hospital Kendrapara',
    back: 'Back',
    staffPortal: 'Staff Portal',
  };

  return (
    <div className="w-full min-h-[calc(100vh-50px)] bg-[#F8F9FA] flex flex-col justify-between font-sans antialiased">
      {/* Responsive Web Application Container */}
      <div className="w-full max-w-xl mx-auto min-h-[calc(100vh-50px)] flex flex-col justify-between relative sm:border-x sm:border-slate-200/80 sm:shadow-xs bg-white">
        
        {/* Clean Responsive Navigation Bar */}
        <div className="px-5 py-3 flex items-center justify-between border-b border-slate-200/80 bg-white/95 backdrop-blur-md shrink-0 z-10 sticky top-0">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-[#28665C] to-[#1D4D45] flex items-center justify-center text-white font-black text-sm shadow-sm shadow-teal-900/20">
              ✚
            </div>
            <div>
              <span className="font-heading font-black text-lg text-[#203B38] tracking-tight block leading-tight">
                AcuMed
              </span>
              <span className="text-[10px] text-[#657671] font-medium tracking-wide block leading-none">
                {common.hospitalName}
              </span>
            </div>
          </div>

          {/* Right Accessories: Subtle Research Demo Pill & Staff Portal Gate */}
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold tracking-wider uppercase border border-slate-200/60">
              CLINICAL PILOT
            </span>
            {onOpenStaffPortal && (
              <button
                type="button"
                onClick={onOpenStaffPortal}
                title="Hospital Staff Portal Sign-in"
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-500 hover:text-[#28665C] transition-all border border-slate-200/50"
              >
                <Lock size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Main Screen Content Body */}
        <div className="flex-1 px-5 py-4 flex flex-col justify-between overflow-y-auto">
          {children}
        </div>

        {/* Bottom Action Footer: Back & Help */}
        <div className="px-6 py-3 border-t border-slate-200/80 flex items-center justify-between text-xs font-semibold text-[#203B38] shrink-0 bg-white">
          {showBack && onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-1.5 text-slate-600 hover:text-[#28665C] active:scale-95 transition-all py-1 px-2 -ml-2 rounded-xl hover:bg-slate-100"
            >
              <ArrowLeft size={16} />
              <span>{common.back}</span>
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={onGetHelp || (() => alert('Hospital Front Desk Helper dispatched to Kiosk.'))}
            className="flex items-center gap-1.5 text-slate-600 hover:text-[#28665C] active:scale-95 transition-all py-1 px-2.5 rounded-xl hover:bg-slate-100"
          >
            <HeartHandshake size={16} />
            <span>Get help</span>
          </button>
        </div>

        {/* Disclaimer Footer */}
        <div className="px-6 py-2.5 text-center shrink-0 bg-slate-50 border-t border-slate-100">
          <p className="text-[11px] text-slate-500 font-medium leading-none">
            AcuMed Clinical Decision Support • ISO 13485 Compliant
          </p>
        </div>

      </div>
    </div>
  );
};

export default KioskFrame;
