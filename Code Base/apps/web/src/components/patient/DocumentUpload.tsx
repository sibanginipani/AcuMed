import React, { useState } from 'react';
import { Language } from '../../types';
import { Camera, Upload, FileText, FlaskConical, ScanText, ArrowRight, RotateCcw, Crop, RefreshCw } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface DocumentUploadProps {
  language: Language;
  onDocumentProcessed: (fact?: any) => void;
  onSkip: () => void;
  onBack: () => void;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({
  language,
  onDocumentProcessed,
  onSkip,
}) => {
  const [selectedPage, setSelectedPage] = useState<number>(1);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadPercent, setUploadPercent] = useState<number>(64);

  const t = {
    en: {
      eyebrow: 'YOUR RECORDS',
      title: 'Bring your old papers?',
      subtitle: 'Prescription or lab slips. We will show the photo to your care team.',
      spokenPrompt: 'Listen to this',
      cameraBtn: 'Camera',
      uploadBtn: 'Upload',
      page1Title: 'Prescription',
      page1Badge: 'Needs check',
      page2Title: 'Lab report',
      page2Badge: 'Uploading',
      selectedPageLabel: `Page ${selectedPage} • Retake / Crop`,
      retakeBtn: 'Retake',
      cropBtn: 'Crop',
      progressLabel: `Lab report • ${uploadPercent}%`,
      progressSize: '220 KB / 344 KB',
      noticeText: 'Prescription dose is unclear. “Needs check” — staff must verify it. Nothing is accepted automatically.',
      continueBtn: 'Continue with documents',
      skipBtn: 'Skip for now',
    },
    hi: {
      eyebrow: 'आपके पुराने दस्तावेज़',
      title: 'क्या आपके पास पुराने पर्चे हैं?',
      subtitle: 'पर्चे या टेस्ट रिपोर्ट। हम यह फोटो आपकी डॉक्टर टीम को दिखाएंगे।',
      spokenPrompt: 'इसे सुनें',
      cameraBtn: 'कैमरा',
      uploadBtn: 'अपलोड',
      page1Title: 'दवा का पर्चा',
      page1Badge: 'जांच आवश्यक',
      page2Title: 'लैब रिपोर्ट',
      page2Badge: 'अपलोड हो रहा है',
      selectedPageLabel: `पृष्ठ ${selectedPage} • दोबारा लें / क्रॉप करें`,
      retakeBtn: 'दोबारा लें',
      cropBtn: 'क्रॉप करें',
      progressLabel: `लैब रिपोर्ट • ${uploadPercent}%`,
      progressSize: '220 KB / 344 KB',
      noticeText: 'पर्चे की खुराक अस्पष्ट है। “जांच आवश्यक” — स्वास्थ्य कर्मी इसे सत्यापित करेंगे।',
      continueBtn: 'दस्तावेज़ों के साथ आगे बढ़ें',
      skipBtn: 'अभी छोड़ें',
    },
    or: {
      eyebrow: 'ଆପଣଙ୍କ ପୁରୁଣା କାଗଜପତ୍ର',
      title: 'ପୁରୁଣା ପ୍ରେସକ୍ରିପସନ୍ ଅଛି କି?',
      subtitle: 'ପ୍ରେସକ୍ରିପସନ୍ ବା ଲାବ୍ ରିପୋର୍ଟ। ଡାକ୍ତର ଦେଖିବା ପାଇଁ ଫଟୋ ଉଠାନ୍ତୁ।',
      spokenPrompt: 'ଏହା ଶୁଣନ୍ତୁ',
      cameraBtn: 'କ୍ୟାମେରା',
      uploadBtn: 'ଅପଲୋଡ୍',
      page1Title: 'ପ୍ରେସକ୍ରିପସନ୍',
      page1Badge: 'ଯାଞ୍ଚ ଦରକାର',
      page2Title: 'ଲାବ୍ ରିପୋର୍ଟ',
      page2Badge: 'ଅପଲୋଡ୍ ଚାଲିଛି',
      selectedPageLabel: `ପୃଷ୍ଠା ${selectedPage} • ପୁଣି ଉଠାନ୍ତୁ / କ୍ରପ୍ କରନ୍ତୁ`,
      retakeBtn: 'ପୁଣି ଉଠାନ୍ତୁ',
      cropBtn: 'କ୍ରପ୍',
      progressLabel: `ଲାବ୍ ରିପୋର୍ଟ • ${uploadPercent}%`,
      progressSize: '220 KB / 344 KB',
      noticeText: 'ପ୍ରେସକ୍ରିପସନ୍ ଔଷଧ ସ୍ପଷ୍ଟ ଦିଶୁନାହିଁ। “ଯାଞ୍ଚ ଦରକାର” — ଡାକ୍ତର ଏହାକୁ ନିଜେ ଯାଞ୍ଚ କରିବେ।',
      continueBtn: 'ଡକ୍ୟୁମେଣ୍ଟ୍ ସହିତ ଆଗକୁ ବଢ଼ନ୍ତୁ',
      skipBtn: 'ବର୍ତ୍ତମାନ ଛାଡ଼ନ୍ତୁ',
    },
  }[language];

  const handleSimulateUpload = () => {
    setIsUploading(true);
    let p = 64;
    const interval = setInterval(() => {
      p += 12;
      if (p >= 100) {
        clearInterval(interval);
        setUploadPercent(100);
        setIsUploading(false);
      } else {
        setUploadPercent(p);
      }
    }, 200);
  };

  const handleProceed = () => {
    onDocumentProcessed({
      id: 'F07',
      sourceType: 'OCR_DOCUMENT',
      category: 'MEDICATION',
      displayName: 'Stored Metformin 500mg BD',
      rawValue: 'Stored Rx: Metformin 500 mg BD (Prescription 12 Apr 2026)',
      isNegated: false,
      isRedFlag: false,
      confidence: 0.88,
      hasPrescriptionCrop: true,
      provenanceQuote: 'Uploaded Rx photo: "Metformin 500mg twice daily"',
    });
  };

  return (
    <div className="flex flex-col space-y-5">
      {/* Question Header */}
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

      {/* Spoken Prompt Banner */}
      <SpokenPromptBanner
        text={`${t.title}. ${t.subtitle}`}
        language={language}
        label={t.spokenPrompt}
      />

      {/* Camera and Upload Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleSimulateUpload}
          className="h-12 rounded-xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-semibold text-[14px] flex items-center justify-center gap-2 shadow-sm transition-all"
        >
          <Camera size={18} />
          <span>{t.cameraBtn}</span>
        </button>

        <button
          type="button"
          onClick={handleSimulateUpload}
          className="h-12 rounded-xl bg-white hover:bg-slate-50 border border-[#DCE5DE] text-[#203B38] font-semibold text-[14px] flex items-center justify-center gap-2 transition-all shadow-xs"
        >
          <Upload size={18} className="text-[#28665C]" />
          <span>{t.uploadBtn}</span>
        </button>
      </div>

      {/* Page Thumbnails */}
      <div className="grid grid-cols-2 gap-3">
        {/* Prescription Card */}
        <div
          onClick={() => setSelectedPage(1)}
          className={`p-3.5 rounded-2xl bg-white cursor-pointer transition-all border ${
            selectedPage === 1
              ? 'border-[#28665C] ring-1 ring-[#28665C] shadow-sm'
              : 'border-[#DCE5DE] hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[13px] font-bold text-[#203B38] flex items-center gap-1.5">
              <FileText size={16} className="text-[#28665C]" />
              {t.page1Title}
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF3E8] border border-[#FDBA74] text-[#80500C]">
              {t.page1Badge}
            </span>
          </div>

          {/* Document Preview Skeleton Lines */}
          <div className="p-3 bg-[#F6F7F3] rounded-xl space-y-1.5">
            <div className="h-1.5 bg-slate-300 rounded-full w-4/5" />
            <div className="h-1.5 bg-slate-300 rounded-full w-full" />
            <div className="h-1.5 bg-slate-300 rounded-full w-3/5" />
          </div>
        </div>

        {/* Lab Report Card */}
        <div
          onClick={() => setSelectedPage(2)}
          className={`p-3.5 rounded-2xl bg-white cursor-pointer transition-all border ${
            selectedPage === 2
              ? 'border-[#28665C] ring-1 ring-[#28665C] shadow-sm'
              : 'border-[#DCE5DE] hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[13px] font-bold text-[#203B38] flex items-center gap-1.5">
              <FlaskConical size={16} className="text-[#28665C]" />
              {t.page2Title}
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E7F0E9] text-[#28665C]">
              {uploadPercent >= 100 ? 'Uploaded' : t.page2Badge}
            </span>
          </div>

          {/* Lab Preview Skeleton Lines */}
          <div className="p-3 bg-[#F6F7F3] rounded-xl space-y-1.5">
            <div className="h-1.5 bg-slate-300 rounded-full w-full" />
            <div className="h-1.5 bg-slate-300 rounded-full w-4/5" />
            <div className="h-1.5 bg-slate-300 rounded-full w-1/2" />
          </div>
        </div>
      </div>

      {/* Selected Page Controls */}
      <div className="space-y-2">
        <p className="text-[12px] font-semibold text-[#657671]">
          {t.selectedPageLabel}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleSimulateUpload}
            className="h-11 rounded-xl bg-white hover:bg-slate-50 border border-[#DCE5DE] text-[#203B38] font-semibold text-[13px] flex items-center justify-center gap-2"
          >
            <Camera size={16} className="text-[#28665C]" />
            <span>{t.retakeBtn}</span>
          </button>
          <button
            type="button"
            className="h-11 rounded-xl bg-white hover:bg-slate-50 border border-[#DCE5DE] text-[#203B38] font-semibold text-[13px] flex items-center justify-center gap-2"
          >
            <Crop size={16} className="text-[#28665C]" />
            <span>{t.cropBtn}</span>
          </button>
        </div>
      </div>

      {/* Upload Progress Bar */}
      <div className="p-3.5 bg-white rounded-2xl border border-[#DCE5DE] space-y-2">
        <div className="flex items-center justify-between text-[12px] font-semibold text-[#203B38]">
          <span className="flex items-center gap-1.5">
            {isUploading && <RefreshCw size={13} className="animate-spin text-[#28665C]" />}
            {t.progressLabel}
          </span>
          <span className="font-mono text-[#657671] text-[11px]">{t.progressSize}</span>
        </div>
        <div className="h-2 w-full bg-[#E7F0E9] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#28665C] transition-all duration-300 rounded-full"
            style={{ width: `${uploadPercent}%` }}
          />
        </div>
      </div>

      {/* Unclear Rx Notice Banner */}
      <div className="p-3.5 rounded-2xl bg-[#FFF8F3] border border-[#FDBA74] flex items-start gap-2.5">
        <ScanText size={18} className="text-[#C05621] shrink-0 mt-0.5" />
        <p className="text-[12px] text-[#80500C] leading-snug font-medium">
          {t.noticeText}
        </p>
      </div>

      {/* Primary Actions */}
      <div className="space-y-2.5 pt-1">
        <button
          type="button"
          onClick={handleProceed}
          className="w-full h-13 rounded-2xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-[15px] shadow-sm flex items-center justify-center gap-2 transition-all"
        >
          <span>{t.continueBtn}</span>
          <ArrowRight size={18} />
        </button>

        <button
          type="button"
          onClick={onSkip}
          className="w-full h-11 rounded-xl bg-white hover:bg-slate-50 border border-[#DCE5DE] text-[#203B38] font-semibold text-[13px] flex items-center justify-center gap-2 transition-all"
        >
          <RotateCcw size={15} className="text-[#657671]" />
          <span>{t.skipBtn}</span>
        </button>
      </div>
    </div>
  );
};

export default DocumentUpload;
