import React, { useEffect } from 'react';
import { X, Bell, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { Language } from '../../../../types';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
  tokenNumber?: number;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({
  isOpen,
  onClose,
  language = 'en',
  tokenNumber,
}) => {
  // Prevent background body scroll when modal is active (mobile & desktop)
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const t = {
    en: {
      title: 'Hospital Notifications',
      hospital: 'District Hospital Kendrapara Care Updates',
      notifications: [
        tokenNumber ? {
          id: 1,
          title: `Token #${tokenNumber} OPD Queue Active`,
          message: 'Dr. Debi Prasad Jena is consulting patients at General Medicine Counter 3.',
          time: 'Just now',
          type: 'info' as const,
        } : {
          id: 1,
          title: 'Digital Health Records Synced',
          message: 'Your outpatient records and prescriptions are securely synced.',
          time: 'Today',
          type: 'info' as const,
        },
        {
          id: 2,
          title: 'Morning Medicine Taken',
          message: 'Metformin 500mg logged for 08:30 AM. 6-day adherence streak active!',
          time: '2 hours ago',
          type: 'success' as const,
        },
        {
          id: 3,
          title: 'Monthly BP & Sugar Review Due',
          message: 'Routine check scheduled with Kendrapara District Hospital OPD team.',
          time: 'Yesterday',
          type: 'reminder' as const,
        },
      ],
    },
    or: {
      title: 'ଡାକ୍ତରଖାନା ସୂଚନା',
      hospital: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ କେନ୍ଦ୍ରାପଡ଼ା ଅପଡେଟ୍',
      notifications: [
        tokenNumber ? {
          id: 1,
          title: `ଟୋକନ୍ #${tokenNumber} ଓପିଡି ଧାଡ଼ି ସକ୍ରିୟ`,
          message: 'ଡାକ୍ତର ଦେବୀ ପ୍ରସାଦ ଜେନା ଜେନେରାଲ୍ ମେଡିସିନ୍ କାଉଣ୍ଟର ୩ ରେ ପରାମର୍ଶ ଦେଉଛନ୍ତି।',
          time: 'ଏବେ',
          type: 'info' as const,
        } : {
          id: 1,
          title: 'ଡିଜିଟାଲ୍ ସ୍ୱାସ୍ଥ୍ୟ ରେକର୍ଡ ସଂଯୁକ୍ତ',
          message: 'ଆପଣଙ୍କ ଓପିଡି ତଥ୍ୟ ଓ ପ୍ରେସକ୍ରିପସନ୍ ସୁରକ୍ଷିତ ଭାବେ ଅପଡେଟ୍ ହୋଇଛି।',
          time: 'ଆଜି',
          type: 'info' as const,
        },
        {
          id: 2,
          title: 'ସକାଳ ଔଷଧ ସେବନ ହୋଇଛି',
          message: 'ମେଟଫର୍ମିନ୍ ୫୦୦mg ସକାଳ ୦୮:୩୦ ରେ ଲିପିବଦ୍ଧ। ୬-ଦିନର ନିୟମିତତା ଜାରି ରହିଛି!',
          time: '୨ ଘଣ୍ଟା ପୂର୍ବେ',
          type: 'success' as const,
        },
        {
          id: 3,
          title: 'ମାସିକ ରକ୍ତଚାପ ଓ ସୁଗାର ଯାଞ୍ଚ ସମୟ',
          message: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ କେନ୍ଦ୍ରାପଡ଼ା ଓପିଡି ଟିମ୍ ସହିତ ନିୟମିତ ଯାଞ୍ଚ ନିର୍ଦ୍ଧାରିତ।',
          time: 'ଗତକାଲି',
          type: 'reminder' as const,
        },
      ],
    },
    hi: {
      title: 'अस्पताल सूचनाएं',
      hospital: 'जिला अस्पताल केंद्रपाड़ा स्वास्थ्य अपडेट',
      notifications: [
        tokenNumber ? {
          id: 1,
          title: `टोकन #${tokenNumber} ओपीडी कतार सक्रिय`,
          message: 'डॉ. देबी प्रसाद जेना जनरल मेडिसिन काउंटर 3 पर परामर्श दे रहे हैं।',
          time: 'अभी',
          type: 'info' as const,
        } : {
          id: 1,
          title: 'डिजिटल स्वास्थ्य रिकॉर्ड सिंक',
          message: 'आपकी ओपीडी पर्चियां और दवाइयां सुरक्षित रूप से अपडेट हैं।',
          time: 'आज',
          type: 'info' as const,
        },
        {
          id: 2,
          title: 'सुबह की दवा ली जा चुकी',
          message: 'मेटफॉर्मिन 500mg सुबह 08:30 बजे दर्ज। 6 दिनों का नियमित क्रम जारी!',
          time: '2 घंटे पहले',
          type: 'success' as const,
        },
        {
          id: 3,
          title: 'मासिक बीपी व शुगर जांच देय',
          message: 'जिला अस्पताल केंद्रपाड़ा ओपीडी टीम के साथ नियमित जांच निर्धारित।',
          time: 'कल',
          type: 'reminder' as const,
        },
      ],
    },
  }[language] || {
    title: 'Hospital Notifications',
    hospital: 'District Hospital Kendrapara Care Updates',
    notifications: [
      tokenNumber ? {
        id: 1,
        title: `Token #${tokenNumber} OPD Queue Active`,
        message: 'Dr. Debi Prasad Jena is consulting patients at General Medicine Counter 3.',
        time: 'Just now',
        type: 'info' as const,
      } : {
        id: 1,
        title: 'Digital Health Records Synced',
        message: 'Your outpatient records and prescriptions are securely synced.',
        time: 'Today',
        type: 'info' as const,
      },
      {
        id: 2,
        title: 'Morning Medicine Taken',
        message: 'Metformin 500mg logged for 08:30 AM. 6-day adherence streak active!',
        time: '2 hours ago',
        type: 'success' as const,
      },
      {
        id: 3,
        title: 'Monthly BP & Sugar Review Due',
        message: 'Routine check scheduled with Kendrapara District Hospital OPD team.',
        time: 'Yesterday',
        type: 'reminder' as const,
      },
    ],
  };

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-xs overscroll-none touch-none animate-in fade-in duration-200 cursor-pointer"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 shadow-2xl border border-[#E4EAF2] space-y-4 max-h-[85vh] sm:max-h-[88vh] overflow-y-auto overscroll-contain touch-pan-y cursor-default select-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#E9F4FF] text-[#1688E8] flex items-center justify-center shadow-2xs">
              <Bell size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#101D3A]">{t.title}</h3>
              <p className="text-xs text-slate-600 font-medium">{t.hospital}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Notifications List */}
        <div className="space-y-2.5 max-h-[60vh] overflow-y-auto">
          {t.notifications.map((n) => (
            <div
              key={n.id}
              className="p-3.5 rounded-2xl bg-[#F5F7FB] border border-[#E5EBF3] space-y-1 hover:border-blue-200 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#101D3A] flex items-center gap-1.5">
                  {n.type === 'success' && <CheckCircle2 size={13} className="text-[#24A765]" />}
                  {n.type === 'info' && <Clock size={13} className="text-[#1688E8]" />}
                  {n.type === 'reminder' && <AlertTriangle size={13} className="text-[#E4A13B]" />}
                  {n.title}
                </span>
                <span className="text-[10px] text-slate-500 font-medium">{n.time}</span>
              </div>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">
                {n.message}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
