import React, { useState, useEffect } from 'react';
import { Language, PatientProfile } from '../../types';
import { 
  ArrowLeft, 
  Stethoscope, 
  Clock, 
  Sun, 
  Moon, 
  Calendar, 
  FileText, 
  FlaskConical, 
  History, 
  FolderLock, 
  CheckCircle2, 
  ChevronRight, 
  ShieldCheck, 
  AlertTriangle, 
  Volume2,
  Check,
  Home,
  RefreshCw,
  QrCode,
  Sparkles,
  Copy
} from 'lucide-react';
import { 
  apiGetPatientWallet, 
  apiToggleMedicationTaken, 
  PatientWalletData 
} from '../../lib/apiClient';
import { synthesizeAndPlaySarvamVoice, stopSarvamVoice } from '../../lib/sarvamVoice';
import { InsuranceModal } from './dashboard/modals/InsuranceModal';

interface PatientWalletProps {
  language: Language;
  patient?: Partial<PatientProfile>;
  onBack: () => void;
}

/**
 * Screen: Modern AcuMed Medical Wallet (Kendrapara District Hospital Design)
 * Milestone 11 / Slice 6: Full backend persistence, live queue tracker,
 * interactive medication adherence, lab results, and audio prescription playback.
 */
export const PatientWallet: React.FC<PatientWalletProps> = ({
  language,
  patient,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<'PRESCRIPTIONS' | 'LABS' | 'VISITS' | 'RECORDS' | 'INSURANCE'>('PRESCRIPTIONS');
  const [walletData, setWalletData] = useState<PatientWalletData | null>(null);
  const [loading, setLoading] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [copiedOcrText, setCopiedOcrText] = useState(false);
  const [isInsuranceModalOpen, setIsInsuranceModalOpen] = useState(false);

  const tokenNumber = patient?.tokenNumber;
  const hasActiveToken = Boolean(tokenNumber);

  const loadWallet = async () => {
    setLoading(true);
    try {
      const res = await apiGetPatientWallet(tokenNumber ? String(tokenNumber) : '1');
      if (res.data) {
        setWalletData(res.data);
      }
    } catch (err) {
      console.warn('Wallet fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWallet();
  }, [tokenNumber]);

  const patientName = walletData?.patient.name || patient?.fullName || 'Anil Pradhan';
  const tokenFormatted = hasActiveToken
    ? (walletData?.active_visit.token_display || `GM-${tokenNumber!.toString().padStart(3, '0')}`)
    : 'GM-OPD';
  const queuePos = walletData?.active_visit.queue_position || 3;
  const estWait = walletData?.active_visit.estimated_wait_minutes || 12;
  const consultationRoom = walletData?.active_visit.consultation_room || 'OPD Room 3';
  const doctorName = walletData?.active_visit.doctor_name || 'Dr. Debi Prasad Jena, MD';

  const t = {
    en: {
      eyebrow: 'MY MEDICAL WALLET • DISTRICT HOSPITAL KENDRAPARA',
      title: 'Digital Health Wallet',
      subtitle: hasActiveToken
        ? `${patientName} • Token #${tokenNumber} • General Medicine OPD`
        : `${patientName} • Digital Health Wallet • Kendrapara District Hospital`,
      activeVisitBadge: hasActiveToken ? `Active Token: ${tokenFormatted}` : 'Digital Health Records',
      tabPrescriptions: 'Prescriptions',
      tabLabs: 'Lab Reports',
      tabVisits: 'Visit History',
      tabRecords: 'Health Records',
      tabInsurance: 'Insurance & Schemes',
      backToHome: 'Return to Dashboard',
      queueStatus: `Position ${queuePos} in Queue • ~${estWait} min wait`,
      roomStatus: `${consultationRoom} • ${doctorName}`,
      takenStatus: 'Taken',
      markTaken: 'Mark as Taken',
      listenAudio: 'Listen to Doctor Instructions',
      ocrHeader: 'Raw Extracted Document OCR Text',
      copyText: 'Copy Text',
      copied: 'Copied!',
      syncBtn: 'Sync',
      verified: 'Verified',
      linkedVerified: 'Linked & Verified',
      knownAllergies: 'Known Allergies & Chronic Profile',
      highSeverity: 'HIGH SEVERITY',
    },
    hi: {
      eyebrow: 'डिजिटल हेल्थ वॉलेट • जिला अस्पताल केंद्रपाड़ा',
      title: 'डिजिटल हेल्थ वॉलेट',
      subtitle: hasActiveToken
        ? `${patientName} • टोकन #${tokenNumber} • सामान्य चिकित्सा ओपीडी`
        : `${patientName} • डिजिटल हेल्थ रिकॉर्ड्स • जिला अस्पताल केंद्रपाड़ा`,
      activeVisitBadge: hasActiveToken ? `सक्रिय टोकन: ${tokenFormatted}` : 'डिजिटल स्वास्थ्य रिकॉर्ड',
      tabPrescriptions: 'दवाइयां',
      tabLabs: 'लैब रिपोर्ट',
      tabVisits: 'विज़िट इतिहास',
      tabRecords: 'स्वास्थ्य रिकॉर्ड',
      tabInsurance: 'बीमा व योजनाएं',
      backToHome: 'डैशबोर्ड पर वापस जाएं',
      queueStatus: `कतार में ${queuePos}वां स्थान • ~${estWait} मिनट प्रतीक्षा`,
      roomStatus: `${consultationRoom} • ${doctorName}`,
      takenStatus: 'ली जा चुकी',
      markTaken: 'दवा लें',
      listenAudio: 'डॉक्टर के निर्देश सुनें',
      ocrHeader: 'पर्चे से मूल पाठ (OCR)',
      copyText: 'पाठ कॉपी करें',
      copied: 'कॉपी हो गया!',
      syncBtn: 'सिंक',
      verified: 'सत्यापित',
      linkedVerified: 'सत्यापित व लिंक्ड',
      knownAllergies: 'ज्ञात एलर्जी व पुराना स्वास्थ्य रिकॉर्ड',
      highSeverity: 'अति गंभीर',
    },
    or: {
      eyebrow: 'ଡିଜିଟାଲ୍ ହେଲ୍ଥ ୱାଲେଟ୍ • ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ କେନ୍ଦ୍ରାପଡ଼ା',
      title: 'ମୋର ମେଡିକାଲ୍ ୱାଲେଟ୍',
      subtitle: hasActiveToken
        ? `${patientName} • ଟୋକନ୍ #${tokenNumber} • ଜେନେରାଲ୍ ମେଡିସିନ୍`
        : `${patientName} • ଡିଜିଟାଲ୍ ସ୍ୱାସ୍ଥ୍ୟ ୱାଲେଟ୍ • ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ କେନ୍ଦ୍ରାପଡ଼ା`,
      activeVisitBadge: hasActiveToken ? `ସକ୍ରିୟ ଟୋକନ୍: ${tokenFormatted}` : 'ଡିଜିଟାଲ୍ ସ୍ୱାସ୍ଥ୍ୟ ରେକର୍ଡ',
      tabPrescriptions: 'ପ୍ରେସକ୍ରିପସନ୍',
      tabLabs: 'ଲାବ୍ ରିପୋର୍ଟ',
      tabVisits: 'ପରାମର୍ଶ ଇତିହାସ',
      tabRecords: 'ସ୍ୱାସ୍ଥ୍ୟ ରେକର୍ଡ',
      tabInsurance: 'ବିମା ଓ ଯୋଜନା',
      backToHome: 'ମୁଖ୍ୟ ଡ୍ୟାସବୋର୍ଡକୁ ଫେରନ୍ତୁ',
      queueStatus: `ଧାଡ଼ିରେ ${queuePos} ନମ୍ବର • ~${estWait} ମିନିଟ୍ ଅପେକ୍ଷା`,
      roomStatus: `${consultationRoom} • ${doctorName}`,
      takenStatus: 'ଖିଆସରିଛି',
      markTaken: 'ଖାଇଲି ବୋଲି ଚିହ୍ନଟ କରନ୍ତୁ',
      listenAudio: 'ଡାକ୍ତରଙ୍କ ଔଷଧ ନିର୍ଦ୍ଦେଶ ଶୁଣନ୍ତୁ',
      ocrHeader: 'ପ୍ରେସକ୍ରିପସନ୍ ରୁ ପଢ଼ାଯାଇଥିବା ତଥ୍ୟ (OCR)',
      copyText: 'ତଥ୍ୟ କପି କରନ୍ତୁ',
      copied: 'କପି ହୋଇଛି!',
      syncBtn: 'ସିଙ୍କ୍',
      verified: 'ପ୍ରମାଣିତ',
      linkedVerified: 'ସଂଯୁକ୍ତ ଓ ପ୍ରମାଣିତ',
      knownAllergies: 'ପୂର୍ବ ରୋଗ ଓ ଏଲର୍ଜି ବିବରଣୀ',
      highSeverity: 'ଗୁରୁତର',
    },
  }[language];

  const handleToggleMedication = async (slot: 'morning' | 'afternoon' | 'night', currentStatus: boolean) => {
    try {
      await apiToggleMedicationTaken(String(tokenNumber), slot, !currentStatus);
      await loadWallet();
    } catch (err) {
      console.error('Medication toggle error:', err);
    }
  };

  const playVoicePrescription = (audioSummary?: { en: string; or: string; hi: string }) => {
    if (isPlayingAudio) {
      stopSarvamVoice();
      setIsPlayingAudio(false);
      return;
    }

    const summaryText = audioSummary
      ? (language === 'or' ? audioSummary.or : language === 'hi' ? audioSummary.hi : audioSummary.en)
      : (language === 'or' 
          ? 'ମେଟଫର୍ମିନ୍ ଦିନକୁ ଦୁଇଥର ଖାଦ୍ୟ ସହିତ ନିଅନ୍ତୁ। ଟେଲମିସାର୍ଟାନ୍ ରାତିରେ ନିଅନ୍ତୁ।' 
          : 'Take Metformin twice daily with meals. Take Telmisartan at night. Report if chest pain recurs.');

    setIsPlayingAudio(true);
    synthesizeAndPlaySarvamVoice(summaryText, {
      language: language === 'hi' ? 'hi' : language === 'or' ? 'or' : 'en',
      speaker: 'meera',
      onStart: () => setIsPlayingAudio(true),
      onEnd: () => setIsPlayingAudio(false),
    }).catch(() => {
      setIsPlayingAudio(false);
    });
  };

  const medicines = walletData?.today_medicines || [
    {
      id: 'med-01',
      slot: 'morning' as const,
      name: 'Metformin Hydrochloride 500mg',
      brand_name: 'Glycomet 500',
      dosage: '500 mg',
      frequency: 'Once daily with breakfast (08:00 AM)',
      indication: 'Blood sugar regulation',
      taken: true,
    },
    {
      id: 'med-02',
      slot: 'afternoon' as const,
      name: 'Vit D3 & B12 60,000 IU',
      brand_name: 'Calcirol 60K',
      dosage: '60,000 IU',
      frequency: 'Once weekly after lunch (01:30 PM)',
      indication: 'Bone strength & nerve energy',
      taken: false,
    },
    {
      id: 'med-03',
      slot: 'night' as const,
      name: 'Telmisartan Tablets 40mg',
      brand_name: 'Telma 40',
      dosage: '40 mg',
      frequency: 'Once daily after dinner (08:30 PM)',
      indication: 'Blood pressure control',
      taken: false,
    },
  ];

  return (
    <div className="flex flex-col space-y-4 font-sans select-none pb-4 animate-in fade-in">
      {/* Top Header with Back to Dashboard Button */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <span className="text-[10px] font-bold text-[#2878C7] uppercase tracking-wider block">
            {t.eyebrow}
          </span>
          <h2 className="text-2xl font-black text-[#172B45] tracking-tight leading-tight">
            {t.title}
          </h2>
          <p className="text-xs text-[#64748B] font-medium mt-0.5">
            {t.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E4EAF2] hover:border-[#2878C7] text-xs font-bold text-[#172B45] hover:text-[#2878C7] transition-all cursor-pointer shadow-2xs"
        >
          <Home size={14} />
          <span>{t.backToHome}</span>
        </button>
      </div>

      {/* Active Hospital Visit Banner with Live Queue Position */}
      <div className="p-4 rounded-3xl bg-[#2878C7] bg-gradient-to-br from-[#2878C7] via-[#246FB8] to-[#1C64B0] text-white shadow-md shadow-blue-500/20 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Stethoscope size={18} />
            </div>
            <div>
              <p className="text-sm font-black text-white">{doctorName}</p>
              <p className="text-[11px] text-blue-100 font-medium">{t.roomStatus}</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-white text-[#2878C7] text-xs font-black shadow-xs">
            {t.activeVisitBadge}
          </span>
        </div>

        <div className="p-2.5 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-blue-100" />
            <span className="font-semibold text-white">{t.queueStatus}</span>
          </div>
          <button
            type="button"
            onClick={loadWallet}
            disabled={loading}
            className="text-[11px] font-bold text-white/95 hover:text-white flex items-center gap-1 cursor-pointer bg-white/10 px-2 py-0.5 rounded-lg transition-colors"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            <span>{t.syncBtn}</span>
          </button>
        </div>
      </div>

      {/* 5 Wallet Category Tabs */}
      <div className="grid grid-cols-5 gap-1 p-1 bg-[#F5F7FB] rounded-2xl border border-[#E4EAF2]">
        <button
          type="button"
          onClick={() => setActiveTab('PRESCRIPTIONS')}
          className={`py-2 px-0.5 rounded-xl text-center text-[10.5px] font-bold transition-all cursor-pointer truncate ${
            activeTab === 'PRESCRIPTIONS'
              ? 'bg-[#2878C7] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#172B45]'
          }`}
        >
          {t.tabPrescriptions}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('LABS')}
          className={`py-2 px-0.5 rounded-xl text-center text-[10.5px] font-bold transition-all cursor-pointer truncate ${
            activeTab === 'LABS'
              ? 'bg-[#2878C7] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#172B45]'
          }`}
        >
          {t.tabLabs}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('VISITS')}
          className={`py-2 px-0.5 rounded-xl text-center text-[10.5px] font-bold transition-all cursor-pointer truncate ${
            activeTab === 'VISITS'
              ? 'bg-[#2878C7] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#172B45]'
          }`}
        >
          {t.tabVisits}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('RECORDS')}
          className={`py-2 px-0.5 rounded-xl text-center text-[10.5px] font-bold transition-all cursor-pointer truncate ${
            activeTab === 'RECORDS'
              ? 'bg-[#2878C7] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#172B45]'
          }`}
        >
          {t.tabRecords}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('INSURANCE')}
          className={`py-2 px-0.5 rounded-xl text-center text-[10.5px] font-bold transition-all cursor-pointer truncate ${
            activeTab === 'INSURANCE'
              ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-xs font-black'
              : 'text-[#64748B] hover:text-[#172B45]'
          }`}
        >
          {t.tabInsurance}
        </button>
      </div>

      {/* TAB 1: PRESCRIPTIONS & MEDICATION SCHEDULE */}
      {activeTab === 'PRESCRIPTIONS' && (
        <div className="space-y-3 animate-in fade-in">
          {/* Audio Prescription Player Card */}
          {walletData?.prescriptions[0] && (
            <div className="p-3.5 bg-blue-50 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-200 shadow-xs flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Volume2 size={16} className={isPlayingAudio ? 'animate-pulse' : ''} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-blue-950">
                    {t.listenAudio}
                  </h4>
                  <p className="text-[10px] text-blue-800 font-mono">
                    Signed Hash: {walletData.prescriptions[0].signed_hash.slice(0, 24)}...
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => playVoicePrescription(walletData?.prescriptions[0]?.audio_summary)}
                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95"
              >
                <Volume2 size={13} />
                <span>{isPlayingAudio ? 'Playing...' : 'Play Voice'}</span>
              </button>
            </div>
          )}

          {/* Raw Extracted OCR Document Transcript Box */}
          {walletData?.prescriptions[0]?.extracted_text && (
            <div className="p-3.5 bg-slate-900 rounded-2xl border border-slate-700 space-y-2 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText size={14} className="text-cyan-400" />
                  <span className="text-xs font-bold text-white">
                    {t.ocrHeader}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (walletData?.prescriptions[0]?.extracted_text) {
                      navigator.clipboard.writeText(walletData.prescriptions[0].extracted_text);
                      setCopiedOcrText(true);
                      setTimeout(() => setCopiedOcrText(false), 2000);
                    }
                  }}
                  className="text-[11px] font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  {copiedOcrText ? (
                    <>
                      <CheckCircle2 size={12} className="text-emerald-400" />
                      <span className="text-emerald-400">{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      <span>{t.copyText}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="text-slate-200 font-mono text-[11px] leading-relaxed max-h-28 overflow-y-auto whitespace-pre-wrap select-text pr-1 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                {walletData.prescriptions[0].extracted_text}
              </div>
            </div>
          )}

          {/* Medicines Adherence Cards */}
          {medicines.map((med) => {
            const isMorning = med.slot === 'morning';
            const isAfternoon = med.slot === 'afternoon';
            const iconBg = isMorning ? 'bg-amber-100 text-amber-700' : isAfternoon ? 'bg-blue-100 text-[#2878C7]' : 'bg-purple-100 text-purple-700';
            const timingColor = isMorning ? 'text-amber-800' : isAfternoon ? 'text-blue-800' : 'text-purple-800';

            return (
              <div key={med.id} className="p-3.5 bg-white rounded-2xl border border-[#E4EAF2] shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
                      {med.slot === 'night' ? <Moon size={18} /> : <Sun size={18} />}
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-[#172B45]">{med.name}</h4>
                      <p className={`text-[10px] font-semibold ${timingColor}`}>{med.frequency}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleMedication(med.slot, med.taken)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                      med.taken
                        ? 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0]'
                        : 'bg-white text-slate-700 border border-slate-300 hover:border-[#2878C7]'
                    }`}
                  >
                    {med.taken ? `✓ ${t.takenStatus}` : t.markTaken}
                  </button>
                </div>
                <p className="text-[11px] text-[#64748B] pl-10.5 font-medium">{med.indication}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: LAB REPORTS */}
      {activeTab === 'LABS' && (
        <div className="space-y-3 animate-in fade-in">
          {(walletData?.lab_reports || [
            {
              id: 'lab-biochem-02',
              test_name: 'Biochemistry & Renal Function',
              sample_date: 'Today, 08:45 IST',
              facility: 'Central Diagnostic Lab, Kendrapara DH',
              parameters: [
                { name: 'Random Blood Sugar (GRBS)', value: '142', unit: 'mg/dL', range: '70 - 140', flag: 'HIGH' },
                { name: 'Serum Creatinine', value: '1.1', unit: 'mg/dL', range: '0.7 - 1.3', flag: 'NORMAL' },
              ],
            },
          ]).map((report) => {
            // Deduplicate parameters so duplicate test facts never repeat
            const seenParams = new Set<string>();
            const uniqueParams = (report.parameters || []).filter((param) => {
              const key = param.name.toLowerCase().trim();
              if (seenParams.has(key)) return false;
              seenParams.add(key);
              return true;
            });

            return (
              <div key={report.id} className="p-4 bg-white rounded-2xl border border-[#E4EAF2] shadow-2xs space-y-3">
                <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <FlaskConical size={16} />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-[#172B45]">{report.test_name}</h4>
                      <p className="text-[10px] text-[#64748B]">{report.facility} • {report.sample_date}</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-bold">
                    {t.verified}
                  </span>
                </div>

                <div className="space-y-2">
                  {uniqueParams.map((param, pIdx) => (
                    <div key={pIdx} className="flex items-center justify-between text-xs py-1 px-1.5 rounded-lg hover:bg-slate-50">
                      <div>
                        <span className="font-semibold text-[#172B45]">{param.name}</span>
                        <span className="text-[10px] text-[#64748B] block">Ref: {param.range} {param.unit}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-bold text-sm text-[#172B45]">{param.value} {param.unit}</span>
                        <span className={`block text-[10px] font-extrabold ${param.flag === 'HIGH' ? 'text-amber-600' : 'text-emerald-700'}`}>
                          {param.flag}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: VISIT HISTORY */}
      {activeTab === 'VISITS' && (
        <div className="space-y-2.5 animate-in fade-in">
          {(walletData?.visit_history || [
            {
              id: 'visit-past-01',
              date: '14 Oct 2026',
              facility: 'District Hospital, Kendrapara',
              department: 'General Medicine OPD',
              doctor: 'Dr. Debi Prasad Jena, MD',
              token: 'GM-024',
              chief_complaint: 'Acute retrosternal chest pain radiating to left arm',
              diagnosis: 'Unstable Angina / Acute Coronary Syndrome (Ruled Out) • Essential HTN',
              status: 'COMPLETED',
            },
          ]).map((v) => (
            <div key={v.id} className="p-3.5 bg-white rounded-2xl border border-[#E4EAF2] shadow-2xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#172B45]">{v.department} • Token {v.token}</span>
                <span className="px-2 py-0.5 rounded-md bg-blue-100 text-[#2878C7] text-[10px] font-bold">
                  {v.date}
                </span>
              </div>
              <p className="text-xs text-[#64748B] font-medium">
                {v.doctor} • {v.facility}
              </p>
              <p className="text-[11px] text-[#172B45] font-semibold bg-slate-50 p-2 rounded-xl">
                Dx: {v.diagnosis}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: HEALTH RECORDS */}
      {activeTab === 'RECORDS' && (
        <div className="space-y-3 animate-in fade-in">
          {/* ABHA ID Card */}
          <div className="p-4 bg-white rounded-2xl border border-[#E4EAF2] shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-[#172B45]">Ayushman Bharat ABHA Health ID</span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold flex items-center gap-1">
                <ShieldCheck size={12} />
                <span>{t.linkedVerified}</span>
              </span>
            </div>
            <p className="text-xs text-[#64748B]">
              ABHA ID: <strong>{walletData?.health_records.abha_number || '91-8765-4321-0987'}</strong>
            </p>
            <p className="text-xs text-[#64748B]">
              ABHA Address: <strong>{walletData?.health_records.abha_address || 'anil.pradhan@abdm'}</strong>
            </p>
            <p className="text-[11px] text-emerald-700 bg-emerald-50 p-2 rounded-xl">
              DPDP Act 2023 Consent: {walletData?.health_records.dpdp_consent || 'ACTIVE'}
            </p>
          </div>

          {/* Allergies & Chronic Conditions */}
          <div className="p-4 bg-white rounded-2xl border border-[#E4EAF2] shadow-2xs space-y-2">
            <h4 className="text-xs font-black text-[#172B45]">{t.knownAllergies}</h4>
            <div className="space-y-1.5">
              <div className="p-2 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between text-xs">
                <span className="font-bold text-rose-900">Penicillin Allergy</span>
                <span className="text-[10px] font-extrabold text-rose-700">{t.highSeverity}</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">Type 2 Diabetes Mellitus</span>
                <span className="text-[10px] text-slate-500 font-mono">Active (2018)</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-50 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">Essential Hypertension</span>
                <span className="text-[10px] text-slate-500 font-mono">Active (2020)</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: INSURANCE & CASHLESS SCHEMES */}
      {activeTab === 'INSURANCE' && (
        <div className="space-y-3.5 animate-in fade-in">
          {/* Digital Cashless Pass Card */}
          <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#0F3968] via-[#1A5C9B] to-[#0A2544] p-5 text-white shadow-xl border border-blue-400/30">
            {/* Holographic Watermark / Subtle background decoration */}
            <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-blue-400/10 blur-2xl pointer-events-none" />
            <div className="absolute bottom-0 right-0 p-4 opacity-10 pointer-events-none">
              <ShieldCheck size={110} />
            </div>

            <div className="relative z-10 space-y-4">
              {/* Header inside Card */}
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center font-black shadow-sm">
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 block">
                      BSKY • Biju Swasthya Kalyan Yojana
                    </span>
                    <h3 className="text-sm font-bold text-white leading-tight">
                      District Hospital, Kendrapara
                    </h3>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-400/30">
                  <Sparkles size={10} />
                  <span>ACTIVE</span>
                </span>
              </div>

              {/* Cardholder & Card Number */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[10px] text-blue-200/80 uppercase tracking-wider block font-semibold">
                    Head of Family
                  </span>
                  <p className="font-bold text-white text-sm">
                    {patientName}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-blue-200/80 uppercase tracking-wider block font-semibold">
                    Card Number
                  </span>
                  <p className="font-mono font-bold text-amber-300 text-sm">
                    2408-1928-3012
                  </p>
                </div>
              </div>

              {/* Cashless Balance Gauge */}
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-blue-200 font-semibold text-[11px]">
                    Available Cashless Balance:
                  </span>
                  <span className="font-mono font-black text-amber-300 text-sm">
                    ₹4,75,000 / ₹5,00,000
                  </span>
                </div>
                {/* Progress bar */}
                <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-emerald-400 to-amber-300 h-full rounded-full w-[95%]" />
                </div>
                <p className="text-[10px] text-blue-200/90 pt-0.5">
                  ✨ Basanti Pradhan (Spouse) is eligible for additional ₹5,00,000 top-up (Total ₹10 Lakh female benefit).
                </p>
              </div>

              {/* OPD Cashless Pre-Auth Status for Token #24 */}
              <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
                  <div>
                    <p className="font-bold text-emerald-200 text-[11px]">
                      {hasActiveToken ? `OPD Visit #${tokenNumber} Pre-Authorized` : 'Digital Health Wallet Pre-Authorized'}
                    </p>
                    <p className="text-[10px] text-emerald-300/80">
                      Doctor: {doctorName} • Co-pay: ₹0
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-emerald-400 text-slate-950 text-[10px] font-black">
                  CASHLESS
                </span>
              </div>
            </div>
          </div>

          {/* Action Launcher Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIsInsuranceModalOpen(true)}
              className="p-3 rounded-2xl bg-white border border-[#E4EAF2] hover:border-[#2878C7] hover:shadow-xs active:scale-95 transition-all flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer"
            >
              <div className="w-8 h-8 rounded-xl bg-blue-100 text-[#2878C7] flex items-center justify-center">
                <QrCode size={18} />
              </div>
              <span className="text-[11px] font-bold text-[#172B45] leading-tight">
                View QR & Pass
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsInsuranceModalOpen(true)}
              className="p-3 rounded-2xl bg-white border border-[#E4EAF2] hover:border-emerald-500 hover:shadow-xs active:scale-95 transition-all flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer"
            >
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Sparkles size={18} />
              </div>
              <span className="text-[11px] font-bold text-[#172B45] leading-tight">
                Scan Card / Pre-Auth
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Action: Return to Dashboard */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onBack}
          className="w-full py-4 px-6 rounded-2xl bg-[#2878C7] hover:bg-[#1F67B5] active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Home size={18} />
          <span>{t.backToHome}</span>
        </button>
      </div>

      {/* Full Insurance & Pre-Auth Wizard Modal */}
      <InsuranceModal
        isOpen={isInsuranceModalOpen}
        onClose={() => setIsInsuranceModalOpen(false)}
        language={language}
        patient={patient}
        tokenNumber={tokenNumber}
      />
    </div>
  );
};

export default PatientWallet;
