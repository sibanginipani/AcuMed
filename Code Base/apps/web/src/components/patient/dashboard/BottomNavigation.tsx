import React from 'react';
import { Home, Plus, Calendar, FileText } from 'lucide-react';

export type NavigationTab = 'HOME' | 'HOSPITAL_VISIT' | 'RECORDS';

interface BottomNavigationProps {
  activeTab?: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  onPlusAction: () => void;
}

/**
 * Bottom Navigation Bar
 * Matches Section 10 and reference image:
 * - Fixed bottom navigation bar with rounded top and subtle shadow
 * - Left: Home (Active with light blue pill background #E9F4FF & blue text #1688E8)
 * - Centre: Floating circular '+' button (#1688E8) + Hospital Visit label & icon
 * - Right: Records (Document icon & slate label)
 */
export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab = 'HOME',
  onSelectTab,
  onPlusAction,
}) => {
  return (
    <nav 
      aria-label="Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 max-w-xl mx-auto bg-white/95 backdrop-blur-md rounded-t-[28px] border-t border-[#E5EBF3] shadow-[0_-8px_30px_rgba(16,29,58,0.06)] px-6 py-2 z-30 select-none pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-3 items-center relative">
        
        {/* 1. Home Tab (Active Pill Highlight) */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => onSelectTab('HOME')}
            className={`flex flex-col items-center justify-center transition-all ${
              activeTab === 'HOME'
                ? 'bg-[#E9F4FF] text-[#1688E8] px-5 py-1.5 rounded-2xl border border-[#D0E6FC] shadow-2xs'
                : 'text-[#526582] hover:text-[#101D3A] py-1.5'
            }`}
          >
            <Home size={18} className={activeTab === 'HOME' ? 'text-[#1688E8] fill-[#1688E8]' : 'text-[#526582]'} />
            <span className="text-[11px] font-bold mt-0.5 leading-none">
              Home
            </span>
          </button>
        </div>

        {/* 2. Centre: Floating Circular '+' Button & Hospital Visit Label */}
        <div className="flex flex-col items-center justify-center relative">
          {/* Floating Action Button */}
          <button
            type="button"
            onClick={onPlusAction}
            aria-label="Start hospital visit or check-in"
            className="relative -top-4 w-12 h-12 rounded-full bg-gradient-to-tr from-[#1688E8] to-[#38BDF8] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(22,136,232,0.4)] border-4 border-white hover:scale-105 active:scale-95 transition-all focus:outline-none focus:ring-2 focus:ring-[#1688E8]/40"
          >
            <Plus size={24} strokeWidth={2.8} />
          </button>

          {/* Hospital Visit Label with Calendar Icon */}
          <button
            type="button"
            onClick={() => onSelectTab('HOSPITAL_VISIT')}
            className="flex items-center gap-1 -mt-3.5 text-[#101D3A] hover:text-[#1688E8] transition-colors"
          >
            <Calendar size={12} className="text-[#526582]" />
            <span className="text-[11px] font-bold tracking-tight">
              Hospital Visit
            </span>
          </button>
        </div>

        {/* 3. Records Tab */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => onSelectTab('RECORDS')}
            className={`flex flex-col items-center justify-center transition-all ${
              activeTab === 'RECORDS'
                ? 'bg-[#E9F4FF] text-[#1688E8] px-5 py-1.5 rounded-2xl border border-[#D0E6FC] shadow-2xs'
                : 'text-[#526582] hover:text-[#101D3A] py-1.5'
            }`}
          >
            <FileText size={18} className={activeTab === 'RECORDS' ? 'text-[#1688E8]' : 'text-[#526582]'} />
            <span className="text-[11px] font-semibold mt-0.5 leading-none">
              Records
            </span>
          </button>
        </div>

      </div>
    </nav>
  );
};

