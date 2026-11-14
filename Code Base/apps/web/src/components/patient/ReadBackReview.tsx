import React from 'react';
import { Language, PatientProfile } from '../../types';
import { HeartPulse, CalendarDays, Activity, Smile, Pencil, Check, Mic, UserCheck, ShieldCheck } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface ReadBackReviewProps {
  language: Language;
  patient: Partial<PatientProfile>;
  chiefComplaint: string;
  complaintTitle?: string;
  duration?: 'TODAY' | 'DAYS' | 'WEEKS';
  voiceTranscript?: string;
  voiceEnglishTranslation?: string;
  painScore: number;
  isEmergency?: boolean;
  onConfirm: () => void;
  onEditSection: (section: 'REGISTRATION' | 'COMPLAINT' | 'PAIN' | 'VOICE') => void;
}

/**
 * Screen 11: Read-Back & Patient Intake Verification (Kendrapara District Hospital Design)
 */
export const ReadBackReview: React.FC<ReadBackReviewProps> = ({
  language,
  patient,
  chiefComplaint,
  complaintTitle,
  duration = 'DAYS',
  voiceTranscript,
  voiceEnglishTranslation,
  painScore,
  isEmergency = false,
  onConfirm,
  onEditSection,
}) => {
  const displayComplaint = complaintTitle || chiefComplaint || 'General OPD Consultation';

  const durationLabel = {
    TODAY: language === 'or' ? 'ଆଜିଠାରୁ ଆରମ୍ଭ' : language === 'hi' ? 'आज से शुरू' : 'Started today',
    DAYS: language === 'or' ? '୨-୩ ଦିନ ହେବ ଆରମ୍ଭ' : language === 'hi' ? 'कुछ दिनों से' : 'Started 2-3 days ago',
    WEEKS: language === 'or' ? '୧ ସପ୍ତାହରୁ ଅଧିକ ସମୟ' : language === 'hi' ? '1 सप्ताह से अधिक' : 'Started 1+ weeks ago',
  }[duration];

  const painLabel =
    painScore >= 8
      ? language === 'or' ? 'ଭୀଷଣ କଷ୍ଟ' : language === 'hi' ? 'अति तीव्र दर्द' : 'Very Severe Pain'
      : painScore >= 5
      ? language === 'or' ? 'ମଧ୍ୟମ କଷ୍ଟ' : language === 'hi' ? 'मध्यम दर्द' : 'Moderate Pain'
      : language === 'or' ? 'ସାମାନ୍ୟ କଷ୍ଟ' : language === 'hi' ? 'हल्का दर्द' : 'Mild / No Pain';

  const t = {
    en: {
      eyebrow: 'FINAL INTAKE VERIFICATION',
      title: 'Did we get it right?',
      subtitle: 'Review your clinical summary before generating your OPD token.',
      notice: isEmergency
        ? 'Priority Emergency Care logged. Red-flag clinical alert active for immediate doctor call.'
        : 'General Medicine OPD verification for District Hospital, Kendrapara.',
      confirmBtn: 'Confirm & Generate Token',
      editBtn: 'Edit details',
    },
    hi: {
      eyebrow: 'अंतिम विवरण समीक्षा',
      title: 'क्या यह जानकारी सही है?',
      subtitle: 'ओपीडी टोकन प्राप्त करने से पहले अपनी स्वास्थ्य जानकारी जांचें।',
      notice: isEmergency
        ? 'आपातकालीन प्राथमिकता दर्ज की गई है। डॉक्टर को तत्काल अलर्ट भेजा गया है।'
        : 'जिला अस्पताल केंद्रपाड़ा सामान्य चिकित्सा ओपीडी के लिए सत्यापन।',
      confirmBtn: 'पुष्टि करें व टोकन लें',
      editBtn: 'सुधार करें',
    },
    or: {
      eyebrow: 'ତଥ୍ୟ ଚୂଡ଼ାନ୍ତ ଯାଞ୍ଚ',
      title: 'ଆମେ ଠିକ୍ ଲେଖିଛୁ କି?',
      subtitle: 'ଓପିଡି ଟୋକନ୍ ପାଇବା ପୂର୍ବରୁ ଆପଣଙ୍କ ସ୍ୱାସ୍ଥ୍ୟ ତଥ୍ୟ ଯାଞ୍ଚ କରନ୍ତୁ।',
      notice: isEmergency
        ? 'ଜରୁରୀକାଳୀନ ପ୍ରାଥମିକତା ଲିପିବଦ୍ଧ ହୋଇଛି। ଡାକ୍ତରଙ୍କୁ ତୁରନ୍ତ ସୂଚିତ କରାଯାଇଛି।'
        : 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ କେନ୍ଦ୍ରାପଡ଼ା ଓପିଡି ପଞ୍ଜୀକରଣ।',
      confirmBtn: 'ନିଶ୍ଚିତ କରନ୍ତୁ ଓ ଟୋକନ୍ ନିଅନ୍ତୁ',
      editBtn: 'ବଦଳାନ୍ତୁ',
    },
  }[language];

  return (
    <div className="flex flex-col justify-between flex-1 py-1 space-y-4">
      <div className="space-y-3">
        {/* Eyebrow & Title */}
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2878C7] block mb-1">
            {t.eyebrow}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#172B45] tracking-tight">
            {t.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] font-medium mt-1">
            {t.subtitle}
          </p>
        </div>

        {/* Verification Status Notice */}
        <div className={`p-3 rounded-2xl border flex items-center gap-2.5 ${
          isEmergency ? 'bg-red-50 border-red-200 text-red-900' : 'bg-[#EAF3FF] border-[#BFDBFE] text-[#172B45]'
        }`}>
          <ShieldCheck size={18} className={isEmergency ? 'text-red-600' : 'text-[#2878C7]'} />
          <p className="text-xs font-semibold leading-snug">
            {t.notice}
          </p>
        </div>

        {/* 4 Review Cards with Real Dynamic Patient Data */}
        <div className="space-y-2.5">
          {/* Card 1: Patient Name & Demographics */}
          <div className="p-3.5 bg-white rounded-2xl border border-[#E4EAF2] flex items-center justify-between shadow-2xs hover:border-[#2878C7] transition-all">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center shrink-0">
                <UserCheck size={20} />
              </div>
              <div>
                <p className="text-sm font-black text-[#172B45] leading-tight">
                  {patient.fullName || 'Anil Pradhan'}
                </p>
                <p className="text-xs text-[#64748B]">
                  {patient.age || 58} yrs • {patient.sex || 'Male'} • {patient.phone || '9876543210'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onEditSection('REGISTRATION')}
              className="p-2 text-[#64748B] hover:text-[#2878C7] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
              title="Edit Profile"
            >
              <Pencil size={15} />
            </button>
          </div>

          {/* Card 2: Chief Complaint */}
          <div className="p-3.5 bg-white rounded-2xl border border-[#E4EAF2] flex items-center justify-between shadow-2xs hover:border-[#2878C7] transition-all">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center shrink-0">
                <HeartPulse size={20} />
              </div>
              <div>
                <p className="text-sm font-black text-[#172B45] leading-tight">
                  {displayComplaint}
                </p>
                <p className="text-xs text-[#64748B]">
                  {language === 'or'
                    ? 'ମୁଖ୍ୟ ଶାରୀରିକ ସମସ୍ୟା'
                    : language === 'hi'
                    ? 'परामर्श का मुख्य कारण'
                    : 'Primary consultation reason'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onEditSection('COMPLAINT')}
              className="p-2 text-[#64748B] hover:text-[#2878C7] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
              title="Edit Complaint"
            >
              <Pencil size={15} />
            </button>
          </div>

          {/* Card 3: Duration & Recorded Notes */}
          <div className="p-3.5 bg-white rounded-2xl border border-[#E4EAF2] flex items-center justify-between shadow-2xs hover:border-[#2878C7] transition-all">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center shrink-0">
                <CalendarDays size={20} />
              </div>
              <div>
                <p className="text-sm font-black text-[#172B45] leading-tight">
                  {durationLabel}
                </p>
                <p className="text-xs text-[#64748B] line-clamp-1">
                  {voiceTranscript || (
                    language === 'or'
                      ? 'ରୋଗୀ ସାମ୍ପ୍ରତିକ ଲକ୍ଷଣ ବର୍ଣ୍ଣନା କରିଛନ୍ତି'
                      : language === 'hi'
                      ? 'रोगी ने हाल के लक्षणों का विवरण दिया'
                      : 'Patient described recent onset symptoms'
                  )}
                </p>
                {voiceEnglishTranslation && voiceEnglishTranslation !== voiceTranscript && (
                  <p className="text-[11px] text-teal-700 italic line-clamp-1 font-medium mt-0.5">
                    Doc: "{voiceEnglishTranslation}"
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onEditSection('VOICE')}
              className="p-2 text-[#64748B] hover:text-[#2878C7] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
              title="Edit Timeline"
            >
              <Pencil size={15} />
            </button>
          </div>

          {/* Card 4: Pain Score */}
          <div className="p-3.5 bg-white rounded-2xl border border-[#E4EAF2] flex items-center justify-between shadow-2xs hover:border-[#2878C7] transition-all">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center shrink-0">
                <Smile size={20} />
              </div>
              <div>
                <p className="text-sm font-black text-[#172B45] leading-tight">
                  {language === 'or'
                    ? `ଯନ୍ତ୍ରଣା ମାତ୍ରା: ${painScore} / ୧୦`
                    : language === 'hi'
                    ? `दर्द का स्तर: ${painScore} / 10`
                    : `Pain Score: ${painScore} / 10`}
                </p>
                <p className="text-xs text-[#64748B]">
                  {painLabel}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onEditSection('PAIN')}
              className="p-2 text-[#64748B] hover:text-[#2878C7] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
              title="Edit Pain Level"
            >
              <Pencil size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Primary Actions */}
      <div className="space-y-2 pt-2">
        <button
          type="button"
          onClick={onConfirm}
          className="w-full py-4 px-6 rounded-2xl bg-[#2878C7] hover:bg-[#1F67B5] active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2.5 transition-all cursor-pointer"
        >
          <Check size={20} strokeWidth={3} />
          <span>{t.confirmBtn}</span>
        </button>
      </div>
    </div>
  );
};

export default ReadBackReview;
