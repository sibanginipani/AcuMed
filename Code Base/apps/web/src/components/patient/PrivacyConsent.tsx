import React from 'react';
import { Language } from '../../types';
import { I18N_STRINGS } from '../../data/mockData';
import { ShieldCheck, Lock, Trash2, Mic, Volume2, ArrowLeft, Check, X } from 'lucide-react';

interface PrivacyConsentProps {
  language: Language;
  onAgree: () => void;
  onDecline: () => void;
  onBack: () => void;
}

/**
 * Privacy & DPDP Consent Screen (Screen 2)
 * 
 * Statutory & Ethical Mandate:
 * Under India's Digital Personal Data Protection (DPDP) Act 2023 and Section 43A of the IT Act,
 * recording biometric voice data in a public hospital kiosk requires explicit, informed,
 * freely given consent before capturing audio.
 * 
 * This screen provides:
 * 1. Plain-language explanation in the chosen tongue.
 * 2. Visual icons clarifying the 3 data guarantees:
 *    - Purpose Limitation: Only used for OPD triage.
 *    - Cryptographic Security: Encrypted at rest.
 *    - Guaranteed Erasure: Raw audio auto-purged after doctor signs SOAP.
 * 3. Text-to-speech option for non-literate patients.
 */
export const PrivacyConsent: React.FC<PrivacyConsentProps> = ({
  language,
  onAgree,
  onDecline,
  onBack,
}) => {
  const strings = I18N_STRINGS[language];

  const handleSpeakConsent = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(strings.consentBody);
      utterance.lang = language === 'or' ? 'or-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-md mx-auto p-6 justify-between select-none">
      {/* Navigation & Header */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20 flex items-center gap-1.5">
            <ShieldCheck size={14} /> DPDP Act 2023
          </span>
        </div>

        <h2 className="text-xl font-heading font-bold text-white tracking-tight">
          {strings.consentTitle}
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          ସୂଚନା ସୁରକ୍ଷା ଓ ଗୋପନୀୟତା ନିୟମାବଳୀ • Data Privacy & Rights
        </p>
      </div>

      {/* Main Consent Container */}
      <div className="my-auto space-y-4 py-4">
        {/* Audio helper button */}
        <button
          type="button"
          onClick={handleSpeakConsent}
          className="w-full flex items-center justify-between p-3.5 rounded-xl bg-teal-950/40 border border-teal-500/30 text-teal-300 text-xs font-medium hover:bg-teal-900/30 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Volume2 size={16} />
            <span>ଏହି ନିୟମ ଶୁଣିବା ପାଇଁ ଚିପନ୍ତୁ (Listen in {language.toUpperCase()})</span>
          </span>
          <span className="text-[11px] underline">Play Audio</span>
        </button>

        {/* Legal body explanation */}
        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 text-neutral-300 text-xs leading-relaxed space-y-3">
          <p>{strings.consentBody}</p>

          <div className="pt-2 border-t border-neutral-800 space-y-2.5">
            <div className="flex items-start gap-2.5 text-neutral-400">
              <Mic size={15} className="text-teal-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-neutral-200">Voice Transcription:</strong> Spoken answers are translated into doctor notes for faster OPD triage.
              </span>
            </div>

            <div className="flex items-start gap-2.5 text-neutral-400">
              <Lock size={15} className="text-cyan-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-neutral-200">Encrypted Storage:</strong> Encrypted using SHA-256 and AES-256 on secure hospital premises.
              </span>
            </div>

            <div className="flex items-start gap-2.5 text-neutral-400">
              <Trash2 size={15} className="text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-neutral-200">Automatic Audio Erasure:</strong> Audio recordings are permanently deleted upon prescription completion.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons: Explicit Agreement / Decline */}
      <div className="space-y-3 pb-4">
        <button
          type="button"
          onClick={onAgree}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-neutral-950 font-heading font-bold text-base flex items-center justify-center gap-2 shadow-[0_8px_25px_rgba(20,184,166,0.35)] transition-all duration-200 active:scale-[0.98]"
        >
          <Check size={18} strokeWidth={3} />
          <span>{strings.consentAgree}</span>
        </button>

        <button
          type="button"
          onClick={onDecline}
          className="w-full py-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white font-medium text-xs flex items-center justify-center gap-2 border border-neutral-800 transition-colors"
        >
          <X size={15} />
          <span>{strings.consentDecline} (Manual Paper Slip Desk)</span>
        </button>
      </div>
    </div>
  );
};

export default PrivacyConsent;
