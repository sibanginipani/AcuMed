import React from 'react';
import { FileText, FlaskConical, CalendarCheck, HeartPulse, ChevronRight } from 'lucide-react';
import { Language } from '../../../types';

export type WalletTabType = 'PRESCRIPTIONS' | 'LAB_REPORTS' | 'VISIT_HISTORY' | 'HEALTH_RECORDS';

interface MedicalWalletGridProps {
  language?: Language;
  onSelectTab: (tab: WalletTabType) => void;
  onViewAll?: () => void;
}

export const MedicalWalletGrid: React.FC<MedicalWalletGridProps> = ({
  language = 'en',
  onSelectTab,
  onViewAll,
}) => {
  const t = {
    en: {
      title: 'My Medical Wallet',
      viewAll: 'View All',
      prescriptions: 'Prescriptions',
      labReports: 'Lab Reports',
      visitHistory: 'Visit History',
      healthRecords: 'Health Records',
    },
    or: {
      title: 'ମୋର ମେଡିକାଲ୍ ୱାଲେଟ୍',
      viewAll: 'ସବୁ ଦେଖନ୍ତୁ',
      prescriptions: 'ପ୍ରେସକ୍ରିପସନ୍',
      labReports: 'ଲ୍ୟାବ୍ ରିପୋର୍ଟ',
      visitHistory: 'ଭିଜିଟ୍ ଇତିହାସ',
      healthRecords: 'ସ୍ୱାସ୍ଥ୍ୟ ରେକର୍ଡ',
    },
    hi: {
      title: 'माई मेडिकल वॉलेट',
      viewAll: 'सभी देखें',
      prescriptions: 'पर्चे (प्रिस्क्रिप्शन)',
      labReports: 'लैब रिपोर्ट्स',
      visitHistory: 'विज़िट इतिहास',
      healthRecords: 'स्वास्थ्य रिकॉर्ड',
    },
  }[language] || {
    title: 'My Medical Wallet',
    viewAll: 'View All',
    prescriptions: 'Prescriptions',
    labReports: 'Lab Reports',
    visitHistory: 'Visit History',
    healthRecords: 'Health Records',
  };

  const walletCards = [
    {
      id: 'PRESCRIPTIONS' as WalletTabType,
      title: t.prescriptions,
      icon: FileText,
      iconColor: 'text-[#2878C7]',
      iconBg: 'bg-blue-100/80',
      cardBg: 'bg-[#EBF5FF]',
      border: 'border-[#BFDBFE]/60',
    },
    {
      id: 'LAB_REPORTS' as WalletTabType,
      title: t.labReports,
      icon: FlaskConical,
      iconColor: 'text-[#10B981]',
      iconBg: 'bg-emerald-100/80',
      cardBg: 'bg-[#ECFDF5]',
      border: 'border-[#A7F3D0]/60',
    },
    {
      id: 'VISIT_HISTORY' as WalletTabType,
      title: t.visitHistory,
      icon: CalendarCheck,
      iconColor: 'text-[#F59E0B]',
      iconBg: 'bg-amber-100/80',
      cardBg: 'bg-[#FFFBEB]',
      border: 'border-[#FDE68A]/60',
    },
    {
      id: 'HEALTH_RECORDS' as WalletTabType,
      title: t.healthRecords,
      icon: HeartPulse,
      iconColor: 'text-[#8B5CF6]',
      iconBg: 'bg-purple-100/80',
      cardBg: 'bg-[#F5F3FF]',
      border: 'border-[#DDD6FE]/60',
    },
  ];

  return (
    <div className="w-full space-y-2.5">
      {/* Header Row */}
      <div className="flex items-center justify-between px-1">
        <h3 className="text-[17px] font-bold text-[#172B45] tracking-tight">
          {t.title}
        </h3>

        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2878C7] hover:text-[#1F67B5] transition-colors group cursor-pointer"
        >
          <span>{t.viewAll}</span>
          <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* 4-Card Grid */}
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
        {walletCards.map((card) => {
          const IconComponent = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectTab(card.id)}
              className={`rounded-2xl p-2 sm:p-3 flex flex-col items-center justify-center gap-1.5 sm:gap-2 border ${card.cardBg} ${card.border} hover:shadow-xs active:scale-95 transition-all text-center cursor-pointer group overflow-hidden`}
            >
              <div
                className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl ${card.iconBg} flex items-center justify-center ${card.iconColor} shadow-2xs group-hover:scale-105 transition-transform shrink-0`}
              >
                <IconComponent size={18} strokeWidth={2.2} className="sm:w-[22px] sm:h-[22px]" />
              </div>

              <span className="text-[10px] sm:text-[11.5px] font-bold text-[#172B45] leading-tight truncate w-full px-0.5">
                {card.title}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

