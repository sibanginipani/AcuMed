import React, { useState } from 'react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { ShieldCheck, HeartHandshake, MicOff, Check, ArrowRight } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface PrivacyConsentProps {
  language: Language;
  onAgree: () => void;
  onDecline: () => void;
  onBack: () => void;
}

/**
 * Screen 2: Privacy and Consent
 * Exact 1:1 implementation of Figma 'Privacy and consent.svg'
 */
export const PrivacyConsent: React.FC<PrivacyConsentProps> = ({
  language,
  onAgree,
  onDecline,
}) => {
  const [keepAudio, setKeepAudio] = useState(false);

  return (
    <div className="flex flex-col justify-between flex-1 py-1">
      
      <div>
        {/* Eyebrow & Title */}
        <div className="mb-3">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#657671] block mb-1">
            {language === 'or' ? 'ଆରମ୍ଭ କରିବା ପୂର୍ବରୁ' : language === 'hi' ? 'आरंभ से पहले' : 'BEFORE WE BEGIN'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-heading font-black text-[#203B38] tracking-tight">
            {language === 'or' ? 'ଆପଣଙ୍କ ପସନ୍ଦ। ଆପଣଙ୍କ ଗୋପନୀୟତା।' : language === 'hi' ? 'आपकी पसंद। आपकी गोपनीयता।' : 'Your choice. Your privacy.'}
          </h1>
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          promptText={language === 'or' ? 'ଆପଣଙ୍କ ବିକଳ୍ପଗୁଡ଼ିକ ଶୁଣନ୍ତୁ' : language === 'hi' ? 'अपने विकल्प सुनें' : 'Listen to your choices'}
          speechText={language === 'or' ? 'ଆପଣଙ୍କ ତଥ୍ୟ କେବଳ ଏହି ଚିକିତ୍ସା ପାଇଁ ଡାକ୍ତରଙ୍କ ସହ ସେୟାର ହେବ। ଅଡିଓ ରେକର୍ଡିଂ ତୁରନ୍ତ ଡିଲିଟ ହୋଇଯିବ।' : 'Your answers are shared only with your care team for this visit. Original audio is deleted unless you opt in.'}
          language={language}
        />

        {/* Card 1: Care Intake (Pre-selected) */}
        <div className="p-4 rounded-2xl bg-[#E8F1EC] border-2 border-[#203B38] shadow-xs my-3 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-white text-[#28665C] border border-[#DCE5DE] shrink-0 mt-0.5">
              <HeartHandshake size={20} />
            </div>
            <div>
              <h3 className="text-base font-heading font-bold text-[#203B38]">
                {language === 'or' ? 'ସ୍ୱାସ୍ଥ୍ୟ ସହାୟକ ପଞ୍ଜୀକରଣ' : language === 'hi' ? 'स्वास्थ्य देखभाल इनटेक' : 'Care intake'}
              </h3>
              <p className="text-xs text-[#657671] font-medium mt-0.5 leading-relaxed">
                {language === 'or' ? 'ଏହି ଚିକିତ୍ସା ପାଇଁ ଆପଣଙ୍କ ଉତ୍ତର ଡାକ୍ତରଙ୍କ ସହିତ ସୁରକ୍ଷିତ ଭାବେ ବଣ୍ଟନ କରନ୍ତୁ।' : language === 'hi' ? 'इस मुलाकात के लिए अपनी देखभाल टीम के साथ अपने उत्तर साझा करें।' : 'Share your answers with your care team for this visit.'}
              </p>
            </div>
          </div>
          <div className="h-6 w-6 rounded-full bg-[#203B38] text-white flex items-center justify-center shrink-0 mt-1 shadow-xs">
            <Check size={14} strokeWidth={3.5} />
          </div>
        </div>

        {/* Card 2: Keep Original Audio Toggle */}
        <div className="p-4 rounded-2xl bg-white border border-[#DCE5DE] shadow-xs my-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <MicOff size={18} className="text-[#657671]" />
              <span className="text-sm font-heading font-bold text-[#203B38]">
                {language === 'or' ? 'ଅସଲି ଅଡିଓ ସଂରକ୍ଷଣ କରିବେ କି?' : language === 'hi' ? 'मूल ऑडियो सुरक्षित रखें?' : 'Keep original audio?'}
              </span>
            </div>
            {/* Toggle switch */}
            <button
              type="button"
              onClick={() => setKeepAudio(!keepAudio)}
              className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ${
                keepAudio ? 'bg-[#28665C]' : 'bg-slate-300'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                  keepAudio ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <p className="text-xs text-[#657671] font-medium leading-relaxed">
            {language === 'or' ? 'ଐଚ୍ଛିକ • ବନ୍ଦ। ଆପଣ ସ୍ୱର ବ୍ୟବହାର କରିପାରିବେ। ଆପଣ ଅନୁମତି ନଦେବା ପର୍ଯ୍ୟନ୍ତ ପ୍ରକ୍ରିୟାକରଣ ପରେ ଅସଲି ରେକର୍ଡିଂ ସ୍ୱତଃ ବିଲୋପ ହୋଇଯିବ।' : language === 'hi' ? 'वैकल्पिक • बंद। आप अभी भी आवाज का उपयोग कर सकते हैं। जब तक आप सहमति नहीं देते, मूल रिकॉर्डिंग हटा दी जाती है।' : 'Optional • Off. You can still use voice. Original recordings are deleted after processing unless you opt in.'}
          </p>

          <button
            type="button"
            onClick={onDecline}
            className="text-xs font-bold text-[#28665C] hover:underline block pt-1"
          >
            {language === 'or' ? 'କର୍ମଚାରୀଙ୍କ ସହିତ ଯେକୌଣସି ସମୟରେ ଏହି ପସନ୍ଦ ବଦଳାନ୍ତୁ' : language === 'hi' ? 'स्टाफ के साथ कभी भी यह विकल्प बदलें' : 'Change this choice with staff anytime'}
          </button>
        </div>

        {/* DPDP Privacy Badge Notice */}
        <div className="p-3 rounded-2xl bg-[#E7F0E9] border border-[#DCE5DE] flex items-center gap-2.5 my-2">
          <ShieldCheck size={18} className="text-[#28665C] shrink-0" />
          <span className="text-[11px] font-semibold text-[#203B38] leading-tight">
            {language === 'or' ? 'ଭାରତୀୟ DPDP ଆଇନ ଅନୁଯାୟୀ ଆପଣଙ୍କ ସମସ୍ତ ତଥ୍ୟ ସମ୍ପୂର୍ଣ୍ଣ ଏନକ୍ରିପ୍ଟେଡ୍ ଓ ସୁରକ୍ଷିତ।' : 'Compliant with India DPDP Act 2023. Privacy assured.'}
          </span>
        </div>

      </div>

      {/* Primary Action Button */}
      <div className="pt-3">
        <button
          type="button"
          onClick={onAgree}
          className="w-full py-4 px-6 rounded-2xl bg-[#28665C] hover:bg-[#203B38] active:scale-[0.99] text-white font-heading font-bold text-base shadow-lg shadow-[#28665C]/20 flex items-center justify-center gap-2.5 transition-all"
        >
          <ArrowRight size={20} />
          <span>{language === 'or' ? 'ଆଗକୁ ବଢ଼ନ୍ତୁ' : language === 'hi' ? 'आगे बढ़ें' : 'Continue'}</span>
        </button>
      </div>

    </div>
  );
};

export default PrivacyConsent;
