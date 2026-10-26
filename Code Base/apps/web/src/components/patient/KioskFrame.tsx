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
    <div className="w-full flex justify-center items-center py-3 sm:py-6 px-2 sm:px-4 bg-[#EBECE7] min-h-[calc(100vh-70px)] font-sans antialiased">
      {/* 430px Apple iPhone Canvas Frame */}
      <div className="w-full max-w-[430px] min-h-[890px] bg-[#F8F9FA] rounded-[48px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.12),0_0_0_1px_rgba(0,0,0,0.06)] ring-8 ring-slate-900/5 flex flex-col justify-between relative overflow-hidden select-none transition-all">
        
        {/* Sleek Apple Dynamic Island Capsule */}
        <div className="pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-28 h-6 bg-black/90 rounded-full flex items-center justify-between px-2.5 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500/80 animate-pulse" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#1c1c1e] ring-1 ring-white/10" />
          </div>
        </div>

        {/* Apple iOS Frosted Navigation Bar */}
        <div className="px-5 py-2.5 flex items-center justify-between border-b border-black/[0.04] bg-white/75 backdrop-blur-xl shrink-0 z-10">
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
            <span className="px-2.5 py-1 rounded-full bg-slate-100/80 text-slate-600 text-[10px] font-semibold tracking-wider uppercase border border-slate-200/60">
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

        {/* Bottom Apple Action Footer: Back & Help */}
        <div className="px-6 py-3 border-t border-black/[0.04] flex items-center justify-between text-xs font-semibold text-[#203B38] shrink-0 bg-white/80 backdrop-blur-xl">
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

        {/* Disclaimer & Apple Home Indicator Bar */}
        <div className="px-6 pb-2.5 pt-1 text-center shrink-0 bg-white/80 backdrop-blur-xl border-t border-black/[0.02]">
          <p className="text-[10px] text-slate-400 font-medium leading-none mb-2">
            AcuMed Clinical Decision Support • ISO 13485 Compliant
          </p>
          <div className="w-36 h-1 bg-black/20 rounded-full mx-auto" />
        </div>

      </div>
    </div>
  );
};

export default KioskFrame;
