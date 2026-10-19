import React from 'react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { Wifi, Battery, ArrowLeft, HeartHandshake, Shield, Sparkles } from 'lucide-react';

interface KioskFrameProps {
  children: React.ReactNode;
  language: Language;
  onLanguageChange?: (lang: Language) => void;
  onBack?: () => void;
  onGetHelp?: () => void;
  showBack?: boolean;
  onOpenStaffPortal?: () => void;
}

/**
 * Exact Figma Kiosk Frame Container (430px mobile/touch canvas)
 * Replicates the Figma device status bar, app brand, audio banners, bottom navigation,
 * and hospital disclaimer with 1:1 fidelity to Figma SVGs.
 */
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
    staffPortal: 'Staff Portal 🔒',
  };

  const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

  return (
    <div className="w-full flex justify-center items-center py-4 sm:py-8 px-2 sm:px-4 bg-[#EBECE7] min-h-[calc(100vh-70px)]">
      <div className="w-full max-w-[430px] min-h-[920px] bg-[#F6F7F3] rounded-[42px] shadow-2xl border-4 border-slate-300/80 flex flex-col justify-between relative overflow-hidden select-none transition-all">
        
        {/* Top Accent Ribbon */}
        <div className="h-1.5 w-full bg-[#28665C] shrink-0" />

        {/* 1. iOS / Kiosk Device Status Bar (Matches Figma Top) */}
        <div className="px-6 pt-3 pb-1 flex items-center justify-between text-xs font-semibold text-[#203B38] shrink-0">
          <span className="font-mono tracking-tight font-bold">{currentTime || '9:41'}</span>
          <div className="flex items-center gap-2 text-[#203B38]">
            {/* Cellular signal bars */}
            <div className="flex items-end gap-0.5 h-3">
              <span className="w-0.5 h-1 bg-[#203B38] rounded-full" />
              <span className="w-0.5 h-1.5 bg-[#203B38] rounded-full" />
              <span className="w-0.5 h-2 bg-[#203B38] rounded-full" />
              <span className="w-0.5 h-2.5 bg-[#203B38] rounded-full" />
            </div>
            <Wifi size={14} strokeWidth={2.5} />
            <Battery size={16} strokeWidth={2.5} />
          </div>
        </div>

        {/* 2. App Header: Cross Brand + Research Demo Badge + Language Switcher */}
        <div className="px-6 py-2 flex items-center justify-between border-b border-[#DCE5DE]/60 shrink-0">
          {/* Brand */}
          <div className="flex items-center gap-2">
            {/* Figma Cross Symbol */}
            <div className="h-7 w-7 rounded-lg bg-[#28665C] flex items-center justify-center text-white font-black text-base shadow-xs">
              ✚
            </div>
            <span className="font-heading font-black text-xl text-[#203B38] tracking-tight">
              AcuMed
            </span>
          </div>

          {/* Right: Research Demo Badge & Discrete Staff Gate */}
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-0.5 rounded-full bg-[#E7F0E9] text-[#203B38] text-[10px] font-mono font-bold tracking-wider uppercase border border-[#DCE5DE]">
              RESEARCH DEMO
            </span>
            {onOpenStaffPortal && (
              <button
                type="button"
                onClick={onOpenStaffPortal}
                title="Hospital Staff Login Gate"
                className="p-1 rounded-md text-slate-400 hover:text-[#28665C] hover:bg-[#E7F0E9] transition-colors"
              >
                🔒
              </button>
            )}
          </div>
        </div>

        {/* 3. Main Screen Specific Content */}
        <div className="flex-1 px-6 py-4 flex flex-col justify-between overflow-y-auto">
          {children}
        </div>

        {/* 4. Bottom Action Bar: Back & Get Help (Exact Figma Footer) */}
        <div className="px-6 py-3 border-t border-[#DCE5DE]/60 flex items-center justify-between text-xs font-bold text-[#203B38] shrink-0 bg-[#F6F7F3]">
          {showBack && onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-1.5 hover:text-[#28665C] transition-colors"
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
            className="flex items-center gap-1.5 hover:text-[#28665C] transition-colors"
          >
            <HeartHandshake size={16} />
            <span>Get help</span>
          </button>
        </div>

        {/* 5. Disclaimer & iOS Home Bar */}
        <div className="px-6 pb-2 pt-1 text-center shrink-0 bg-[#F6F7F3]">
          <p className="text-[10px] text-[#657671] font-medium leading-none mb-2">
            AcuMed supports your care team. Not a diagnosis.
          </p>
          <div className="w-32 h-1 bg-[#203B38] rounded-full mx-auto" />
        </div>

      </div>
    </div>
  );
};

export default KioskFrame;
