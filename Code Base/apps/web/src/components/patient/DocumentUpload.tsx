import React, { useState } from 'react';
import { Language } from '../../types';
import { Camera, Upload, FileText, FlaskConical, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface DocumentUploadProps {
  language: Language;
  onDocumentProcessed: (fact?: any) => void;
  onSkip: () => void;
  onBack: () => void;
}

/**
 * Screen 10: Previous Medical Documents & Prescription Upload (Kendrapara Design)
 */
export const DocumentUpload: React.FC<DocumentUploadProps> = ({
  language,
  onDocumentProcessed,
  onSkip,
}) => {
  const [hasUploaded, setHasUploaded] = useState<boolean>(false);
  const [docName, setDocName] = useState<string>('Kendrapara_OPD_Slip_Previous.pdf');

  const handleSimulateUpload = () => {
    setHasUploaded(true);
  };

  const handleProceed = () => {
    onDocumentProcessed({
      id: 'DOC-01',
      name: docName,
      type: 'PRESCRIPTION',
      verified: false,
    });
  };

  return (
    <div className="flex flex-col justify-between flex-1 py-1 space-y-4">
      <div className="space-y-3">
        {/* Eyebrow & Title */}
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2878C7] block mb-1">
            {language === 'or' ? 'ଆପଣଙ୍କ ପୁରୁଣା କାଗଜପତ୍ର • ଡକ୍ୟୁମେଣ୍ଟ୍' : language === 'hi' ? 'पुराने दस्तावेज़ • पर्चे' : 'PREVIOUS RECORDS • PRESCRIPTIONS'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#172B45] tracking-tight">
            {language === 'or' ? 'ପୁରୁଣା ପ୍ରେସକ୍ରିପସନ୍ ଅଛି କି?' : language === 'hi' ? 'क्या आपके पास पुराने पर्चे हैं?' : 'Bring any previous slips?'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] font-medium mt-1">
            {language === 'or' ? 'ପୂର୍ବ ପ୍ରେସକ୍ରିପସନ୍ ବା ଲାବ୍ ରିପୋର୍ଟର ଫଟୋ ଡାକ୍ତରଙ୍କ ପାଇଁ ଯୋଡ଼ନ୍ତୁ।' : language === 'hi' ? 'पुराने पर्चे या टेस्ट रिपोर्ट ताकि डॉक्टर इतिहास देख सकें।' : 'Upload or snap a photo of old prescriptions or lab slips for your consultation.'}
          </p>
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          promptText={language === 'or' ? 'ଏହା ଶୁଣନ୍ତୁ' : language === 'hi' ? 'इसे सुनें' : 'Listen to this'}
          speechText={language === 'or' ? 'ଯଦି ପୂର୍ବ କାଗଜପତ୍ର ଅଛି ତେବେ ଫଟୋ ଉଠାନ୍ତୁ, କିମ୍ବା ଛାଡ଼ି ଆଗକୁ ବଢ଼ନ୍ତୁ।' : 'Attach past documents if available, or skip to review.'}
          language={language}
        />

        {/* Upload Action Options */}
        <div className="grid grid-cols-2 gap-3 my-2">
          <button
            type="button"
            onClick={handleSimulateUpload}
            className="p-4 rounded-2xl bg-white border border-[#E4EAF2] hover:border-[#2878C7] flex flex-col items-center justify-center gap-2 cursor-pointer shadow-2xs transition-all active:scale-98"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center">
              <Camera size={24} />
            </div>
            <span className="text-xs font-bold text-[#172B45]">
              {language === 'or' ? 'କ୍ୟାମେରା ଫଟୋ' : language === 'hi' ? 'कैमरा से फोटो' : 'Camera Snap'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleSimulateUpload}
            className="p-4 rounded-2xl bg-white border border-[#E4EAF2] hover:border-[#2878C7] flex flex-col items-center justify-center gap-2 cursor-pointer shadow-2xs transition-all active:scale-98"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center">
              <Upload size={24} />
            </div>
            <span className="text-xs font-bold text-[#172B45]">
              {language === 'or' ? 'ଫାଇଲ୍ ଅପଲୋଡ୍' : language === 'hi' ? 'फ़ाइल अपलोड' : 'Upload File'}
            </span>
          </button>
        </div>

        {/* Uploaded File Confirmation */}
        {hasUploaded && (
          <div className="p-3.5 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 size={18} className="text-[#10B981]" />
              <div>
                <span className="text-xs font-bold text-[#15803D] block">{docName}</span>
                <span className="text-[10px] text-[#047857]">Attached • Stored for doctor review</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setHasUploaded(false)}
              className="text-[11px] font-bold text-red-600 underline"
            >
              Remove
            </button>
          </div>
        )}

        {/* Notice Card */}
        <div className="p-3 rounded-2xl bg-white border border-[#E4EAF2] flex items-start gap-2.5 shadow-2xs">
          <ShieldCheck size={16} className="text-[#2878C7] shrink-0 mt-0.5" />
          <p className="text-[11px] text-[#64748B] font-medium leading-relaxed">
            {language === 'or' ? 'ଡକ୍ୟୁମେଣ୍ଟ୍ ବାଧ୍ୟତାମୂଳକ ନୁହେଁ। ଆପଣ ଏହାକୁ ଛାଡ଼ି ମଧ୍ୟ ସିଧାସଳଖ ଟୋକନ୍ ପାଇପାରିବେ।' : 'Uploading documents is completely optional. You can skip directly to token confirmation.'}
          </p>
        </div>
      </div>

      {/* Primary Actions */}
      <div className="space-y-2 pt-2">
        <button
          type="button"
          onClick={hasUploaded ? handleProceed : onSkip}
          className="w-full py-4 px-6 rounded-2xl bg-[#2878C7] hover:bg-[#1F67B5] active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2.5 transition-all cursor-pointer"
        >
          <span>
            {hasUploaded
              ? language === 'or' ? 'ଡକ୍ୟୁମେଣ୍ଟ୍ ସହ ଆଗକୁ ବଢ଼ନ୍ତୁ' : language === 'hi' ? 'दस्तावेज़ के साथ आगे बढ़ें' : 'Continue with Documents'
              : language === 'or' ? 'ସମୀକ୍ଷା ପାଇଁ ଆଗକୁ ବଢ଼ନ୍ତୁ' : language === 'hi' ? 'समीक्षा के लिए आगे बढ़ें' : 'Continue to Final Review'}
          </span>
          <ArrowRight size={20} />
        </button>

        {!hasUploaded && (
          <button
            type="button"
            onClick={onSkip}
            className="w-full py-3 px-4 rounded-xl text-xs font-bold text-[#64748B] hover:text-[#172B45] hover:bg-slate-100 transition-all cursor-pointer text-center"
          >
            {language === 'or' ? 'ବର୍ତ୍ତମାନ ଛାଡ଼ନ୍ତୁ (କୌଣସି କାଗଜପତ୍ର ନାହିଁ)' : language === 'hi' ? 'अभी छोड़ें (कोई कागजात नहीं)' : 'Skip for now (No documents to attach)'}
          </button>
        )}
      </div>
    </div>
  );
};

export default DocumentUpload;
