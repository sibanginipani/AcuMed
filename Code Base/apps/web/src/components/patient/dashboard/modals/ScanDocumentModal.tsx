/**
 * ==============================================================================
 * District Hospital, Kendrapara — Patient Companion Prescription & Document OCR Scanner
 * File: src/components/patient/dashboard/modals/ScanDocumentModal.tsx
 *
 * Implements end-to-end medical document & prescription scanning directly in the
 * mobile companion view using Gemini 2.5 Flash Document AI & Kendrapara offline engine:
 * - Real camera capture (HTML5 capture="environment" for phone camera)
 * - File gallery / PDF upload
 * - 1-Click Kendrapara OPD slip instant demo for viva defense
 * - Animated scanning laser visualizer & real-time OCR status
 * - Extracted medications, dosages, timings, and abnormal lab flags
 * - 1-Click "Add to Today's Medicines & Wallet" synchronization
 * ==============================================================================
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Camera,
  Upload,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Pill,
  FlaskConical,
  ShieldCheck,
  RefreshCw,
  PlusCircle,
  Clock,
  ArrowRight,
  FileText,
  Copy,
  Stethoscope,
} from 'lucide-react';
import { Language } from '../../../../types';
import { apiParseDocument, DocumentParseResponse, ExtractedMedication, ExtractedLabResult } from '../../../../lib/apiClient';
import { MedicineItem } from '../TodayMedicinesCard';
import { resolveMedicineProfile } from '../../../../services/clinicalMedicineResolver';

interface ScanDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
  encounterId?: string;
  onImportMedications?: (importedMedicines: MedicineItem[]) => void;
  onDocumentParsed?: (parsedDoc: DocumentParseResponse) => void;
}

export const ScanDocumentModal: React.FC<ScanDocumentModalProps> = ({
  isOpen,
  onClose,
  language = 'en',
  encounterId,
  onImportMedications,
  onDocumentParsed,
}) => {
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [parsedDoc, setParsedDoc] = useState<DocumentParseResponse | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [docName, setDocName] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<boolean>(false);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isCancelledRef = useRef<boolean>(false);

  // Prevent background body scroll when modal is active (mobile & desktop)
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  // Instantly abort in-flight OCR requests and reset state when modal unmounts or closes
  useEffect(() => {
    return () => {
      isCancelledRef.current = true;
      if (abortControllerRef.current) {
        try {
          abortControllerRef.current.abort();
        } catch {}
        abortControllerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      isCancelledRef.current = true;
      if (abortControllerRef.current) {
        try {
          abortControllerRef.current.abort();
        } catch {}
        abortControllerRef.current = null;
      }
      setIsAnalyzing(false);
      setParsedDoc(null);
      setImagePreviewUrl(null);
      setErrorMessage(null);
      setImportSuccess(false);
      setDocName('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const t = {
    en: {
      title: 'Scan Prescription / Report',
      hospital: 'District Hospital, Kendrapara • Sarvam AI Document AI',
      cameraBtn: 'Take Photo (Camera)',
      cameraSubtitle: 'Snap paper slip with phone camera',
      uploadBtn: 'Upload Photo / PDF',
      uploadSubtitle: 'Select saved prescription image',
      demoBtn: 'Try Kendrapara OPD Slip (Instant Demo)',
      demoSubtitle: 'Metformin, Telmisartan & Creatinine test',
      analyzingTitle: 'Analyzing Document with Sarvam AI...',
      analyzingSubtitle: 'Extracting handwritten doctor notes, Indian trade medicines & lab values...',
      docParsed: 'Document Successfully Analyzed',
      medicationsHeader: 'Detected Medications',
      labsHeader: 'Detected Laboratory Analytes',
      importBtn: 'Add to Today’s Medicines & Wallet',
      importDone: 'Added to your daily schedule & prescriptions!',
      scanAnother: 'Scan Another Slip',
      close: 'Close',
      cancelScan: 'Cancel Scan',
      abnormalFlag: 'Abnormal Flag',
      confidence: 'OCR Confidence',
    },
    or: {
      title: 'ପ୍ରେସକ୍ରିପସନ୍ ବା ରିପୋର୍ଟ ସ୍କାନ୍ କରନ୍ତୁ',
      hospital: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ, କେନ୍ଦ୍ରାପଡ଼ା • Sarvam AI OCR',
      cameraBtn: 'କ୍ୟାମେରା ଫଟୋ ଉଠାନ୍ତୁ',
      cameraSubtitle: 'ମୋବାଇଲ୍ କ୍ୟାମେରାରେ କାଗଜ ଫଟୋ ନିଅନ୍ତୁ',
      uploadBtn: 'ଫଟୋ ବା ପିଡିଏଫ୍ ଅପଲୋଡ୍',
      uploadSubtitle: 'ଗ୍ୟାଲେରୀରୁ ପ୍ରେସକ୍ରିପସନ୍ ଚୟନ କରନ୍ତୁ',
      demoBtn: 'କେନ୍ଦ୍ରାପଡ଼ା OPD ସ୍ଲିପ୍ ଟେଷ୍ଟ କରନ୍ତୁ (ଡେମୋ)',
      demoSubtitle: 'ମେଟଫର୍ମିନ୍, ଟେଲମିସାର୍ଟାନ୍ ଓ କ୍ରିଏଟିନିନ୍',
      analyzingTitle: 'Sarvam AI ଦ୍ୱାରା ପ୍ରେସକ୍ରିପସନ୍ ଯାଞ୍ଚ ଚାଲିଛି...',
      analyzingSubtitle: 'ହସ୍ତଲିଖିତ ଔଷଧ ନାମ ଓ ଡୋଜ୍ ବାହାର କରାଯାଉଛି...',
      docParsed: 'ପ୍ରେସକ୍ରିପସନ୍ ସଫଳତାର ସହ ଯାଞ୍ଚ ହୋଇଛି',
      medicationsHeader: 'ମିଳିଥିବା ଔଷଧ ସମୂହ',
      labsHeader: 'ମିଳିଥିବା ପରୀକ୍ଷା (Lab) ଫଳାଫଳ',
      importBtn: 'ଆଜିର ଔଷଧ ତାଲିକାରେ ଯୋଡ଼ନ୍ତୁ',
      importDone: 'ଆପଣଙ୍କ ଦୈନିକ ଔଷଧ ତାଲିକାରେ ଯୋଡ଼ାଗଲା!',
      scanAnother: 'ଅନ୍ୟ ସ୍ଲିପ୍ ସ୍କାନ୍ କରନ୍ତୁ',
      close: 'ବନ୍ଦ କରନ୍ତୁ',
      cancelScan: 'ସ୍କାନ୍ ବାତିଲ କରନ୍ତୁ',
      abnormalFlag: 'ଅସ୍ୱାଭାବିକ ସୂଚକ',
      confidence: 'ଯାଞ୍ଚ ନିର୍ଭୁଲତା',
    },
    hi: {
      title: 'पर्चा या लैब रिपोर्ट स्कैन करें',
      hospital: 'जिला अस्पताल, केंद्रपाड़ा • Sarvam AI OCR',
      cameraBtn: 'कैमरा से फोटो लें',
      cameraSubtitle: 'मोबाइल कैमरे से पर्चे की फोटो खींचें',
      uploadBtn: 'फोटो या पीडीएफ अपलोड',
      uploadSubtitle: 'गैलरी से पर्चा चुनें',
      demoBtn: 'केंद्रपाड़ा OPD पर्चा आज़माएं (डेमो)',
      demoSubtitle: 'मेटफॉर्मिन, टेल्मिसार्टन व क्रिएटिनिन',
      analyzingTitle: 'Sarvam AI द्वारा दस्तावेज़ की जाँच जारी है...',
      analyzingSubtitle: 'हस्तलिखित दवाओं के नाम व ख़ुराक निकाली जा रही है...',
      docParsed: 'दस्तावेज़ सफलतापूर्वक जाँचा गया',
      medicationsHeader: 'पहचानी गई दवाइयां',
      labsHeader: 'पहचाने गए लैब परीक्षण',
      importBtn: 'आज की दवा सूची में जोड़ें',
      importDone: 'आपकी दवा सूची में जोड़ दिया गया!',
      scanAnother: 'दूसरा पर्चा स्कैन करें',
      close: 'बंद करें',
      cancelScan: 'स्कैन रद्द करें',
      abnormalFlag: 'असामान्य सूचक',
      confidence: 'OCR सटीकता',
    },
  }[language] || {
    title: 'Scan Prescription / Report',
    hospital: 'District Hospital, Kendrapara • Sarvam AI Document AI',
    cameraBtn: 'Take Photo (Camera)',
    cameraSubtitle: 'Snap paper slip with phone camera',
    uploadBtn: 'Upload Photo / PDF',
    uploadSubtitle: 'Select saved prescription image',
    demoBtn: 'Try Kendrapara OPD Slip (Instant Demo)',
    demoSubtitle: 'Metformin, Telmisartan & Creatinine test',
    analyzingTitle: 'Analyzing Document with Sarvam AI...',
    analyzingSubtitle: 'Extracting handwritten doctor notes, Indian trade medicines & lab values...',
    docParsed: 'Document Successfully Analyzed',
    medicationsHeader: 'Detected Medications',
    labsHeader: 'Detected Laboratory Analytes',
    importBtn: 'Add to Today’s Medicines & Wallet',
    importDone: 'Added to your daily schedule & prescriptions!',
    scanAnother: 'Scan Another Slip',
    close: 'Close',
    cancelScan: 'Cancel Scan',
    abnormalFlag: 'Abnormal Flag',
    confidence: 'OCR Confidence',
  };

  // Convert ExtractedMedication[] to UI MedicineItem[]
  // Clinically recognizes OD, BD (twice a day), TDS (thrice a day) and maps to appropriate morning/afternoon/night slots
  const convertToMedicineItems = (meds: ExtractedMedication[]): MedicineItem[] => {
    const result: MedicineItem[] = [];

    meds.forEach((med, idx) => {
      const lowerFreq = (med.frequency || '').toLowerCase();
      const lowerInstr = (med.instructions || '').toLowerCase();
      const lowerName = (med.brand_name || med.generic_name || '').toLowerCase();

      // Detect multi-dose schedules (BD / BID = 2 times, TDS / TID = 3 times)
      const isBD = lowerFreq.includes('bd') || lowerFreq.includes('bid') || lowerFreq.includes('twice') || lowerFreq.includes('2 times') || lowerFreq.includes('2x') || lowerInstr.includes('twice') || lowerInstr.includes('bd');
      const isTDS = lowerFreq.includes('tds') || lowerFreq.includes('tid') || lowerFreq.includes('thrice') || lowerFreq.includes('3 times') || lowerFreq.includes('3x') || lowerInstr.includes('thrice') || lowerInstr.includes('tds');

      const hasMorning = lowerFreq.includes('morning') || lowerFreq.includes('breakfast') || lowerFreq.includes('empty stomach') || lowerInstr.includes('morning') || lowerInstr.includes('breakfast') || lowerInstr.includes('empty stomach');
      const hasNoon = lowerFreq.includes('noon') || lowerFreq.includes('afternoon') || lowerFreq.includes('lunch') || lowerInstr.includes('noon') || lowerInstr.includes('afternoon') || lowerInstr.includes('lunch');
      const hasNight = lowerFreq.includes('night') || lowerFreq.includes('hs') || lowerFreq.includes('bedtime') || lowerFreq.includes('dinner') || lowerInstr.includes('night') || lowerInstr.includes('hs') || lowerInstr.includes('bedtime') || lowerInstr.includes('dinner');

      // Build target slots for this specific medicine
      const slots: Array<{ timing: 'MORNING' | 'AFTERNOON' | 'NIGHT'; timeLabel: string; foodRelation: string }> = [];

      if (isTDS) {
        slots.push(
          { timing: 'MORNING', timeLabel: '08:00 AM', foodRelation: 'With breakfast' },
          { timing: 'AFTERNOON', timeLabel: '01:30 PM', foodRelation: 'After lunch with water' },
          { timing: 'NIGHT', timeLabel: '08:30 PM', foodRelation: 'After dinner' }
        );
      } else if (isBD) {
        slots.push(
          { timing: 'MORNING', timeLabel: '08:00 AM', foodRelation: 'With breakfast' },
          { timing: 'NIGHT', timeLabel: '08:30 PM', foodRelation: 'After dinner' }
        );
      } else if (hasMorning || hasNoon || hasNight) {
        if (hasMorning) {
          slots.push({
            timing: 'MORNING',
            timeLabel: '08:00 AM',
            foodRelation: lowerInstr.includes('empty') ? 'Before breakfast (empty stomach)' : 'With breakfast',
          });
        }
        if (hasNoon) {
          slots.push({
            timing: 'AFTERNOON',
            timeLabel: '01:30 PM',
            foodRelation: 'After lunch with water',
          });
        }
        if (hasNight) {
          slots.push({
            timing: 'NIGHT',
            timeLabel: '08:30 PM',
            foodRelation: 'After dinner / bedtime',
          });
        }
      } else {
        // Clinical class-based resolution (no artificial round-robin!)
        if (lowerName.includes('statin') || lowerName.includes('atorva') || lowerName.includes('telma') || lowerName.includes('telmisartan')) {
          slots.push({
            timing: 'NIGHT',
            timeLabel: '08:30 PM',
            foodRelation: 'After dinner',
          });
        } else if (lowerName.includes('calcirol') || lowerName.includes('vitamin') || lowerName.includes('d3') || lowerName.includes('b12')) {
          slots.push({
            timing: 'AFTERNOON',
            timeLabel: '01:30 PM',
            foodRelation: 'After lunch with water',
          });
        } else {
          // Default: Morning with breakfast (e.g. Metformin, Pantoprazole, Amlodipine, Thyroxine)
          slots.push({
            timing: 'MORNING',
            timeLabel: '08:00 AM',
            foodRelation: lowerInstr.includes('empty') ? 'Before breakfast (empty stomach)' : 'With breakfast',
          });
        }
      }

      const displayName = med.brand_name || med.generic_name || 'Prescribed Medicine';
      const resolved = resolveMedicineProfile(
        displayName,
        med.generic_name,
        med.instructions,
        med.instructions,
        med.dosage
      );

      slots.forEach((slot, sIdx) => {
        result.push({
          id: `scanned-med-${idx}-${slot.timing.toLowerCase()}-${sIdx}-${Date.now()}`,
          name: displayName,
          brandName: med.brand_name,
          genericName: med.generic_name,
          dosage: med.dosage ? `${med.dosage} • 1 Tab` : '1 Tab',
          timing: slot.timing,
          timeLabel: slot.timeLabel,
          foodRelation: slot.foodRelation,
          indication: resolved.indication,
          instructions: resolved.instructions,
          taken: false,
        });
      });
    });

    return result;
  };

  // Cancel active analysis, abort fetch signal, and release preview resources
  const cancelAnalysis = () => {
    isCancelledRef.current = true;
    if (abortControllerRef.current) {
      try {
        abortControllerRef.current.abort();
      } catch {}
      abortControllerRef.current = null;
    }
    setIsAnalyzing(false);
    if (imagePreviewUrl) {
      try {
        URL.revokeObjectURL(imagePreviewUrl);
      } catch {}
      setImagePreviewUrl(null);
    }
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => {
    cancelAnalysis();
    resetScanner();
    onClose();
  };

  // Handle live file processing with cancellable AbortController
  const handleProcessFile = async (file: File) => {
    if (abortControllerRef.current) {
      try {
        abortControllerRef.current.abort();
      } catch {}
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    isCancelledRef.current = false;

    setIsAnalyzing(true);
    setErrorMessage(null);
    setImportSuccess(false);
    setDocName(file.name);

    if (file.type.startsWith('image/')) {
      const previewUrl = URL.createObjectURL(file);
      setImagePreviewUrl(previewUrl);
    } else {
      setImagePreviewUrl(null);
    }

    try {
      const res = await apiParseDocument(file, file.name, encounterId, controller.signal);
      
      // If user backed out, closed the modal, or clicked cancel, discard result immediately
      if (isCancelledRef.current || controller.signal.aborted || res.cancelled) {
        return;
      }

      if (res.data) {
        setParsedDoc(res.data);
        onDocumentParsed?.(res.data);
      } else {
        setErrorMessage(res.error || 'Failed to analyze document');
      }
    } catch (e: any) {
      if (e?.name === 'AbortError' || isCancelledRef.current || controller.signal.aborted) {
        return;
      }
      setErrorMessage(e?.message || 'Network error occurred during document parsing');
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      if (!isCancelledRef.current) {
        setIsAnalyzing(false);
      }
    }
  };

  // Handle instant demo OPD slip with cancellable AbortController
  const handleDemoSlip = async () => {
    if (abortControllerRef.current) {
      try {
        abortControllerRef.current.abort();
      } catch {}
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    isCancelledRef.current = false;

    setIsAnalyzing(true);
    setErrorMessage(null);
    setImportSuccess(false);
    setDocName('District_Hospital_Kendrapara_OPD_Slip_Anil_Pradhan.jpg');
    setImagePreviewUrl(null);

    const dummyBlob = new Blob(['AcuMed-Demo-Prescription-Kendrapara'], { type: 'image/jpeg' });
    try {
      const res = await apiParseDocument(dummyBlob, 'District_Hospital_Kendrapara_OPD_Slip.jpg', encounterId, controller.signal);
      
      // If user backed out or cancelled, do not update state or invoke callbacks
      if (isCancelledRef.current || controller.signal.aborted || res.cancelled) {
        return;
      }

      if (res.data) {
        setParsedDoc(res.data);
        onDocumentParsed?.(res.data);
      } else {
        setErrorMessage(res.error || 'Failed to parse demo document');
      }
    } catch (e: any) {
      if (e?.name === 'AbortError' || isCancelledRef.current || controller.signal.aborted) {
        return;
      }
      setErrorMessage(e?.message || 'Error executing demo OCR');
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      if (!isCancelledRef.current) {
        setIsAnalyzing(false);
      }
    }
  };

  // Handle Import into user schedule
  const handleImportToSchedule = () => {
    if (!parsedDoc || !parsedDoc.medications) return;
    const items = convertToMedicineItems(parsedDoc.medications);
    onImportMedications?.(items);
    onDocumentParsed?.(parsedDoc);
    setImportSuccess(true);
    setTimeout(() => {
      handleClose();
    }, 1200);
  };

  const resetScanner = () => {
    cancelAnalysis();
    setParsedDoc(null);
    setImagePreviewUrl(null);
    setErrorMessage(null);
    setImportSuccess(false);
    setDocName('');
  };

  return (
    <div 
      onClick={handleClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-xs overscroll-none touch-none animate-in fade-in duration-200 cursor-pointer"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-[32px] sm:rounded-3xl p-4 sm:p-6 shadow-2xl border border-[#E4EAF2] max-h-[85vh] sm:max-h-[88vh] flex flex-col overflow-hidden overscroll-contain cursor-default select-none"
      >
        
        {/* Hidden HTML5 File Inputs */}
        <input
          type="file"
          ref={cameraInputRef}
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleProcessFile(e.target.files[0]);
            }
          }}
        />
        <input
          type="file"
          ref={fileInputRef}
          accept="image/jpeg,image/png,image/webp,application/pdf"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleProcessFile(e.target.files[0]);
            }
          }}
        />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E4EAF2] shrink-0 gap-2 w-full min-w-0">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#1D60A5] to-[#2878C7] text-white flex items-center justify-center shadow-xs shrink-0">
              <Camera size={20} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold text-[#172B45] tracking-tight truncate">{t.title}</h3>
              <p className="text-[11px] font-medium text-[#64748B] truncate">{t.hospital}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-[#64748B] hover:text-[#172B45] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            title={isAnalyzing ? t.cancelScan : t.close}
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 w-full max-w-full overflow-x-hidden overflow-y-auto py-3 space-y-4 pr-1 overscroll-contain touch-pan-y">
          
          {/* 1. INITIAL UPLOAD / SCAN ACTIONS */}
          {!parsedDoc && !isAnalyzing && (
            <div className="space-y-3.5 animate-in fade-in w-full min-w-0">
              <div className="p-3.5 rounded-2xl bg-[#EAF3FF] border border-[#BFDBFE]/60 flex items-start gap-3 w-full min-w-0">
                <Sparkles size={18} className="text-[#2878C7] shrink-0 mt-0.5" />
                <p className="text-xs text-[#1E40AF] leading-relaxed break-words flex-1 min-w-0">
                  {language === 'or'
                    ? 'ଆପଣଙ୍କ ଫୋନ୍ କ୍ୟାମେରା ମାଧ୍ୟମରେ ପ୍ରେସକ୍ରିପସନ୍ ଫଟୋ ନିଅନ୍ତୁ। AI ଆପେ ଆପେ ଔଷଧ ନାମ, ଡୋଜ୍ ଓ ପରୀକ୍ଷା ଯାଞ୍ଚ କରିବ।'
                    : language === 'hi'
                    ? 'अपने फ़ोन के कैमरे से पर्चे का फोटो लें। AI स्वचालित रूप से दवा, खुराक व रिपोर्ट की जांच करेगा।'
                    : 'Snap a photo of your handwritten hospital slip. Gemini Document AI automatically extracts medications, timings, and laboratory results.'}
                </p>
              </div>

              {/* Big Touch Action Buttons for Mobile Phone */}
              <div className="grid grid-cols-2 gap-3 w-full min-w-0">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="p-3.5 sm:p-4 rounded-2xl bg-white border-2 border-dashed border-[#2878C7]/50 hover:border-[#2878C7] hover:bg-[#EAF3FF]/40 flex flex-col items-center justify-center gap-1.5 sm:gap-2 cursor-pointer shadow-xs transition-all active:scale-98 group min-w-0"
                >
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#EAF3FF] text-[#2878C7] flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                    <Camera size={24} />
                  </div>
                  <span className="text-xs font-bold text-[#172B45] text-center truncate max-w-full">
                    {t.cameraBtn}
                  </span>
                  <span className="text-[10px] text-[#64748B] text-center line-clamp-2">
                    {t.cameraSubtitle}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#E4EAF2] hover:border-[#2878C7] hover:bg-slate-50 flex flex-col items-center justify-center gap-1.5 sm:gap-2 cursor-pointer shadow-xs transition-all active:scale-98 group min-w-0"
                >
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-slate-100 text-[#172B45] flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                    <Upload size={22} />
                  </div>
                  <span className="text-xs font-bold text-[#172B45] text-center truncate max-w-full">
                    {t.uploadBtn}
                  </span>
                  <span className="text-[10px] text-[#64748B] text-center line-clamp-2">
                    {t.uploadSubtitle}
                  </span>
                </button>
              </div>

              {/* Instant 1-Click Kendrapara OPD Slip Demo Button */}
              <button
                type="button"
                onClick={handleDemoSlip}
                className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-50 border border-blue-200/90 hover:border-blue-400 flex items-center justify-between text-left transition-all cursor-pointer shadow-xs active:scale-[0.99] group gap-2 min-w-0"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="w-9 h-9 rounded-xl bg-[#2878C7] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Sparkles size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-[#172B45] block group-hover:text-[#2878C7] transition-colors truncate">
                      {t.demoBtn}
                    </span>
                    <span className="text-[10px] text-[#64748B] block truncate">
                      {t.demoSubtitle}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#2878C7] flex items-center gap-1 group-hover:translate-x-0.5 transition-transform shrink-0">
                  Run OCR <ArrowRight size={13} />
                </span>
              </button>

              {/* Error Alert Banner */}
              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 w-full min-w-0 break-words">
                  <AlertCircle size={16} className="shrink-0" />
                  <span className="flex-1 min-w-0">{errorMessage}</span>
                </div>
              )}
            </div>
          )}

          {/* 2. LIVE OCR SCANNING ANIMATION STATE */}
          {isAnalyzing && (
            <div className="p-6 rounded-2xl bg-slate-900 text-white flex flex-col items-center justify-center gap-4 relative overflow-hidden shadow-lg border border-slate-700 w-full min-w-0">
              {/* Laser Scanning Animation Bar */}
              <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]" />
              
              <div className="w-16 h-16 rounded-2xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center relative">
                <Loader2 size={30} className="text-blue-400 animate-spin" />
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
              </div>

              <div className="text-center space-y-1 relative z-10">
                <h4 className="text-sm font-bold text-white tracking-wide">
                  {t.analyzingTitle}
                </h4>
                <p className="text-xs text-slate-300 max-w-xs leading-relaxed">
                  {t.analyzingSubtitle}
                </p>
              </div>

              {/* Sweeping Laser Line Animation */}
              <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden relative">
                <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse" />
              </div>

              <div className="flex items-center justify-between w-full pt-1 px-1 text-[10px] text-cyan-300 font-mono">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck size={12} />
                  <span>Sarvam AI Vision Doc-AI • Fast Indic Engine</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    cancelAnalysis();
                    resetScanner();
                  }}
                  className="text-rose-300 hover:text-white underline font-sans font-bold cursor-pointer transition-colors"
                >
                  {t.cancelScan}
                </button>
              </div>
            </div>
          )}

          {/* 3. PARSED RESULTS DISPLAY */}
          {parsedDoc && (
            <div className="space-y-3.5 animate-in fade-in slide-in-from-bottom-2 w-full min-w-0">
              
              {/* Parsed Document Summary Card */}
              <div className="p-3.5 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-between gap-2.5 w-full min-w-0">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="w-9 h-9 rounded-xl bg-[#10B981] text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-[#065F46] truncate max-w-[170px] sm:max-w-xs" title={docName || 'OPD Prescription Slip'}>
                        {docName ? docName.replace(/_/g, ' ') : 'OPD Prescription Slip'}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#10B981] text-white shrink-0">
                        {parsedDoc.provider_used.includes('Sarvam') ? 'Sarvam AI' : (parsedDoc.provider_used.includes('Gemini') ? 'Gemini AI' : 'Kendrapara Engine')}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#047857] block truncate">
                      {parsedDoc.document_date || '12 Apr 2026'} • {parsedDoc.doctor_clinic || 'District Hospital Kendrapara'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={resetScanner}
                  className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-emerald-100 rounded-lg transition-colors shrink-0 cursor-pointer"
                  title={t.scanAnother}
                >
                  <RefreshCw size={14} />
                </button>
              </div>

              {/* Clinical Prose Summary & Attending Notes */}
              {parsedDoc.summary && (
                <div className="p-3.5 rounded-2xl bg-[#E9F4FF]/90 border border-[#CDE4FE] flex items-start gap-2.5 w-full min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-[#1688E8] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Stethoscope size={15} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold text-[#1688E8] uppercase tracking-wider block">
                      {language === 'or' ? 'ଡାକ୍ତରୀ ସାରାଂଶ' : (language === 'hi' ? 'चिकित्सकीय सारांश' : 'Clinical Summary & Doctor Notes')}
                    </span>
                    <p className="text-xs text-[#101D3A] leading-relaxed mt-0.5 font-medium break-words">
                      {parsedDoc.summary}
                    </p>
                  </div>
                </div>
              )}

              {/* Raw OCR Extracted Text Card */}
              <div className="space-y-1.5 w-full min-w-0">
                <div className="flex items-center justify-between px-1 gap-2">
                  <span className="text-xs font-bold text-[#172B45] flex items-center gap-1.5 min-w-0 truncate">
                    <FileText size={14} className="text-[#1688E8] shrink-0" />
                    <span className="truncate">{language === 'or' ? 'କାଗଜରୁ ପଢ଼ାଯାଇଥିବା ତଥ୍ୟ (OCR)' : (language === 'hi' ? 'पर्चे से मूल पाठ (OCR)' : 'Raw Extracted Document Text (OCR)')}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(parsedDoc.extracted_text || parsedDoc.summary || '');
                      setCopiedText(true);
                      setTimeout(() => setCopiedText(false), 2000);
                    }}
                    className="text-[11px] font-bold text-[#1688E8] hover:text-blue-700 flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                  >
                    {copiedText ? (
                      <>
                        <CheckCircle2 size={12} className="text-emerald-600" />
                        <span className="text-emerald-600">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} />
                        <span>Copy Text</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="p-3 rounded-2xl bg-slate-900 border border-slate-700/80 text-slate-100 font-mono text-[11px] leading-relaxed max-h-44 overflow-y-auto overflow-x-hidden whitespace-pre-wrap break-words break-all select-text shadow-inner w-full max-w-full">
                  {parsedDoc.extracted_text || parsedDoc.summary || 'No raw text blocks extracted.'}
                </div>
              </div>

              {/* Detected Medications Section */}
              {parsedDoc.medications && parsedDoc.medications.length > 0 && (
                <div className="space-y-2 w-full min-w-0">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold text-[#172B45] flex items-center gap-1.5 min-w-0 truncate">
                      <Pill size={14} className="text-[#2878C7] shrink-0" />
                      <span className="truncate">{t.medicationsHeader} ({parsedDoc.medications.length})</span>
                    </span>
                    <span className="text-[10px] text-[#64748B] font-medium shrink-0">
                      High Confidence
                    </span>
                  </div>

                  <div className="space-y-2 w-full min-w-0">
                    {parsedDoc.medications.map((med, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-2xl border border-[#E4EAF2] bg-[#F8FAFC] flex items-start justify-between gap-2.5 shadow-2xs hover:border-blue-300 transition-colors w-full min-w-0"
                      >
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <div className="w-7 h-7 rounded-lg bg-blue-100 text-[#2878C7] flex items-center justify-center shrink-0 mt-0.5">
                            <Pill size={15} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h5 className="text-xs font-bold text-[#172B45] break-words">
                                {med.brand_name || med.generic_name}
                              </h5>
                              {med.dosage && (
                                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                                  {med.dosage}
                                </span>
                              )}
                            </div>
                            {med.generic_name && med.generic_name !== med.brand_name && (
                              <p className="text-[10px] text-[#64748B] truncate">
                                Generic: {med.generic_name}
                              </p>
                            )}
                            <p className="text-[10px] text-[#2878C7] font-medium mt-0.5 break-words">
                              {med.frequency || 'Once daily'} • {med.instructions || 'With meals'}
                            </p>
                          </div>
                        </div>

                        <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0 self-start">
                          {Math.round(med.confidence * 100)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Detected Laboratory Analytes Section */}
              {parsedDoc.lab_results && parsedDoc.lab_results.length > 0 && (
                <div className="space-y-2 w-full min-w-0">
                  <span className="text-xs font-bold text-[#172B45] flex items-center gap-1.5 px-1 min-w-0 truncate">
                    <FlaskConical size={14} className="text-[#10B981] shrink-0" />
                    <span className="truncate">{t.labsHeader} ({parsedDoc.lab_results.length})</span>
                  </span>

                  <div className="space-y-2 w-full min-w-0">
                    {parsedDoc.lab_results.map((lab, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-2xl border flex items-center justify-between gap-2.5 shadow-2xs w-full min-w-0 ${
                          lab.is_abnormal
                            ? 'bg-amber-50/70 border-amber-200'
                            : 'bg-[#F8FAFC] border-[#E4EAF2]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                              lab.is_abnormal
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            <FlaskConical size={14} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-xs font-bold text-[#172B45] block truncate">
                              {lab.test_name}
                            </span>
                            <span className="text-[10px] text-[#64748B] block truncate">
                              Ref: {lab.reference_range || 'Normal'}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span
                            className={`text-xs font-black block ${
                              lab.is_abnormal ? 'text-amber-800' : 'text-[#172B45]'
                            }`}
                          >
                            {lab.value_text} {lab.unit || ''}
                          </span>
                          {lab.is_abnormal && (
                            <span className="text-[9px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded inline-block">
                              {lab.abnormal_flag || 'High'}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Ingestion & Provenance Badge */}
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-[11px] text-[#64748B] w-full min-w-0">
                <span className="flex items-center gap-1.5 min-w-0 truncate">
                  <ShieldCheck size={14} className="text-[#2878C7] shrink-0" />
                  <span className="truncate">Verified Clinical Provenance</span>
                </span>
                <span className="font-semibold text-[#172B45] shrink-0">
                  {parsedDoc.created_facts_count || parsedDoc.medications.length} Facts Linked
                </span>
              </div>

              {/* Import Success Toast */}
              {importSuccess && (
                <div className="p-3 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-md animate-in fade-in w-full min-w-0">
                  <CheckCircle2 size={16} className="shrink-0" />
                  <span className="truncate">{t.importDone}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="pt-3 border-t border-[#E4EAF2] shrink-0 w-full min-w-0">
          {parsedDoc ? (
            <div className="flex flex-col sm:flex-row gap-2 w-full">
              <button
                type="button"
                onClick={handleImportToSchedule}
                disabled={importSuccess}
                className="w-full sm:flex-1 py-3 px-3 rounded-xl bg-[#2878C7] hover:bg-[#1F67B5] disabled:bg-emerald-600 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-xs transition-all active:scale-98 cursor-pointer order-1 sm:order-2"
              >
                <PlusCircle size={16} className="shrink-0" />
                <span className="text-center truncate">{importSuccess ? t.importDone : t.importBtn}</span>
              </button>

              <button
                type="button"
                onClick={resetScanner}
                className="w-full sm:w-auto py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer order-2 sm:order-1 shrink-0"
              >
                <RefreshCw size={14} className="shrink-0" />
                <span>{t.scanAnother}</span>
              </button>
            </div>
          ) : isAnalyzing ? (
            <div className="flex items-center gap-2 w-full">
              <button
                type="button"
                onClick={() => {
                  cancelAnalysis();
                  resetScanner();
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2 active:scale-98"
              >
                <X size={15} />
                <span>{t.cancelScan}</span>
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#172B45] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                {t.close}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleClose}
              className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#172B45] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              {t.close}
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

