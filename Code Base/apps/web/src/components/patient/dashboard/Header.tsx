import React from 'react';
import { MapPin, Bell, User } from 'lucide-react';
import { Language } from '../../../types';

interface HeaderProps {
  hospitalName?: string;
  unreadNotificationsCount?: number;
  hasProfileNotification?: boolean;
  onNotificationClick?: () => void;
  onProfileClick?: () => void;
  onScanClick?: () => void;
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
}

export const Header: React.FC<HeaderProps> = ({
  hospitalName = 'District Hospital, Kendrapara',
  unreadNotificationsCount = 0,
  hasProfileNotification = false,
  onNotificationClick,
  onProfileClick,
  onScanClick,
  currentLanguage,
  onLanguageChange,
}) => {
  return (
    <header className="w-full bg-[#F5F7FB] px-4 pt-3 pb-2 flex items-center justify-between sticky top-0 z-20">
      {/* Left: App Logo + AcuMed Title + Hospital Location */}
      <div className="flex items-center gap-3">
        {/* Interactive Blue Squircle Logo with Medical Cross & ECG — Clickable to Scan Document */}
        <button
          type="button"
          onClick={onScanClick}
          className="w-11 h-11 rounded-2xl bg-[#2878C7] bg-gradient-to-br from-[#2D82D6] to-[#1C64B0] text-white flex items-center justify-center shadow-sm shadow-blue-500/20 shrink-0 hover:scale-105 active:scale-95 transition-all cursor-pointer relative group"
          title="Scan Prescription / Report (Gemini AI OCR)"
          aria-label="Scan Prescription / Report"
        >
          <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none">
            <defs>
              <linearGradient id="headerLogoEcgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#257ED4" />
                <stop offset="100%" stopColor="#1861B1" />
              </linearGradient>
            </defs>
            {/* Solid Bold White Medical Cross with Rounded Arm Caps */}
            <rect x="8.5" y="3.5" width="7" height="17" rx="2.2" fill="#FFFFFF" />
            <rect x="3.5" y="8.5" width="17" height="7" rx="2.2" fill="#FFFFFF" />
            {/* Inset Royal Blue Heartbeat / ECG Waveform Line */}
            <path
              d="M5.2 13.5H9.2L10.8 8.8L12.8 17.5L14.6 11.2L15.6 13.5H18.8"
              stroke="url(#headerLogoEcgGrad)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="sr-only">Scan Document</span>
        </button>

        <div className="flex flex-col">
          <h1 className="text-[19px] font-bold text-[#172B45] tracking-tight leading-tight">
            AcuMed
          </h1>
          <div className="flex items-center gap-1 text-[#64748B]">
            <MapPin size={11} className="text-[#64748B] shrink-0" />
            <span className="text-[11px] font-medium leading-none">
              {hospitalName}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Language Pill Selector + Notification Bell + Profile Avatar */}
      <div className="flex items-center gap-2">
        {/* Compact Language Selector */}
        <div className="flex items-center bg-white rounded-full p-0.5 border border-[#E4EAF2] text-[10px] font-bold shadow-2xs">
          {(['en', 'or', 'hi'] as Language[]).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onLanguageChange(lang)}
              className={`px-2 py-0.5 rounded-full transition-all ${
                currentLanguage === lang
                  ? 'bg-[#2878C7] text-white shadow-2xs'
                  : 'text-[#64748B] hover:text-[#172B45]'
              }`}
            >
              {lang === 'en' ? 'EN' : lang === 'or' ? 'ଓଡ଼ିଆ' : 'हिन्दी'}
            </button>
          ))}
        </div>

        {/* Notification Bell with Red Badge Dot */}
        <button
          type="button"
          onClick={onNotificationClick}
          aria-label="Notifications"
          className="w-10 h-10 rounded-full bg-white border border-[#E4EAF2] shadow-2xs flex items-center justify-center text-[#172B45] relative hover:bg-slate-50 active:scale-95 transition-all"
        >
          <Bell size={18} className="text-[#172B45]" />
          {unreadNotificationsCount > 0 && (
            <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48] absolute top-2 right-2 border-2 border-white" />
          )}
        </button>

        {/* Profile Avatar with Green Dot (active only until profile is visited) */}
        <button
          type="button"
          onClick={onProfileClick}
          aria-label="Patient Profile"
          className="w-10 h-10 rounded-full bg-white border border-[#E4EAF2] shadow-2xs flex items-center justify-center relative hover:bg-slate-50 active:scale-95 transition-all"
        >
          <div className="w-8 h-8 rounded-full bg-[#EAF3FF] flex items-center justify-center text-[#2878C7]">
            <User size={18} />
          </div>
          {hasProfileNotification && (
            <span className="w-2.5 h-2.5 rounded-full bg-[#299764] absolute bottom-0.5 right-0.5 border-2 border-white" />
          )}
        </button>
      </div>
    </header>
  );
};
