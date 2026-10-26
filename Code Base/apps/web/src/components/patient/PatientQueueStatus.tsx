import React from 'react';
import { Language, TriageTier } from '../../types';
import { WifiOff, Clock, ListOrdered, Wallet, AlertCircle } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface PatientQueueStatusProps {
  language: Language;
  tokenNumber?: number;
  tier?: TriageTier;
  estimatedWaitMinutes?: number;
  currentCallingToken?: number;
  onConditionDeteriorated?: () => void;
  onOpenWallet?: () => void;
}

export const PatientQueueStatus: React.FC<PatientQueueStatusProps> = ({
  language,
  tokenNumber = 24,
  tier = 'RED',
  estimatedWaitMinutes = 2,
  onConditionDeteriorated,
  onOpenWallet,
}) => {
  const tokenFormatted = `GM-${tokenNumber.toString().padStart(3, '0')}`;

  const t = {
    en: {
      eyebrow: 'YOUR VISIT',
      title: 'You are in line.',
      subtitle: 'Keep this screen open. We will call your number.',
      offlineBadge: 'Offline-ready • token stored on phone',
      tokenLabel: 'YOUR TOKEN NUMBER',
      tierRed: 'Red • Immediate care',
      tierOrange: 'Orange • Very urgent',
      tierYellow: 'Yellow • Urgent care',
      tierGreen: 'Green • Standard care',
      waitEstimateLabel: 'Wait estimate',
      waitEstimateTime: `About ${estimatedWaitMinutes} minutes`,
      spokenPrompt: 'Listen to your token and wait time',
      notice1: 'Care team is preparing room 3. A nurse will call your token number.',
      notice2: 'If you leave Wi-Fi, this card still works. Show this token at the desk if called.',
      openWalletBtn: 'Open health wallet',
      worsenedBtn: 'Condition worsened? Alert nurse',
    },
    hi: {
      eyebrow: 'आपकी बारी',
      title: 'आप कतार में हैं।',
      subtitle: 'इस स्क्रीन को खुला रखें। हम आपका नंबर पुकारेंगे।',
      offlineBadge: 'ऑफ़लाइन तैयार • टोकन फोन में सुरक्षित',
      tokenLabel: 'आपका टोकन नंबर',
      tierRed: 'लाल • तत्काल देखभाल',
      tierOrange: 'नारंगी • अति आवश्यक',
      tierYellow: 'पीला • आवश्यक देखभाल',
      tierGreen: 'हरा • सामान्य देखभाल',
      waitEstimateLabel: 'अनुमानित प्रतीक्षा',
      waitEstimateTime: `लगभग ${estimatedWaitMinutes} मिनट`,
      spokenPrompt: 'अपना टोकन नंबर और प्रतीक्षा समय सुनें',
      notice1: 'स्वास्थ्य टीम कमरा 3 तैयार कर रही है। नर्स आपका टोकन नंबर पुकारेंगी।',
      notice2: 'यदि वाई-फाई बंद भी हो जाए, तो भी यह टोकन काम करेगा। पुकारने पर इसे डेस्क पर दिखाएं।',
      openWalletBtn: 'स्वास्थ्य वॉलेट खोलें',
      worsenedBtn: 'हालत बिगड़ी? नर्स को बताएं',
    },
    or: {
      eyebrow: 'ଆପଣଙ୍କ ସମୟ',
      title: 'ଆପଣ ଧାଡ଼ିରେ ଅଛନ୍ତି।',
      subtitle: 'ଏହି ସ୍କ୍ରିନ୍ ଖୋଲା ରଖନ୍ତୁ। ଆମେ ଆପଣଙ୍କ ନମ୍ବର ଡାକିବୁ।',
      offlineBadge: 'ଅଫ୍-ଲାଇନ୍ ସୁରକ୍ଷିତ • ଟୋକନ୍ ଫୋନରେ ରହିଛି',
      tokenLabel: 'ଆପଣଙ୍କ ଟୋକନ୍ ନମ୍ବର',
      tierRed: 'ନାଲି • ତୁରନ୍ତ ଚିକିତ୍ସା',
      tierOrange: 'କମଳା • ଅତି ଜରୁରୀ',
      tierYellow: 'ହଳଦିଆ • ଜରୁରୀ ଯତ୍ନ',
      tierGreen: 'ସବୁଜ • ସାଧାରଣ ଯତ୍ନ',
      waitEstimateLabel: 'ଅନୁମାନିକ ଅପେକ୍ଷା',
      waitEstimateTime: `ପ୍ରାୟ ${estimatedWaitMinutes} ମିନିଟ୍`,
      spokenPrompt: 'ଆପଣଙ୍କ ଟୋକନ୍ ଓ ଅପେକ୍ଷା ସମୟ ଶୁଣନ୍ତୁ',
      notice1: 'ଡାକ୍ତରୀ ଦଳ ରୁମ୍ ନଂ ୩ ପ୍ରସ୍ତୁତ କରୁଛନ୍ତି। ନର୍ସ ଆପଣଙ୍କ ନମ୍ବର ଡାକିବେ।',
      notice2: 'ୱାଇ-ଫାଇ ନଥିଲେ ମଧ୍ୟ ଏହି ଟୋକନ୍ କାର୍ଡ କାମ କରିବ। ଡେସ୍କରେ ଏହା ଦେଖାନ୍ତୁ।',
      openWalletBtn: 'ହେଲ୍ଥ ୱାଲେଟ୍ ଖୋଲନ୍ତୁ',
      worsenedBtn: 'ଅଧିକ ଅସୁବିଧା ହେଲା କି? ନର୍ସଙ୍କୁ ଜଣାନ୍ତୁ',
    },
  }[language];

  const tierText =
    tier === 'RED'
      ? t.tierRed
      : tier === 'ORANGE'
      ? t.tierOrange
      : tier === 'YELLOW'
      ? t.tierYellow
      : t.tierGreen;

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

      {/* Offline Ready Badge */}
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] text-[11px] font-bold text-[#28665C] self-start">
        <WifiOff size={13} />
        <span>{t.offlineBadge}</span>
      </div>

      {/* Token Card */}
      <div className="p-5 bg-white rounded-3xl border border-[#DCE5DE] shadow-sm space-y-4 text-center">
        <div>
          <p className="text-[11px] font-bold tracking-widest text-[#657671] uppercase">
            {t.tokenLabel}
          </p>
          <p className="text-[44px] font-black tracking-tight text-[#203B38] my-1 font-mono">
            {tokenFormatted}
          </p>
          <div className="inline-block px-3 py-1 rounded-full text-[12px] font-bold bg-[#FFF1EF] border border-[#FDA29B] text-[#A01D1D]">
            {tierText}
          </div>
        </div>

        <div className="pt-3 border-t border-[#F6F7F3] flex items-center justify-center gap-2 text-[#657671] text-[13px]">
          <Clock size={16} className="text-[#28665C]" />
          <span>{t.waitEstimateLabel}: <strong className="text-[#203B38] font-bold">{t.waitEstimateTime}</strong></span>
        </div>
      </div>

      {/* Spoken Prompt */}
      <SpokenPromptBanner
        text={`${t.title}. ${t.tokenLabel}: ${tokenFormatted}. ${t.waitEstimateTime}.`}
        language={language}
        label={t.spokenPrompt}
      />

      {/* Notices */}
      <div className="space-y-2.5">
        <div className="p-3.5 rounded-2xl bg-white border border-[#DCE5DE] flex items-start gap-2.5">
          <ListOrdered size={18} className="text-[#28665C] shrink-0 mt-0.5" />
          <p className="text-[12px] text-[#203B38] font-medium leading-snug">
            {t.notice1}
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-[#DCE5DE] flex items-start gap-2.5">
          <WifiOff size={18} className="text-[#657671] shrink-0 mt-0.5" />
          <p className="text-[12px] text-[#657671] font-medium leading-snug">
            {t.notice2}
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2 pt-2">
        {onOpenWallet && (
          <button
            type="button"
            onClick={onOpenWallet}
            className="w-full h-13 rounded-2xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-[15px] shadow-sm flex items-center justify-center gap-2 transition-all"
          >
            <Wallet size={18} />
            <span>{t.openWalletBtn}</span>
          </button>
        )}

        {onConditionDeteriorated && (
          <button
            type="button"
            onClick={onConditionDeteriorated}
            className="w-full h-11 rounded-xl bg-white hover:bg-red-50 border border-red-200 text-[#A01D1D] font-semibold text-[13px] flex items-center justify-center gap-2 transition-all"
          >
            <AlertCircle size={16} />
            <span>{t.worsenedBtn}</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default PatientQueueStatus;
