import React from 'react';
import { Language, PatientProfile } from '../../types';
import { HeartPulse, CalendarDays, Activity, Smile, Pencil, Check, Mic, UserCheck } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface ReadBackReviewProps {
  language: Language;
  patient: Partial<PatientProfile>;
  chiefComplaint: string;
  painScore: number;
  onConfirm: () => void;
  onEdit: () => void;
}

export const ReadBackReview: React.FC<ReadBackReviewProps> = ({
  language,
  patient,
  chiefComplaint,
  painScore,
  onConfirm,
  onEdit,
}) => {
  const t = {
    en: {
      eyebrow: 'CHECK YOUR STORY',
      title: 'Did we get it right?',
      subtitle: 'Listen, then confirm or change an answer.',
      assistedNotice: 'Staff-assisted after emergency handoff. A nurse has allowed the intake review.',
      spokenPrompt: 'Listen to my story',
      c1Title: chiefComplaint || 'Chest discomfort',
      c1Sub: 'Primary health concern',
      c2Title: 'Started 2 days ago',
      c2Sub: "Patient's answer",
      c3Title: 'Pain character & radiation',
      c3Sub: 'Crushing pressure • spreads to arm',
      c4Title: `Pain level ${painScore || 8}`,
      c4Sub: painScore >= 8 ? 'Very severe' : painScore >= 4 ? 'Moderate' : 'Mild',
      confirmBtn: 'Everything looks right',
      recordCorrectionBtn: 'Record a correction',
    },
    hi: {
      eyebrow: 'अपनी जानकारी जांचें',
      title: 'क्या यह सही है?',
      subtitle: 'सुनें, फिर उत्तर की पुष्टि करें या बदलाव करें।',
      assistedNotice: 'आपातकालीन सहायता के बाद स्टाफ द्वारा संचालित। नर्स ने समीक्षा की अनुमति दी है।',
      spokenPrompt: 'मेरी पूरी कहानी सुनें',
      c1Title: chiefComplaint || 'छाती में बेचैनी',
      c1Sub: 'मुख्य स्वास्थ्य समस्या',
      c2Title: '2 दिन पहले शुरू हुआ',
      c2Sub: 'मरीज़ का उत्तर',
      c3Title: 'दर्द की प्रकृति व फैलाव',
      c3Sub: 'दबाव जैसा दर्द • बांह में फैलाव',
      c4Title: `दर्द का स्तर ${painScore || 8}`,
      c4Sub: painScore >= 8 ? 'अति तीव्र' : painScore >= 4 ? 'मध्यम' : 'हल्का',
      confirmBtn: 'सब कुछ सही है',
      recordCorrectionBtn: 'सुधार रिकॉर्ड करें',
    },
    or: {
      eyebrow: 'ତଥ୍ୟ ଯାଞ୍ଚ କରନ୍ତୁ',
      title: 'ଆମେ ଠିକ୍ ଲେଖିଛୁ କି?',
      subtitle: 'ଶୁଣନ୍ତୁ, ତା’ପରେ ନିଶ୍ଚିତ କରନ୍ତୁ ବା ସଂଶୋଧନ କରନ୍ତୁ।',
      assistedNotice: 'ଜରୁରୀ ସହାୟତା ପରେ ନର୍ସଙ୍କ ତତ୍ତ୍ୱାବଧାନରେ ତଥ୍ୟ ସମୀକ୍ଷା।',
      spokenPrompt: 'ମୋର ସମ୍ପୂର୍ଣ୍ଣ କଥା ଶୁଣନ୍ତୁ',
      c1Title: chiefComplaint || 'ଛାତିରେ ଯନ୍ତ୍ରଣା',
      c1Sub: 'ମୁଖ୍ୟ ଶାରୀରିକ ସମସ୍ୟା',
      c2Title: '୨ ଦିନ ହେବ ଆରମ୍ଭ ହୋଇଛି',
      c2Sub: 'ରୋଗୀଙ୍କ ଉତ୍ତର',
      c3Title: 'ଯନ୍ତ୍ରଣାର ପ୍ରକାର ଓ ବ୍ୟାପିବା',
      c3Sub: 'ଚାପଜନିତ କଷ୍ଟ • ବାମ ହାତକୁ ଯାଉଛି',
      c4Title: `ଯନ୍ତ୍ରଣା ମାତ୍ରା ${painScore || 8}`,
      c4Sub: painScore >= 8 ? 'ଅତ୍ୟଧିକ କଷ୍ଟ' : painScore >= 4 ? 'ମଧ୍ୟମ' : 'ସାମାନ୍ୟ',
      confirmBtn: 'ସବୁ ଠିକ୍ ଅଛି',
      recordCorrectionBtn: 'ସଂଶୋଧନ ରେକର୍ଡ କରନ୍ତୁ',
    },
  }[language];

  const fullSpokenStory = `${patient.fullName || 'Patient'}, ${t.c1Title}. ${t.c1Sub}. ${t.c2Title}. ${t.c3Title}. ${t.c4Title}.`;

  return (
    <div className="flex flex-col space-y-4">
      {/* Header */}
      <div>
        <p className="text-[11px] font-bold tracking-wider text-[#657671] uppercase mb-1">
          {t.eyebrow}
        </p>
        <h2 className="text-[26px] font-bold text-[#203B38] leading-tight mb-1.5">
          {t.title}
        </h2>
        <p className="text-[13px] text-[#657671] leading-relaxed">
          {t.subtitle}
        </p>
      </div>

      {/* Staff Assisted Notice */}
      <div className="p-3.5 rounded-2xl bg-[#E7F0E9] border border-[#DCE5DE] flex items-center gap-2.5">
        <UserCheck size={18} className="text-[#28665C] shrink-0" />
        <p className="text-[12px] text-[#203B38] font-medium leading-snug">
          {t.assistedNotice}
        </p>
      </div>

      {/* Spoken Prompt Banner */}
      <SpokenPromptBanner
        text={fullSpokenStory}
        language={language}
        label={t.spokenPrompt}
      />

      {/* 4 Review Cards with Edit Pencil */}
      <div className="space-y-2.5">
        {/* Card 1: Complaint */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#DCE5DE] flex items-center justify-between hover:border-slate-300 transition-all">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E7F0E9] flex items-center justify-center shrink-0">
              <HeartPulse size={20} className="text-[#28665C]" />
            </div>
            <div>
              <p className="text-[14px] font-bold text-[#203B38] leading-tight">
                {t.c1Title}
              </p>
              <p className="text-[12px] text-[#657671]">
                {t.c1Sub}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onEdit}
            className="p-2 text-[#657671] hover:text-[#28665C] hover:bg-slate-100 rounded-lg transition-colors"
            title="Edit"
          >
            <Pencil size={16} />
          </button>
        </div>

        {/* Card 2: Duration */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#DCE5DE] flex items-center justify-between hover:border-slate-300 transition-all">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E7F0E9] flex items-center justify-center shrink-0">
              <CalendarDays size={20} className="text-[#28665C]" />
            </div>
            <div>
              <p className="text-[14px] font-bold text-[#203B38] leading-tight">
                {t.c2Title}
              </p>
              <p className="text-[12px] text-[#657671]">
                {t.c2Sub}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onEdit}
            className="p-2 text-[#657671] hover:text-[#28665C] hover:bg-slate-100 rounded-lg transition-colors"
            title="Edit"
          >
            <Pencil size={16} />
          </button>
        </div>

        {/* Card 3: Pain Character & Radiation */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#DCE5DE] flex items-center justify-between hover:border-slate-300 transition-all">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E7F0E9] flex items-center justify-center shrink-0">
              <Activity size={20} className="text-[#28665C]" />
            </div>
            <div>
              <p className="text-[14px] font-bold text-[#203B38] leading-tight">
                {t.c3Title}
              </p>
              <p className="text-[12px] text-[#657671]">
                {t.c3Sub}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onEdit}
            className="p-2 text-[#657671] hover:text-[#28665C] hover:bg-slate-100 rounded-lg transition-colors"
            title="Edit"
          >
            <Pencil size={16} />
          </button>
        </div>

        {/* Card 4: Pain Score */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#DCE5DE] flex items-center justify-between hover:border-slate-300 transition-all">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E7F0E9] flex items-center justify-center shrink-0">
              <Smile size={20} className="text-[#28665C]" />
            </div>
            <div>
              <p className="text-[14px] font-bold text-[#203B38] leading-tight">
                {t.c4Title}
              </p>
              <p className="text-[12px] text-[#657671]">
                {t.c4Sub}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onEdit}
            className="p-2 text-[#657671] hover:text-[#28665C] hover:bg-slate-100 rounded-lg transition-colors"
            title="Edit"
          >
            <Pencil size={16} />
          </button>
        </div>
      </div>

      {/* Primary Actions */}
      <div className="space-y-2.5 pt-1">
        <button
          type="button"
          onClick={onConfirm}
          className="w-full h-13 rounded-2xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-[15px] shadow-sm flex items-center justify-center gap-2 transition-all"
        >
          <Check size={18} />
          <span>{t.confirmBtn}</span>
        </button>

        <button
          type="button"
          onClick={onEdit}
          className="w-full h-11 rounded-xl bg-white hover:bg-slate-50 border border-[#DCE5DE] text-[#203B38] font-semibold text-[13px] flex items-center justify-center gap-2 transition-all"
        >
          <Mic size={16} className="text-[#28665C]" />
          <span>{t.recordCorrectionBtn}</span>
        </button>
      </div>
    </div>
  );
};

export default ReadBackReview;
