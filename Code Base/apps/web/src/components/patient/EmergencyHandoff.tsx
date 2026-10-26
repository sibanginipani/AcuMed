import React from 'react';
import { Language } from '../../types';
import { Siren, HandHelping, TriangleAlert, PhoneCall } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface EmergencyHandoffProps {
  language: Language;
  tokenNumber?: number;
  ruleDescription?: string;
  onStaffArrived?: () => void;
}

export const EmergencyHandoff: React.FC<EmergencyHandoffProps> = ({
  language,
  onStaffArrived,
}) => {
  const t = {
    en: {
      eyebrow: 'SAFETY ALERT',
      title: 'A nurse is coming.',
      subtitle: 'Do not wait to finish these questions.',
      cardTitle: '!! Get help now',
      cardBody: 'Show this screen to any staff member. Ask someone to stay with you.',
      spokenPrompt: 'Replay urgent instruction',
      assistBtn: 'Ask staff for assistance',
      demoNotice: 'Demo handoff only. This screen does not confirm that an alert reached staff.',
      notNearNurse: 'Not near a nurse?',
      ambulanceNumbers: '108 ambulance • 112 emergency',
    },
    hi: {
      eyebrow: 'सुरक्षा चेतावनी',
      title: 'नर्स आ रही हैं।',
      subtitle: 'इन सवालों को पूरा करने का इंतज़ार न करें।',
      cardTitle: '!! तुरंत मदद लें',
      cardBody: 'यह स्क्रीन किसी भी स्वास्थ्य कर्मी को दिखाएं। किसी को अपने साथ रहने को कहें।',
      spokenPrompt: 'आपातकालीन निर्देश पुनः सुनें',
      assistBtn: 'स्टाफ से मदद मांगें',
      demoNotice: 'केवल डेमो हस्तांतरण। यह स्क्रीन पुष्टि नहीं करती कि स्टाफ तक अलर्ट पहुंच गया है।',
      notNearNurse: 'पास में कोई नर्स नहीं है?',
      ambulanceNumbers: '108 एम्बुलेंस • 112 आपातकालीन',
    },
    or: {
      eyebrow: 'ଜରୁରୀ ସୁରକ୍ଷା ଚେତାବନୀ',
      title: 'ନର୍ସ ଆପଣଙ୍କ ପାଖକୁ ଆସୁଛନ୍ତି।',
      subtitle: 'ଏହି ପ୍ରଶ୍ନର ଉତ୍ତର ଦେବା ପାଇଁ ଅପେକ୍ଷା କରନ୍ତୁ ନାହିଁ।',
      cardTitle: '!! ତୁରନ୍ତ ସାହାଯ୍ୟ ନିଅନ୍ତୁ',
      cardBody: 'ଏହି ସ୍କ୍ରିନ୍ ଯେକୌଣସି ହସ୍ପିଟାଲ୍ କର୍ମଚାରୀଙ୍କୁ ଦେଖାନ୍ତୁ। କାହାକୁ ଆପଣଙ୍କ ସାଥିରେ ରହିବାକୁ କୁହନ୍ତୁ।',
      spokenPrompt: 'ଜରୁରୀ ନିର୍ଦ୍ଦେଶ ପୁଣି ଶୁଣନ୍ତୁ',
      assistBtn: 'ହସ୍ପିଟାଲ୍ କର୍ମଚାରୀଙ୍କଠାରୁ ସାହାଯ୍ୟ ମାଗନ୍ତୁ',
      demoNotice: 'ଡେମୋ ସୂଚନା। ଏହା ନିଶ୍ଚିତ କରେ ନାହିଁ ଯେ ସତର୍କତା କର୍ମଚାରୀଙ୍କ ପାଖରେ ପହଞ୍ଚିଛି।',
      notNearNurse: 'ପାଖରେ କୌଣସି ନର୍ସ ନାହାନ୍ତି କି?',
      ambulanceNumbers: '108 ଆମ୍ବୁଲାନ୍ସ • 112 ଜରୁରୀକାଳୀନ',
    },
  }[language];

  return (
    <div className="flex flex-col space-y-4">
      {/* Header */}
      <div>
        <p className="text-[11px] font-bold tracking-wider text-[#A01D1D] uppercase mb-1">
          {t.eyebrow}
        </p>
        <h2 className="text-[26px] font-bold text-[#203B38] leading-tight mb-1.5">
          {t.title}
        </h2>
        <p className="text-[13px] text-[#657671] leading-relaxed">
          {t.subtitle}
        </p>
      </div>

      {/* Urgent Red Card */}
      <div className="p-6 rounded-3xl bg-[#D92D20] text-white shadow-lg shadow-red-600/20 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
            <Siren size={28} className="text-white animate-pulse" />
          </div>
          <h3 className="text-[24px] font-black tracking-tight leading-none text-white">
            {t.cardTitle}
          </h3>
        </div>
        <p className="text-[14px] text-white/95 leading-relaxed font-medium">
          {t.cardBody}
        </p>
      </div>

      {/* Spoken Audio Banner */}
      <SpokenPromptBanner
        text={`${t.title}. ${t.cardTitle}. ${t.cardBody}`}
        language={language}
        label={t.spokenPrompt}
      />

      {/* Red Action CTA Button */}
      <button
        type="button"
        onClick={onStaffArrived}
        className="w-full h-14 rounded-2xl bg-[#D92D20] hover:bg-[#b82418] active:scale-[0.99] text-white font-bold text-[15px] shadow-sm flex items-center justify-center gap-2.5 transition-all"
      >
        <HandHelping size={20} />
        <span>{t.assistBtn}</span>
      </button>

      {/* Context Warning Notice */}
      <div className="p-3.5 rounded-2xl bg-[#FFF1EF] border border-[#FDA29B] flex items-start gap-2.5">
        <TriangleAlert size={18} className="text-[#A01D1D] shrink-0 mt-0.5" />
        <p className="text-[12px] text-[#A01D1D] leading-snug font-medium">
          {t.demoNotice}
        </p>
      </div>

      {/* Emergency Phone Contacts Card */}
      <div className="p-4 bg-white rounded-2xl border border-[#DCE5DE] space-y-1">
        <p className="text-[12px] font-semibold text-[#657671]">
          {t.notNearNurse}
        </p>
        <div className="flex items-center justify-between">
          <p className="text-[16px] font-bold text-[#203B38] flex items-center gap-2">
            <PhoneCall size={18} className="text-[#28665C]" />
            {t.ambulanceNumbers}
          </p>
        </div>
      </div>
    </div>
  );
};

export default EmergencyHandoff;
