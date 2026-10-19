import React from 'react';
import { Language } from '../../types';
import { Clock, Sun, Moon, TriangleAlert, FileText, ChevronRight, FolderOpen, Volume2 } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface PatientWalletProps {
  language: Language;
  onBack: () => void;
}

export const PatientWallet: React.FC<PatientWalletProps> = ({
  language,
}) => {
  const t = {
    en: {
      eyebrow: 'CARE WALLET',
      title: 'Your care, in one place.',
      subtitle: '14 October • General medicine',
      card1Title: "Today's visit",
      card1Badge: 'Synthetic visit • GM-032',
      doctorName: 'General medicine OPD • Dr. Debi Prasad Jena',
      prescriptionActive: 'Prescription active • 2 medicines to take',
      card2Title: 'Day and night schedule',
      morningLabel: 'Morning with food',
      morningMed: 'Metformin 500mg • 1 tablet',
      nightLabel: 'Night after food',
      nightMed: 'Telmisartan 40mg • 1 tablet',
      redAlert: 'Worsening breathing, chest pain or heavy bleeding? Tell staff now, or call 108 / 112 in an emergency.',
      card3Title: 'My documents',
      doc1Title: 'Prescription photo • 2 pages',
      doc1Sub: 'Uploaded today • dose needs check',
      viewDocsBtn: 'View documents',
      listenSummaryBtn: 'Listen to visit summary',
    },
    hi: {
      eyebrow: 'देखभाल वॉलेट',
      title: 'आपकी स्वास्थ्य जानकारी, एक जगह।',
      subtitle: '14 अक्टूबर • सामान्य चिकित्सा',
      card1Title: 'आज की मुलाकात',
      card1Badge: 'डेमो विज़िट • GM-032',
      doctorName: 'सामान्य चिकित्सा ओपीडी • डॉ. देबी प्रसाद जेना',
      prescriptionActive: 'पर्चा सक्रिय • 2 दवाएं लेनी हैं',
      card2Title: 'दिन और रात की दवा सारणी',
      morningLabel: 'सुबह भोजन के साथ',
      morningMed: 'मेटफॉर्मिन 500mg • 1 गोली',
      nightLabel: 'रात भोजन के बाद',
      nightMed: 'टेल्मीसार्टन 40mg • 1 गोली',
      redAlert: 'सांस लेने में तकलीफ़, छाती में दर्द या अत्यधिक रक्तस्राव? तुरंत स्टाफ को बताएं, या 108 / 112 पर कॉल करें।',
      card3Title: 'मेरे दस्तावेज़',
      doc1Title: 'पर्चे का फोटो • 2 पृष्ठ',
      doc1Sub: 'आज अपलोड किया • खुराक जांच की आवश्यकता',
      viewDocsBtn: 'दस्तावेज़ देखें',
      listenSummaryBtn: 'विज़िट सारांश सुनें',
    },
    or: {
      eyebrow: 'ହେଲ୍ଥ ୱାଲେଟ୍',
      title: 'ଆପଣଙ୍କ ଚିକିତ୍ସା ତଥ୍ୟ, ଏକାଠି।',
      subtitle: '୧୪ ଅକ୍ଟୋବର • ଜେନେରାଲ୍ ମେଡିସିନ୍',
      card1Title: 'ଆଜିର ଡାକ୍ତରୀ ପରାମର୍ଶ',
      card1Badge: 'ଡେମୋ ପରାମର୍ଶ • GM-032',
      doctorName: 'ଜେନେରାଲ୍ ମେଡିସିନ୍ ଓପିଡି • ଡାକ୍ତର ଦେବୀ ପ୍ରସାଦ ଜେନା',
      prescriptionActive: 'ପ୍ରେସକ୍ରିପସନ୍ ସକ୍ରିୟ • ୨ଟି ଔଷଧ ଖାଇବାକୁ ଅଛି',
      card2Title: 'ଦିନ ଓ ରାତି ଔଷଧ ସମୟ ସାରଣୀ',
      morningLabel: 'ସକାଳେ ଖାଇବା ସହିତ',
      morningMed: 'ମେଟଫର୍ମିନ୍ ୫୦୦ମିଗ୍ରା • ୧ଟି ବଟିକା',
      nightLabel: 'ରାତିରେ ଖାଇବା ପରେ',
      nightMed: 'ଟେଲମିସାର୍ଟାନ୍ ୪୦ମିଗ୍ରା • ୧ଟି ବଟିକା',
      redAlert: 'ନିଶ୍ୱାସ କଷ୍ଟ, ଛାତି ଯନ୍ତ୍ରଣା ବା ଅତ୍ୟଧିକ ରକ୍ତସ୍ରାବ ହେଉଛି କି? ତୁରନ୍ତ ଡାକ୍ତରଖାନା କର୍ମଚାରୀଙ୍କୁ ଜଣାନ୍ତୁ ବା ୧୦୮ / ୧୧୨ କଲ୍ କରନ୍ତୁ।',
      card3Title: 'ମୋର କାଗଜପତ୍ର',
      doc1Title: 'ପ୍ରେସକ୍ରିପସନ୍ ଫଟୋ • ୨ ପୃଷ୍ଠା',
      doc1Sub: 'ଆଜି ଅପଲୋଡ୍ ହୋଇଛି • ଯାଞ୍ଚ ଦରକାର',
      viewDocsBtn: 'ଡକ୍ୟୁମେଣ୍ଟ୍ ଦେଖନ୍ତୁ',
      listenSummaryBtn: 'ସମ୍ପୂର୍ଣ୍ଣ ସାରାଂଶ ଶୁଣନ୍ତୁ',
    },
  }[language];

  const handleSpeakSummary = () => {
    if ('speechSynthesis' in window) {
      const text = `${t.card1Title}. ${t.doctorName}. ${t.prescriptionActive}. ${t.morningLabel}: ${t.morningMed}. ${t.nightLabel}: ${t.nightMed}.`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'or' ? 'or-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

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

      {/* Info Card 1: Today's Visit */}
      <div className="p-4 bg-white rounded-2xl border border-[#DCE5DE] space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-[14px] font-bold text-[#203B38]">
            {t.card1Title}
          </p>
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E7F0E9] text-[#28665C]">
            {t.card1Badge}
          </span>
        </div>
        <p className="text-[13px] text-[#657671] font-medium">
          {t.doctorName}
        </p>
        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#28665C]">
          <Clock size={14} />
          <span>{t.prescriptionActive}</span>
        </div>
      </div>

      {/* Info Card 2: Day and Night Schedule */}
      <div className="p-4 bg-white rounded-2xl border border-[#DCE5DE] space-y-3">
        <p className="text-[14px] font-bold text-[#203B38]">
          {t.card2Title}
        </p>

        {/* Morning */}
        <div className="flex items-center gap-3 p-3 bg-[#F6F7F3] rounded-xl">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
            <Sun size={20} className="text-amber-600" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#657671]">
              {t.morningLabel}
            </p>
            <p className="text-[14px] font-bold text-[#203B38]">
              {t.morningMed}
            </p>
          </div>
        </div>

        {/* Night */}
        <div className="flex items-center gap-3 p-3 bg-[#F6F7F3] rounded-xl">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center shrink-0">
            <Moon size={20} className="text-indigo-600" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#657671]">
              {t.nightLabel}
            </p>
            <p className="text-[14px] font-bold text-[#203B38]">
              {t.nightMed}
            </p>
          </div>
        </div>
      </div>

      {/* Warning Banner */}
      <div className="p-3.5 rounded-2xl bg-[#FFF8F3] border border-[#FDBA74] flex items-start gap-2.5">
        <TriangleAlert size={18} className="text-[#C05621] shrink-0 mt-0.5" />
        <p className="text-[12px] text-[#80500C] leading-snug font-medium">
          {t.redAlert}
        </p>
      </div>

      {/* Info Card 3: Documents */}
      <div className="p-4 bg-white rounded-2xl border border-[#DCE5DE] space-y-3">
        <p className="text-[14px] font-bold text-[#203B38]">
          {t.card3Title}
        </p>
        <div className="flex items-center justify-between p-2.5 bg-[#F6F7F3] rounded-xl">
          <div className="flex items-center gap-2.5">
            <FileText size={18} className="text-[#28665C]" />
            <div>
              <p className="text-[13px] font-bold text-[#203B38]">
                {t.doc1Title}
              </p>
              <p className="text-[11px] text-[#657671]">
                {t.doc1Sub}
              </p>
            </div>
          </div>
          <ChevronRight size={16} className="text-[#657671]" />
        </div>

        <button
          type="button"
          className="w-full h-10 rounded-xl bg-white hover:bg-slate-50 border border-[#DCE5DE] text-[#203B38] font-semibold text-[13px] flex items-center justify-center gap-2"
        >
          <FolderOpen size={16} className="text-[#28665C]" />
          <span>{t.viewDocsBtn}</span>
        </button>
      </div>

      {/* Primary Action Button */}
      <div className="pt-1">
        <button
          type="button"
          onClick={handleSpeakSummary}
          className="w-full h-13 rounded-2xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-[15px] shadow-sm flex items-center justify-center gap-2 transition-all"
        >
          <Volume2 size={18} />
          <span>{t.listenSummaryBtn}</span>
        </button>
      </div>
    </div>
  );
};

export default PatientWallet;
