import React from 'react';
import { Home, Plus, Folder } from 'lucide-react';
import { Language } from '../../../types';

export type NavigationTab = 'HOME' | 'HOSPITAL_VISIT' | 'RECORDS';

interface BottomNavigationProps {
  activeTab?: NavigationTab;
  language?: Language;
  onSelectTab: (tab: NavigationTab) => void;
  onPlusAction: () => void;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab = 'HOME',
  language = 'en',
  onSelectTab,
  onPlusAction,
}) => {
  const t = {
    en: {
      home: 'Home',
      hospitalVisit: 'Hospital Visit',
      records: 'Records',
    },
    or: {
      home: 'ହୋମ୍',
      hospitalVisit: 'ହସ୍ପିଟାଲ୍ ଭିଜିଟ୍',
      records: 'ରେକର୍ଡ',
    },
    hi: {
      home: 'होम',
      hospitalVisit: 'अस्पताल विज़िट',
      records: 'रिकॉर्ड्स',
    },
  }[language] || {
    home: 'Home',
    hospitalVisit: 'Hospital Visit',
    records: 'Records',
  };

  return (
    <nav
      aria-label="Patient Navigation"
      className="fixed bottom-0 left-0 right-0 max-w-[430px] mx-auto bg-white/95 backdrop-blur-md rounded-t-[28px] border-t border-[#E4EAF2] shadow-[0_-6px_25px_rgba(23,43,69,0.06)] px-5 py-2 z-30 select-none pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-3 items-center relative">
        {/* 1. Home Tab (Active Pill Highlight) */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => onSelectTab('HOME')}
            className={`flex flex-col items-center justify-center transition-all ${
              activeTab === 'HOME'
                ? 'bg-[#EAF3FF] text-[#2878C7] px-5 py-1.5 rounded-full border border-[#D0E6FC] shadow-2xs'
                : 'text-[#64748B] hover:text-[#172B45] py-1.5'
            }`}
          >
            <Home
              size={19}
              className={activeTab === 'HOME' ? 'text-[#2878C7] fill-[#2878C7]' : 'text-[#64748B]'}
            />
            <span className="text-[11px] font-bold mt-0.5 leading-none">
              {t.home}
            </span>
          </button>
        </div>

        {/* 2. Centre: Floating Circular '+' Button & Hospital Visit Label */}
        <div className="flex flex-col items-center justify-center relative">
          <button
            type="button"
            onClick={onPlusAction}
            aria-label="Start hospital visit or emergency check-in"
            className={`relative -top-4 w-12 h-12 rounded-full text-white flex items-center justify-center shadow-lg transition-all focus:outline-none cursor-pointer ${
              activeTab === 'HOSPITAL_VISIT'
                ? 'bg-gradient-to-tr from-[#164E87] to-[#2878C7] border-4 border-[#BFDBFE] ring-4 ring-[#2878C7]/20 scale-105 shadow-blue-600/40'
                : 'bg-gradient-to-tr from-[#1D60A5] to-[#2878C7] border-4 border-white shadow-blue-500/35 hover:scale-105 active:scale-95'
            }`}
          >
            <Plus size={24} strokeWidth={2.8} />
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectTab('HOSPITAL_VISIT');
              onPlusAction();
            }}
            className={`-mt-3.5 transition-colors cursor-pointer ${
              activeTab === 'HOSPITAL_VISIT'
                ? 'text-[#2878C7] font-black'
                : 'text-[#172B45] hover:text-[#2878C7] font-bold'
            }`}
          >
            <span className="text-[11px] tracking-tight">
              {t.hospitalVisit}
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
                ? 'bg-[#EAF3FF] text-[#2878C7] px-5 py-1.5 rounded-full border border-[#D0E6FC] shadow-2xs'
                : 'text-[#64748B] hover:text-[#172B45] py-1.5'
            }`}
          >
            <Folder
              size={19}
              className={activeTab === 'RECORDS' ? 'text-[#2878C7] fill-[#2878C7]' : 'text-[#64748B]'}
            />
            <span className="text-[11px] font-semibold mt-0.5 leading-none">
              {t.records}
            </span>
          </button>
        </div>
      </div>
    </nav>
  );
};
