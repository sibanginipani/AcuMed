import React, { useState } from 'react';
import { Language } from '../../types';
import { ShieldCheck, HeartHandshake, MicOff, Check, ArrowRight, UserCheck } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface PrivacyConsentProps {
  language: Language;
  onAgree: () => void;
  onDecline: () => void;
  onBack: () => void;
}

/**
 * Screen 2: Privacy and Consent (Kendrapara District Hospital Design)
 */
export const PrivacyConsent: React.FC<PrivacyConsentProps> = ({
  language,
  onAgree,
  onDecline,
}) => {
  const [keepAudio, setKeepAudio] = useState(false);
  const [showDeclineNotice, setShowDeclineNotice] = useState(false);

  return (
    <div className="flex flex-col justify-between flex-1 py-1 space-y-4">
      <div className="space-y-3">
        {/* Eyebrow & Title */}
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2878C7] block mb-1">
            {language === 'or' ? 'ଆରମ୍ଭ କରିବା ପୂର୍ବରୁ • ଗୋପନୀୟତା' : language === 'hi' ? 'आरंभ से पहले • गोपनीयता' : 'BEFORE WE BEGIN • PRIVACY'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#172B45] tracking-tight">
            {language === 'or' ? 'ଆପଣଙ୍କ ପସନ୍ଦ। ଆପଣଙ୍କ ଗୋପନୀୟତା।' : language === 'hi' ? 'आपकी पसंद। आपकी गोपनीयता।' : 'Your choice. Your privacy.'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] font-medium mt-1">
            {language === 'or' ? 'କେନ୍ଦ୍ରାପଡ଼ା ଡାକ୍ତରଖାନାରେ ଆପଣଙ୍କ ତଥ୍ୟ ସମ୍ପୂର୍ଣ୍ଣ ସୁରକ୍ଷିତ।' : language === 'hi' ? 'जिला अस्पताल में आपकी जानकारी पूर्णतः सुरक्षित है।' : 'All patient records are strictly protected under the DPDP Act 2023.'}
          </p>
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          promptText={language === 'or' ? 'ଆପଣଙ୍କ ବିକଳ୍ପଗୁଡ଼ିକ ଶୁଣନ୍ତୁ' : language === 'hi' ? 'अपने विकल्प सुनें' : 'Listen to your choices'}
          speechText={language === 'or' ? 'ଆପଣଙ୍କ ତଥ୍ୟ କେବଳ ଏହି ଚିକିତ୍ସା ପାଇଁ ଡାକ୍ତରଙ୍କ ସହ ସେୟାର ହେବ। ଅଡିଓ ରେକର୍ଡିଂ ତୁରନ୍ତ ଡିଲିଟ ହୋଇଯିବ।' : 'Your answers are shared only with your care team for this visit. Original audio is deleted unless you opt in.'}
          language={language}
        />

        {/* Card 1: Care Intake (Pre-selected) */}
        <div className="p-4 rounded-2xl bg-[#EAF3FF] border-2 border-[#2878C7] shadow-xs flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-white text-[#2878C7] border border-[#BFDBFE] shrink-0 mt-0.5 shadow-2xs">
              <HeartHandshake size={20} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#172B45]">
                {language === 'or' ? 'ସ୍ୱାସ୍ଥ୍ୟ ସହାୟକ ପଞ୍ଜୀକରଣ' : language === 'hi' ? 'स्वास्थ्य देखभाल इनटेक' : 'Clinical Care Intake'}
              </h3>
              <p className="text-xs text-[#64748B] font-medium mt-0.5 leading-relaxed">
                {language === 'or' ? 'ଏହି ଚିକିତ୍ସା ପାଇଁ ଆପଣଙ୍କ ଉତ୍ତର ଡାକ୍ତରଙ୍କ ସହିତ ସୁରକ୍ଷିତ ଭାବେ ବଣ୍ଟନ କରନ୍ତୁ।' : language === 'hi' ? 'इस मुलाकात के लिए अपनी देखभाल टीम के साथ अपने उत्तर साझा करें।' : 'Share your health symptoms safely with your consultation doctor.'}
              </p>
            </div>
          </div>
          <div className="h-6 w-6 rounded-full bg-[#2878C7] text-white flex items-center justify-center shrink-0 mt-1 shadow-xs">
            <Check size={14} strokeWidth={3.5} />
          </div>
        </div>

        {/* Card 2: Keep Original Audio Toggle */}
        <div className="p-4 rounded-2xl bg-white border border-[#E4EAF2] shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <MicOff size={18} className="text-[#64748B]" />
              <span className="text-sm font-bold text-[#172B45]">
                {language === 'or' ? 'ଅସଲି ଅଡିଓ ସଂରକ୍ଷଣ କରିବେ କି?' : language === 'hi' ? 'मूल ऑडियो सुरक्षित रखें?' : 'Keep voice recording?'}
              </span>
            </div>
            {/* Toggle switch */}
            <button
              type="button"
              onClick={() => setKeepAudio(!keepAudio)}
              className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ${
                keepAudio ? 'bg-[#2878C7]' : 'bg-slate-300'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                  keepAudio ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <p className="text-xs text-[#64748B] font-medium leading-relaxed">
            {language === 'or' ? 'ଐଚ୍ଛିକ • ଆପଣ ଅନୁମତି ନଦେବା ପର୍ଯ୍ୟନ୍ତ ପ୍ରକ୍ରିୟାକରଣ ପରେ ଅସଲି ରେକର୍ଡିଂ ସ୍ୱତଃ ବିଲୋପ ହୋଇଯିବ।' : language === 'hi' ? 'वैकल्पिक • जब तक आप सहमति नहीं देते, मूल रिकॉर्डिंग हटा दी जाती है।' : 'Optional • Voice recordings are automatically deleted after consultation unless explicitly saved.'}
          </p>

          <button
            type="button"
            onClick={() => setShowDeclineNotice(true)}
            className="text-xs font-bold text-[#2878C7] hover:underline block pt-1 cursor-pointer"
          >
            {language === 'or' ? 'ସହାୟତା କର୍ମଚାରୀଙ୍କୁ ପଚାରନ୍ତୁ' : language === 'hi' ? 'स्टाफ से सहायता मांगें' : 'Request assisted check-in with counter staff'}
          </button>
        </div>

        {/* Assisted Check-in Notice Dialog */}
        {showDeclineNotice && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2 animate-in fade-in">
            <div className="flex items-center gap-2 font-bold">
              <UserCheck size={16} />
              <span>
                {language === 'or'
                  ? 'ସହାୟତା କିଓସ୍କ ମୋଡ୍ ଉପଲବ୍ଧ'
                  : language === 'hi'
                  ? 'सहायता प्राप्त कियोस्क मोड उपलब्ध'
                  : 'Assisted Kiosk Mode Available'}
              </span>
            </div>
            <p>
              {language === 'or'
                ? 'ଯଦି ଆପଣ ଡିଜିଟାଲ୍ ସ୍କ୍ରିନ୍ ବ୍ୟବହାର କରିବାକୁ ଅସୁବିଧା ଅନୁଭବ କରୁଛନ୍ତି, ଆମ କାଉଣ୍ଟର ସହାୟକ ବ୍ୟକ୍ତିଗତ ଭାବେ ଆପଣଙ୍କୁ ସାହାଯ୍ୟ କରିବେ।'
                : language === 'hi'
                ? 'यदि आप डिजिटल टचस्क्रीन का उपयोग नहीं करना चाहते हैं, तो हमारे फ्रंट डेस्क सहायक व्यक्तिगत रूप से आपकी सहायता करेंगे।'
                : 'If you prefer not to use the digital touchscreen, our front desk volunteer will assist you in person. You may also proceed with anonymous token generation.'}
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowDeclineNotice(false)}
                className="px-3 py-1 rounded-lg bg-white border border-amber-300 font-bold cursor-pointer"
              >
                {language === 'or'
                  ? 'ଡିଜିଟାଲ୍ ଫର୍ମ ଜାରି ରଖନ୍ତୁ'
                  : language === 'hi'
                  ? 'डिजिटल इनटेक जारी रखें'
                  : 'Continue Digital Intake'}
              </button>
              <button
                type="button"
                onClick={onDecline}
                className="px-3 py-1 rounded-lg bg-amber-600 text-white font-bold cursor-pointer"
              >
                {language === 'or'
                  ? 'ସହାୟକଙ୍କୁ ଡାକନ୍ତୁ'
                  : language === 'hi'
                  ? 'सहायक को बुलाएं'
                  : 'Call Volunteer'}
              </button>
            </div>
          </div>
        )}

        {/* DPDP Privacy Badge Notice */}
        <div className="p-3 rounded-2xl bg-[#EAF3FF]/60 border border-[#BFDBFE] flex items-center gap-2.5">
          <ShieldCheck size={18} className="text-[#2878C7] shrink-0" />
          <span className="text-[11px] font-semibold text-[#172B45] leading-tight">
            {language === 'or'
              ? 'ଭାରତୀୟ DPDP ଆଇନ ଅନୁଯାୟୀ ଆପଣଙ୍କ ସମସ୍ତ ତଥ୍ୟ ସମ୍ପୂର୍ଣ୍ଣ ଏନକ୍ରିପ୍ଟେଡ୍ ଓ ସୁରକ୍ଷିତ।'
              : language === 'hi'
              ? 'भारतीय DPDP अधिनियम 2023 के तहत आपका स्वास्थ्य डेटा पूरी तरह से एन्क्रिप्टेड और सुरक्षित है।'
              : 'Compliant with India DPDP Act 2023. Kendrapara Health Security Certified.'}
          </span>
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onAgree}
          className="w-full py-4 px-6 rounded-2xl bg-[#2878C7] hover:bg-[#1F67B5] active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2.5 transition-all cursor-pointer"
        >
          <span>{language === 'or' ? 'ସମ୍ମତି ପ୍ରଦାନ କରୁଛି' : language === 'hi' ? 'सहमति देता हूँ' : 'I Agree & Continue'}</span>
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default PrivacyConsent;
