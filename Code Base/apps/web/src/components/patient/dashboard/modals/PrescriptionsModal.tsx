import React, { useState, useEffect } from 'react';
import { X, FileText, CheckCircle2, Volume2, Printer, Pill, Stethoscope, Camera, Sparkles, Copy } from 'lucide-react';
import { Language } from '../../../../types';
import { DocumentParseResponse } from '../../../../lib/apiClient';
import { resolveMedicineProfile } from '../../../../services/clinicalMedicineResolver';
import { synthesizeAndPlaySarvamVoice, stopSarvamVoice } from '../../../../lib/sarvamVoice';

interface PrescriptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
  onScanClick?: () => void;
  customMedicines?: any[];
  scannedDoc?: DocumentParseResponse | null;
}

export const PrescriptionsModal: React.FC<PrescriptionsModalProps> = ({
  isOpen,
  onClose,
  language = 'en',
  onScanClick,
  customMedicines,
  scannedDoc,
}) => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState<boolean>(false);

  // Prevent background body scroll when modal is active (mobile & desktop)
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const t = {
    en: {
      title: 'Digital Prescriptions & OCR',
      hospital: 'District Hospital, Kendrapara • Sarvam AI Document AI',
      signedBy: 'Digitally signed by Dr. Debi Prasad Jena, MD (Reg #OD-MED-4421)',
      activeRx: 'Active Prescription',
      issuedDate: 'Issued: Today, 09:45 AM',
      printBtn: 'Print / Save PDF',
      audioPrompt: 'Tap speaker to hear audio instructions in chosen language',
      ocrHeader: 'Raw Extracted Document Text (AI OCR Transcript)',
      clinicalSummary: 'Clinical Summary & Doctor Notes',
      copyOcr: 'Copy OCR Text',
      copied: 'Copied!',
      duration: 'Duration:',
    },
    or: {
      title: 'ଡିଜିଟାଲ୍ ପ୍ରେସକ୍ରିପସନ୍ ଓ OCR ତଥ୍ୟ',
      hospital: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ, କେନ୍ଦ୍ରାପଡ଼ା • Sarvam AI OCR',
      signedBy: 'ଡାକ୍ତର ଦେବୀ ପ୍ରସାଦ ଜେନାଙ୍କ ଦ୍ୱାରା ଡିଜିଟାଲ୍ ସ୍ୱାକ୍ଷରିତ (Reg #OD-MED-4421)',
      activeRx: 'ସକ୍ରିୟ ପ୍ରେସକ୍ରିପସନ୍',
      issuedDate: 'ତାରିଖ: ଆଜି, ସକାଳ ୦୯:୪୫',
      printBtn: 'ପିଡିଏଫ୍ ସେଭ୍ କରନ୍ତୁ',
      audioPrompt: 'ନିର୍ଦ୍ଦେଶ ଶୁଣିବା ପାଇଁ ସ୍ପିକର ବଟନ୍ ଦବାନ୍ତୁ',
      ocrHeader: 'ପ୍ରେସକ୍ରିପସନ୍ ରୁ ପଢ଼ାଯାଇଥିବା ମୂଳ ତଥ୍ୟ (OCR Transcript)',
      clinicalSummary: 'ଡାକ୍ତରୀ ନିର୍ଦ୍ଦେଶ ଓ ସାରାଂଶ',
      copyOcr: 'ତଥ୍ୟ କପି କରନ୍ତୁ',
      copied: 'କପି ହୋଇଛି!',
      duration: 'ସମୟସୀମା:',
    },
    hi: {
      title: 'डिजिटल पर्चे व OCR पाठ',
      hospital: 'जिला अस्पताल, केंद्रपाड़ा • Sarvam AI OCR',
      signedBy: 'डॉ. देबी प्रसाद जेना, एमडी द्वारा डिजिटल हस्ताक्षरित (Reg #OD-MED-4421)',
      activeRx: 'सक्रिय पर्चा',
      issuedDate: 'जारी: आज, सुबह 09:45',
      printBtn: 'प्रिंट / पीडीएफ सेव करें',
      audioPrompt: 'निर्देश सुनने के लिए स्पीकर बटन दबाएं',
      ocrHeader: 'पर्चे से निकाला गया मूल पाठ (AI OCR Transcript)',
      clinicalSummary: 'चिकित्सकीय सारांश व डॉक्टर नोट्स',
      copyOcr: 'OCR पाठ कॉपी करें',
      copied: 'कॉपी हो गया!',
      duration: 'अवधि:',
    },
  }[language] || {
    title: 'Digital Prescriptions & OCR',
    hospital: 'District Hospital, Kendrapara • Sarvam AI Document AI',
    signedBy: 'Digitally signed by Dr. Debi Prasad Jena, MD (Reg #OD-MED-4421)',
    activeRx: 'Active Prescription',
    issuedDate: 'Issued: Today, 09:45 AM',
    printBtn: 'Print / Save PDF',
    audioPrompt: 'Tap speaker to hear audio instructions in chosen language',
    ocrHeader: 'Raw Extracted Document Text (AI OCR Transcript)',
    clinicalSummary: 'Clinical Summary & Doctor Notes',
    copyOcr: 'Copy OCR Text',
    copied: 'Copied!',
    duration: 'Duration:',
  };

  const fallbackOcrText = `District Hospital Kendrapara - Outpatient Department (OPD)
Department: General Medicine | Counter 3
Consultant: Dr. Debi Prasad Jena, MD (OMC-48192-A)
Patient: Anil Pradhan | Age: 58 Yrs | Sex: Male
Date: 12 Apr 2026

Clinical Diagnosis: Type 2 Diabetes Mellitus, Essential HTN, Hyperlipidemia

Rx (Prescription):
1. Tab Glycomet 500mg (Metformin HCl) - 1 tab BD after meals x 30 days
2. Tab Calcirol 60K (Vit D3 & B12 60,000 IU) - 1 cap weekly after lunch x 15 days
3. Tab Telma 40mg (Telmisartan) - 1 tab OD at night x 30 days

Investigations Ordered:
• Serum Creatinine: 1.5 mg/dL (High - monitor renal profile)`;

  const activeExtractedText = scannedDoc?.extracted_text || fallbackOcrText;
  const activeSummary = scannedDoc?.summary || 'Handwritten OPD prescription slip detailing anti-diabetic (Metformin 500mg BD), vitamin supplementation (Vit D3 & B12 60k IU), and anti-hypertensive (Telmisartan 40mg OD) maintenance therapy.';

  // Build dynamic medicines if available
  const displayMedicines = customMedicines && customMedicines.length > 0 ? customMedicines.map((m, idx) => {
    const resolved = resolveMedicineProfile(
      m.name,
      m.genericName || m.brandName,
      m.indication?.[language] || m.indication?.en,
      m.instructions?.[language] || m.instructions?.en,
      m.dosage
    );

    return {
      id: m.id || `rx-custom-${idx}`,
      name: m.brandName || m.name,
      type: m.dosage?.includes('Cap') ? 'Capsule' : 'Tablet',
      dosage: m.dosage ? `${m.dosage} — ${m.timing || 'Once Daily'}` : '1 Tab — Once Daily',
      duration: '30 Days',
      instruction: resolved.instructions,
    };
  }) : [
    {
      id: 'rx-1',
      name: 'Metformin Hydrochloride 500mg',
      type: 'Tablet',
      dosage: '1 Tab — Once Daily (Morning with breakfast)',
      duration: '30 Days',
      instruction: {
        en: 'Take one tablet in the morning immediately after breakfast for blood sugar control.',
        or: 'ରକ୍ତ ଶର୍କରା ନିୟନ୍ତ୍ରଣ ପାଇଁ ସକାଳେ ଜଳଖିଆ ଖାଇବା ପରେ ଗୋଟିଏ ବଟିକା ଖାଆନ୍ତୁ।',
        hi: 'शुगर नियंत्रण के लिए सुबह नाश्ते के तुरंत बाद 1 गोली लें।',
      },
    },
    {
      id: 'rx-2',
      name: 'Vitamin D3 (Cholecalciferol 60,000 IU) & B12',
      type: 'Capsule',
      dosage: '1 Cap — Once Daily (After lunch)',
      duration: '15 Days',
      instruction: {
        en: 'Take one capsule after lunch with a glass of water.',
        or: 'ମଧ୍ୟାହ୍ନ ଭୋଜନ ପରେ ଏକ ଗ୍ଲାସ୍ ପାଣି ସହିତ ଗୋଟିଏ କ୍ୟାପସୁଲ୍ ଖାଆନ୍ତୁ।',
        hi: 'दोपहर के भोजन के बाद 1 कैप्सूल पानी के साथ लें।',
      },
    },
    {
      id: 'rx-3',
      name: 'Telmisartan 40mg',
      type: 'Tablet',
      dosage: '1 Tab — Once Daily (Night after dinner)',
      duration: '30 Days',
      instruction: {
        en: 'Take one tablet at night after dinner for blood pressure regulation.',
        or: 'ରକ୍ତଚାପ ନିୟନ୍ତ୍ରଣ ପାଇଁ ରାତିରେ ଖାଇବା ପରେ ଗୋଟିଏ ବଟିକା ଖାଆନ୍ତୁ।',
        hi: 'बीपी नियंत्रण के लिए रात के भोजन के बाद 1 गोली लें।',
      },
    },
  ];

  const handleSpeak = (id: string, text: string) => {
    if (playingId === id) {
      stopSarvamVoice();
      setPlayingId(null);
      return;
    }

    setPlayingId(id);
    synthesizeAndPlaySarvamVoice(text, {
      language: language === 'hi' ? 'hi' : language === 'or' ? 'or' : 'en',
      speaker: 'meera',
      onStart: () => setPlayingId(id),
      onEnd: () => setPlayingId(null),
    }).catch(() => {
      setPlayingId(null);
    });
  };

  const handleCopyText = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(activeExtractedText);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    }
  };

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-xs overscroll-none touch-none animate-in fade-in duration-200 cursor-pointer"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 shadow-2xl border border-[#E4EAF2] max-h-[85vh] sm:max-h-[88vh] flex flex-col overflow-hidden overscroll-contain cursor-default select-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E4EAF2] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center shrink-0">
              <FileText size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#172B45]">{t.title}</h3>
              <p className="text-[11px] font-medium text-[#64748B]">{t.hospital}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 text-[#64748B] hover:text-[#172B45] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto py-3 space-y-4 pr-1 overscroll-contain touch-pan-y">
          {/* Scan Physical Prescription Action Banner */}
          {onScanClick && (
            <button
              type="button"
              onClick={onScanClick}
              className="w-full p-3 rounded-2xl bg-gradient-to-r from-[#1D60A5] to-[#2878C7] hover:from-[#17528F] hover:to-[#226DB5] text-white flex items-center justify-between shadow-xs transition-all active:scale-98 cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <Camera size={16} />
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold block leading-tight">
                    {language === 'or'
                      ? 'ନୂଆ ପ୍ରେସକ୍ରିପସନ୍ ସ୍କାନ୍ କରନ୍ତୁ (Sarvam AI)'
                      : language === 'hi'
                      ? 'नया पर्चा स्कैन करें (Sarvam AI OCR)'
                      : 'Scan Physical Prescription (Sarvam AI OCR)'}
                  </span>
                  <span className="text-[10px] text-blue-100 font-medium">
                    {language === 'or'
                      ? 'କ୍ୟାମେରା ମାଧ୍ୟମରେ ଔଷଧ ଯୋଡ଼ନ୍ତୁ (Sub-3s processing)'
                      : language === 'hi'
                      ? 'कैमरा से फोटो लेकर दवाइयां जोड़ें'
                      : 'Snap photo to extract medicines & doctor notes'}
                  </span>
                </div>
              </div>
              <span className="text-xs font-bold text-white/90 group-hover:text-white group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                Scan →
              </span>
            </button>
          )}

          {/* Active Card Banner */}
          <div className="rounded-2xl p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold">
                {t.activeRx}
              </span>
              <span className="text-[11px] font-medium text-slate-500">{t.issuedDate}</span>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
              <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
              <span>{t.signedBy}</span>
            </div>
          </div>

          {/* Clinical Summary & Doctor Notes Banner */}
          {activeSummary && (
            <div className="p-3.5 rounded-2xl bg-[#EAF3FF] border border-[#BFDBFE]/80 flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#2878C7] text-white flex items-center justify-center shrink-0 mt-0.5">
                <Stethoscope size={15} />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold text-[#1E40AF] uppercase tracking-wider block">
                  {t.clinicalSummary}
                </span>
                <p className="text-xs text-[#172B45] leading-relaxed mt-0.5 font-medium">
                  {activeSummary}
                </p>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* RAW EXTRACTED OCR DOCUMENT TRANSCRIPT CONTAINER                 */}
          {/* ================================================================ */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-[#172B45] flex items-center gap-1.5">
                <FileText size={14} className="text-[#2878C7]" />
                <span>{t.ocrHeader}</span>
              </span>
              <button
                type="button"
                onClick={handleCopyText}
                className="text-[11px] font-bold text-[#2878C7] hover:text-blue-800 flex items-center gap-1 transition-colors cursor-pointer"
              >
                {copiedText ? (
                  <>
                    <CheckCircle2 size={12} className="text-emerald-600" />
                    <span className="text-emerald-600">{t.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    <span>{t.copyOcr}</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-700/80 text-slate-100 font-mono text-xs leading-relaxed max-h-48 overflow-y-auto whitespace-pre-wrap select-text shadow-inner">
              {activeExtractedText}
            </div>
          </div>

          <p className="text-[11px] text-[#64748B] italic">{t.audioPrompt}</p>

          {/* Prescribed Medicines List */}
          <div className="space-y-3">
            {displayMedicines.map((med: any) => {
              const instructionText = typeof med.instruction === 'string'
                ? med.instruction
                : (med.instruction?.[language] || med.instruction?.en || '');

              return (
                <div
                  key={med.id}
                  className="p-3.5 rounded-2xl border border-[#E4EAF2] bg-[#F8FAFC] space-y-2 hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-blue-100/70 text-[#2878C7] flex items-center justify-center shrink-0 mt-0.5">
                        <Pill size={16} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-[#172B45]">{med.name}</h4>
                        <p className="text-xs font-medium text-[#2878C7]">{med.dosage}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSpeak(med.id, instructionText)}
                      className={`p-2 rounded-xl border border-slate-200 hover:bg-white text-slate-600 transition-colors cursor-pointer ${
                        playingId === med.id ? 'bg-blue-600 text-white border-blue-600 animate-pulse' : ''
                      }`}
                      title="Audio playback"
                    >
                      <Volume2 size={16} />
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-[#64748B] pt-1.5 border-t border-slate-200/60">
                    <span>{t.duration} <strong className="text-[#172B45] font-semibold">{med.duration}</strong></span>
                    <span className="italic text-slate-600 font-medium">{instructionText}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-[#E4EAF2] flex items-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 py-2.5 rounded-xl bg-[#2878C7] hover:bg-[#1F67B5] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <Printer size={16} />
            <span>{t.printBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

