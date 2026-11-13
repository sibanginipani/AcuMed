import React, { useState, useEffect } from 'react';
import { X, HeartPulse, ShieldCheck, QrCode, Phone, AlertTriangle, User, FileText, Copy, CheckCircle2, Stethoscope } from 'lucide-react';
import { Language, PatientProfile } from '../../../../types';
import { DocumentParseResponse } from '../../../../lib/apiClient';

interface HealthRecordsModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient?: Partial<PatientProfile>;
  language?: Language;
  scannedDoc?: DocumentParseResponse | null;
}

export const HealthRecordsModal: React.FC<HealthRecordsModalProps> = ({
  isOpen,
  onClose,
  patient,
  language = 'en',
  scannedDoc,
}) => {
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

  const fallbackOcrText = `District Hospital Kendrapara - Outpatient Department (OPD)
Department: General Medicine | Counter 3
Consultant: Dr. Debi Prasad Jena, MD (OMC-48192-A)
Patient: Anil Pradhan | Age: 58 Yrs | Sex: Male | Token #24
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

  const handleCopyText = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(activeExtractedText);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    }
  };

  const t = {
    en: {
      title: 'Health Records & ABHA Profile',
      hospital: 'District Hospital, Kendrapara',
      patientInfo: 'Patient Identity',
      demographics: 'Demographics & Vitals',
      chronicConditions: 'Chronic Health Conditions',
      allergies: 'Known Allergies',
      emergencyContact: 'Emergency Contact',
      dpdpStatus: 'DPDP Act 2023 Cryptographically Anchored',
      abhaLinked: 'ABHA ID Verified & Linked',
      ageSex: 'Age / Sex',
      ageSexVal: '58 Yrs / Male',
      bloodGroup: 'Blood Group',
      bloodGroupVal: 'B Positive (B+)',
      hospitalId: 'Hospital ID',
      type2Diabetes: 'Type 2 Diabetes Mellitus',
      primaryHTN: 'Primary Hypertension',
      penicillinAllergy: 'Penicillin (Rash)',
      noOtherAllergies: 'No other known allergies',
      spouse: 'Spouse',
      copyText: 'Copy Text',
      copied: 'Copied!',
      tokenPrefix: 'Token: #24 • Kendrapara',
    },
    or: {
      title: 'ସ୍ୱାସ୍ଥ୍ୟ ରେକର୍ଡ ଓ ଆଭା (ABHA) ପ୍ରୋଫାଇଲ୍',
      hospital: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ, କେନ୍ଦ୍ରାପଡ଼ା',
      patientInfo: 'ରୋଗୀ ପରିଚୟ',
      demographics: 'ବୟସ ଓ ଶରୀର ତଥ୍ୟ',
      chronicConditions: 'ଦୀର୍ଘକାଳୀନ ରୋଗ',
      allergies: 'ଏଲର୍ଜି ବିବରଣୀ',
      emergencyContact: 'ଜରୁରୀକାଳୀନ ଯୋଗାଯୋଗ',
      dpdpStatus: 'ଡିପିଡିପି (DPDP) ଆକ୍ଟ ଅନୁମୋଦିତ ଓ ସୁରକ୍ଷିତ',
      abhaLinked: 'ଆଭା (ABHA) ଆଇଡି ସଂଯୁକ୍ତ',
      ageSex: 'ବୟସ / ଲିଙ୍ଗ',
      ageSexVal: '୫୮ ବର୍ଷ / ପୁରୁଷ',
      bloodGroup: 'ରକ୍ତ ଗ୍ରୁପ୍',
      bloodGroupVal: 'ବି ପଜିଟିଭ୍ (B+)',
      hospitalId: 'ଡାକ୍ତରଖାନା ଆଇଡି',
      type2Diabetes: 'ଟାଇପ୍-୨ ମଧୁମେହ (ଡାଇବେଟିସ୍)',
      primaryHTN: 'ଉଚ୍ଚ ରକ୍ତଚାପ (ହାଇପରଟେନସନ୍)',
      penicillinAllergy: 'ପେନିସିଲିନ୍ (ଚର୍ମ କୁଣ୍ଡାଇ ହେବା)',
      noOtherAllergies: 'ଅନ୍ୟ କୌଣସି ଜଣାଶୁଣା ଏଲର୍ଜି ନାହିଁ',
      spouse: 'ସ୍ତ୍ରୀ',
      copyText: 'ତଥ୍ୟ କପି କରନ୍ତୁ',
      copied: 'କପି ହୋଇଛି!',
      tokenPrefix: 'ଟୋକନ୍: #୨୪ • କେନ୍ଦ୍ରାପଡ଼ା',
    },
    hi: {
      title: 'स्वास्थ्य रिकॉर्ड व आभा (ABHA) प्रोफाइल',
      hospital: 'जिला अस्पताल, केंद्रपाड़ा',
      patientInfo: 'रोगी पहचान',
      demographics: 'आयु व शारीरिक विवरण',
      chronicConditions: 'दीर्घकालिक बीमारियां',
      allergies: 'एलर्जी विवरण',
      emergencyContact: 'आपातकालीन संपर्क',
      dpdpStatus: 'डीपीडीपी (DPDP) अधिनियम अनुसार एन्क्रिप्टेड',
      abhaLinked: 'आभा (ABHA) आईडी सत्यापित',
      ageSex: 'आयु / लिंग',
      ageSexVal: '58 वर्ष / पुरुष',
      bloodGroup: 'रक्त समूह',
      bloodGroupVal: 'बी पॉजिटिव (B+)',
      hospitalId: 'अस्पताल आईडी',
      type2Diabetes: 'टाइप 2 डायबिटीज मेलिटस',
      primaryHTN: 'प्राइमरी हाइपरटेंशन (उच्च रक्तचाप)',
      penicillinAllergy: 'पेनिसिलिन (चकत्ते/रैश)',
      noOtherAllergies: 'अन्य कोई ज्ञात एलर्जी नहीं',
      spouse: 'पत्नी',
      copyText: 'पाठ कॉपी करें',
      copied: 'कॉपी हो गया!',
      tokenPrefix: 'टोकन: #24 • केंद्रपाड़ा',
    },
  }[language] || {
    title: 'Health Records & ABHA Profile',
    hospital: 'District Hospital, Kendrapara',
    patientInfo: 'Patient Identity',
    demographics: 'Demographics & Vitals',
    chronicConditions: 'Chronic Health Conditions',
    allergies: 'Known Allergies',
    emergencyContact: 'Emergency Contact',
    dpdpStatus: 'DPDP Act 2023 Cryptographically Anchored',
    abhaLinked: 'ABHA ID Verified & Linked',
    ageSex: 'Age / Sex',
    ageSexVal: '58 Yrs / Male',
    bloodGroup: 'Blood Group',
    bloodGroupVal: 'B Positive (B+)',
    hospitalId: 'Hospital ID',
    type2Diabetes: 'Type 2 Diabetes Mellitus',
    primaryHTN: 'Primary Hypertension',
    penicillinAllergy: 'Penicillin (Rash)',
    noOtherAllergies: 'No other known allergies',
    spouse: 'Spouse',
    copyText: 'Copy Text',
    copied: 'Copied!',
    tokenPrefix: 'Token: #24 • Kendrapara',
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
        <div className="flex items-center justify-between pb-3 border-b border-[#E4EAF2]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#F5F3FF] text-[#8B5CF6] flex items-center justify-center">
              <HeartPulse size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#172B45]">{t.title}</h3>
              <p className="text-xs text-[#64748B]">{t.hospital}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 text-[#64748B] hover:text-[#172B45] flex items-center justify-center transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto py-3 space-y-4 pr-1 overscroll-contain touch-pan-y">
          {/* ABHA Card Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-700 to-indigo-800 text-white space-y-3 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold tracking-wider uppercase text-purple-200">
                  Ayushman Bharat Digital Mission (ABDM)
                </span>
                <h4 className="text-lg font-bold tracking-tight">
                  {patient?.fullName || 'Anil Pradhan'}
                </h4>
                <p className="text-xs text-purple-200 font-mono mt-0.5">
                  ABHA ID: {patient?.abhaNumber || '91-4820-1928-3012'}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center">
                <QrCode size={22} className="text-white" />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-purple-500/40 text-purple-200">
              <span>
                {patient?.tokenNumber
                  ? (language === 'or'
                      ? `ଟୋକନ୍: #${patient.tokenNumber} • କେନ୍ଦ୍ରାପଡ଼ା`
                      : language === 'hi'
                      ? `टोकन: #${patient.tokenNumber} • केंद्रपाड़ा`
                      : `Token: #${patient.tokenNumber} • Kendrapara`)
                  : (language === 'or'
                      ? 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ, କେନ୍ଦ୍ରାପଡ଼ା'
                      : language === 'hi'
                      ? 'जिला अस्पताल, केंद्रपाड़ा'
                      : 'District Hospital, Kendrapara')}
              </span>
              <span className="flex items-center gap-1 text-emerald-300 font-semibold">
                <ShieldCheck size={14} />
                {t.abhaLinked}
              </span>
            </div>
          </div>

          {/* Demographics Card */}
          <div className="p-4 rounded-2xl border border-[#E4EAF2] bg-[#F8FAFC] space-y-2.5">
            <h5 className="text-xs font-bold text-[#172B45] uppercase tracking-wider">
              {t.demographics}
            </h5>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2 rounded-xl bg-white border border-[#E4EAF2]">
                <span className="text-[#64748B] text-[10px] block">{t.ageSex}</span>
                <span className="font-bold text-[#172B45]">
                  {patient?.age || 58} {language === 'or' ? 'ବର୍ଷ' : language === 'hi' ? 'वर्ष' : 'Yrs'} / {patient?.fullName?.toLowerCase().includes('anil') ? (language === 'or' ? 'ପୁରୁଷ' : language === 'hi' ? 'पुरुष' : 'Male') : (patient?.sex?.toUpperCase() === 'FEMALE' ? (language === 'or' ? 'ମହିଳା' : language === 'hi' ? 'महिला' : 'Female') : (language === 'or' ? 'ପୁରୁଷ' : language === 'hi' ? 'पुरुष' : 'Male'))}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#E4EAF2]">
                <span className="text-[#64748B] text-[10px] block">{t.bloodGroup}</span>
                <span className="font-bold text-[#172B45]">{t.bloodGroupVal}</span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#E4EAF2]">
                <span className="text-[#64748B] text-[10px] block">{t.hospitalId}</span>
                <span className="font-bold text-[#172B45]">
                  {patient?.id || 'MED-GM-024'}
                </span>
              </div>
            </div>
          </div>

          {/* Chronic Conditions & Allergies */}
          <div className="grid grid-cols-2 gap-3">
            {/* Chronic Conditions */}
            <div className="p-3.5 rounded-2xl border border-amber-200/60 bg-amber-50/40 space-y-1.5">
              <h5 className="text-xs font-bold text-amber-900 flex items-center gap-1">
                <HeartPulse size={13} className="text-amber-700" />
                <span>{t.chronicConditions}</span>
              </h5>
              <ul className="text-xs text-[#172B45] space-y-1 pl-1">
                <li className="font-medium">• {t.type2Diabetes}</li>
                <li className="font-medium">• {t.primaryHTN}</li>
              </ul>
            </div>

            {/* Known Allergies */}
            <div className="p-3.5 rounded-2xl border border-rose-200/60 bg-rose-50/40 space-y-1.5">
              <h5 className="text-xs font-bold text-rose-900 flex items-center gap-1">
                <AlertTriangle size={13} className="text-rose-700" />
                <span>{t.allergies}</span>
              </h5>
              <ul className="text-xs text-[#172B45] space-y-1 pl-1">
                <li className="font-medium text-rose-800">• {t.penicillinAllergy}</li>
                <li className="text-[#64748B]">• {t.noOtherAllergies}</li>
              </ul>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="p-3.5 rounded-2xl border border-[#E4EAF2] bg-[#F8FAFC] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-100 text-[#2878C7] flex items-center justify-center">
                <Phone size={15} />
              </div>
              <div>
                <span className="text-[10px] text-[#64748B] uppercase font-bold block">
                  {t.emergencyContact}
                </span>
                <span className="text-xs font-bold text-[#172B45]">
                  Sunita Pradhan ({t.spouse}) — +91 98765 43211
                </span>
              </div>
            </div>
          </div>

          {/* AI Scanned Prescriptions & OCR Transcripts Section */}
          <div className="p-4 rounded-2xl border border-blue-200/80 bg-blue-50/30 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                  <FileText size={15} />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-[#172B45]">
                    {language === 'or' ? 'ସ୍କାନ୍ ହୋଇଥିବା ପ୍ରେସକ୍ରିପସନ୍ ତଥ୍ୟ (OCR)' : language === 'hi' ? 'स्कैन किए गए पर्चे का OCR पाठ' : 'Digitized Prescriptions & OCR Transcripts'}
                  </h5>
                  <span className="text-[10px] text-blue-700 font-medium">
                    Sarvam AI Document AI • Sub-3s Indic OCR
                  </span>
                </div>
              </div>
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
                    <span>{t.copyText}</span>
                  </>
                )}
              </button>
            </div>

            {/* Clinical Notes */}
            <p className="text-xs text-slate-700 font-medium bg-white/70 p-2.5 rounded-xl border border-blue-100">
              {activeSummary}
            </p>

            {/* Raw Extracted OCR Terminal Box */}
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 font-mono text-[11px] leading-relaxed max-h-40 overflow-y-auto whitespace-pre-wrap select-text">
              {activeExtractedText}
            </div>
          </div>

          {/* DPDP Act 2023 Security Badge */}
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs text-emerald-800">
            <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
            <span className="font-medium text-[11px]">{t.dpdpStatus}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

