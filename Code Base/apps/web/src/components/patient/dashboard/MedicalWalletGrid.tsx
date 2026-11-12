import React from 'react';
import { FileText, FlaskConical, CalendarCheck, HeartPulse, ChevronRight, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import { Language } from '../../../types';

export type WalletTabType = 'PRESCRIPTIONS' | 'LAB_REPORTS' | 'VISIT_HISTORY' | 'HEALTH_RECORDS' | 'INSURANCE';

interface MedicalWalletGridProps {
  language?: Language;
  onSelectTab: (tab: WalletTabType) => void;
  onViewAll?: () => void;
  onOpenInsurance?: () => void;
}

export const MedicalWalletGrid: React.FC<MedicalWalletGridProps> = ({
  language = 'en',
  onSelectTab,
  onViewAll,
  onOpenInsurance,
}) => {
  const t = {
    en: {
      title: 'My Medical Wallet',
      viewAll: 'View All',
      prescriptions: 'Prescriptions',
      labReports: 'Lab Reports',
      visitHistory: 'Visit History',
      healthRecords: 'Health Records',
      bskyBadge: 'BSKY & Ayushman Scheme',
      bskyTitle: 'Active Cashless Cover',
      bskyAmount: '₹5,00,000',
      bskyFacility: 'District Hospital Kendrapara • 100% Free',
      viewPass: 'Cashless Pass',
    },
    or: {
      title: 'ମୋର ମେଡିକାଲ୍ ୱାଲେଟ୍',
      viewAll: 'ସବୁ ଦେଖନ୍ତୁ',
      prescriptions: 'ପ୍ରେସକ୍ରିପସନ୍',
      labReports: 'ଲ୍ୟାବ୍ ରିପୋର୍ଟ',
      visitHistory: 'ଭିଜିଟ୍ ଇତିହାସ',
      healthRecords: 'ସ୍ୱାସ୍ଥ୍ୟ ରେକର୍ଡ',
      bskyBadge: 'ବିଏସକେୱାଇ ଓ ଆୟୁଷ୍ମାନ ଯୋଜନା',
      bskyTitle: 'ସକ୍ରିୟ କ୍ୟାସଲେସ୍ ସୁବିଧା',
      bskyAmount: '₹୫,୦୦,୦୦୦',
      bskyFacility: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ କେନ୍ଦ୍ରାପଡ଼ା • ମାଗଣା ଚିକିତ୍ସା',
      viewPass: 'କ୍ୟାସଲେସ୍ ପାସ୍',
    },
    hi: {
      title: 'माई मेडिकल वॉलेट',
      viewAll: 'सभी देखें',
      prescriptions: 'पर्चे (प्रिस्क्रिप्शन)',
      labReports: 'लैब रिपोर्ट्स',
      visitHistory: 'विज़िट इतिहास',
      healthRecords: 'स्वास्थ्य रिकॉर्ड',
      bskyBadge: 'बीएसकेवाई व आयुष्मान योजना',
      bskyTitle: 'सक्रिय कैशलेस सुरक्षा',
      bskyAmount: '₹5,00,000',
      bskyFacility: 'जिला अस्पताल केंद्रपाड़ा • निःशुल्क उपचार',
      viewPass: 'कैशलेस पास',
    },
  }[language] || {
    title: 'My Medical Wallet',
    viewAll: 'View All',
    prescriptions: 'Prescriptions',
    labReports: 'Lab Reports',
    visitHistory: 'Visit History',
    healthRecords: 'Health Records',
    bskyBadge: 'BSKY & Ayushman Scheme',
    bskyTitle: 'Active Cashless Cover',
    bskyAmount: '₹5,00,000',
    bskyFacility: 'District Hospital Kendrapara • 100% Free',
    viewPass: 'Cashless Pass',
  };

  const handleInsuranceClick = () => {
    if (onOpenInsurance) {
      onOpenInsurance();
    } else {
      onSelectTab('INSURANCE');
    }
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

      {/* Featured BSKY & Ayushman Cashless Scheme Pass Banner */}
      <div
        onClick={handleInsuranceClick}
        className="w-full relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0F3968] via-[#1A5C9B] to-[#0A2544] p-3 text-white shadow-md border border-blue-400/30 hover:shadow-lg transition-all active:scale-[0.99] cursor-pointer group select-none"
      >
        {/* Subtle decorative glow overlay */}
        <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-blue-400/10 blur-xl pointer-events-none" />
        
        <div className="flex items-center justify-between gap-2.5 relative z-10">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-900 flex items-center justify-center shrink-0 shadow-sm shadow-amber-500/30 group-hover:scale-105 transition-transform">
              <ShieldCheck size={22} className="stroke-[2.2]" />
            </div>
            
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                  {t.bskyBadge}
                </span>
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-bold border border-emerald-400/30">
                  <Sparkles size={8} /> Active
                </span>
              </div>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-sm font-black text-white tracking-tight">
                  {t.bskyTitle}:
                </span>
                <span className="text-sm font-black text-amber-300 font-mono">
                  {t.bskyAmount}
                </span>
              </div>
              <p className="text-[10px] text-blue-200/90 truncate max-w-[220px]">
                {t.bskyFacility}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleInsuranceClick();
            }}
            className="shrink-0 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold text-[11px] flex items-center gap-1 shadow-sm hover:brightness-105 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
          >
            <span>{t.viewPass}</span>
            <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* 4-Card Clinical Grid */}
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

