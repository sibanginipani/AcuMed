import React from 'react';
import { MapPin, Bell, User, Globe } from 'lucide-react';
import { Language } from '../../../types';

interface HeaderProps {
  hospitalName?: string;
  unreadNotificationsCount?: number;
  onNotificationClick?: () => void;
  onProfileClick?: () => void;
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
}

/**
 * Patient Dashboard Header
 * Matches Section 4 and the reference mockup with District Hospital Kendrapara branding,
 * medical cross + ECG logo, notification bell with unread dot, and patient profile avatar with status.
 */
export const Header: React.FC<HeaderProps> = ({
  hospitalName = 'District Hospital, Kendrapara',
  unreadNotificationsCount = 2,
  onNotificationClick,
  onProfileClick,
  currentLanguage,
  onLanguageChange,
}) => {
  return (
    <header className="w-full bg-white/95 backdrop-blur-md px-4 sm:px-6 py-3 border-b border-[#E5EBF3] flex items-center justify-between sticky top-0 z-20 shadow-[0_2px_12px_rgba(16,29,58,0.03)]">
      {/* Left: Medical App Logo + Title + Hospital Location */}
      <div className="flex items-center gap-3">
        {/* Blue gradient squircle logo with medical cross & ECG */}
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#38BDF8] to-[#1688E8] text-white flex items-center justify-center shadow-md shadow-blue-500/25 shrink-0 border border-white/60">
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 4v16M4 12h16" />
            <path d="M7 12h2l1.5-3 3 6 1.5-3h2" stroke="#FFFFFF" strokeWidth="2.5" fill="none" />
          </svg>
        </div>

        <div>
          <h1 className="text-base sm:text-lg font-bold text-[#101D3A] tracking-tight leading-none">
            Home
          </h1>
          <div className="flex items-center gap-1 mt-1 text-[#526582]">
            <MapPin size={12} className="text-[#526582] shrink-0" />
            <span className="text-[11px] font-medium leading-none truncate max-w-[170px] sm:max-w-none">
              {hospitalName}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Language Pills + Notifications Bell + Patient Avatar */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Compact Language Selector */}
        <div className="hidden xs:flex items-center bg-[#F5F7FB] rounded-full p-0.5 border border-[#E5EBF3] text-[10px] font-bold">
          {(['en', 'hi', 'or'] as Language[]).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onLanguageChange(lang)}
              className={`px-2 py-0.5 rounded-full transition-all ${
                currentLanguage === lang
                  ? 'bg-[#1688E8] text-white shadow-xs'
                  : 'text-[#526582] hover:text-[#101D3A]'
              }`}
            >
              {lang === 'en' ? 'EN' : lang === 'hi' ? 'हिंदी' : 'ଓଡ଼ିଆ'}
            </button>
          ))}
        </div>

        {/* Notification Bell with unread indicator */}
        <button
          type="button"
          onClick={onNotificationClick}
          aria-label="View notifications"
          className="w-10 h-10 rounded-full bg-white border border-[#E5EBF3] shadow-xs flex items-center justify-center text-[#101D3A] relative hover:bg-slate-50 active:scale-95 transition-all"
        >
          <Bell size={18} className="text-[#101D3A]" />
          {unreadNotificationsCount > 0 && (
            <span className="w-2.5 h-2.5 rounded-full bg-[#D94B50] absolute top-2 right-2 border-2 border-white ring-1 ring-[#D94B50]/20" />
          )}
        </button>

        {/* Patient Profile Avatar with online green indicator */}
        <button
          type="button"
          onClick={onProfileClick}
          aria-label="View patient profile"
          className="w-10 h-10 rounded-full bg-white border border-[#E5EBF3] shadow-xs flex items-center justify-center relative hover:bg-slate-50 active:scale-95 transition-all"
        >
          <div className="w-8 h-8 rounded-full bg-[#E9F4FF] flex items-center justify-center text-[#1688E8]">
            <User size={18} />
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-[#24A765] absolute bottom-0.5 right-0.5 border-2 border-white ring-1 ring-[#24A765]/20" />
        </button>
      </div>
    </header>
  );
};

