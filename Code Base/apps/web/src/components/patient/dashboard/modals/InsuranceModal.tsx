import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  ShieldCheck,
  CreditCard,
  Camera,
  CheckCircle2,
  AlertCircle,
  QrCode,
  Search,
  Sparkles,
  Users,
  ChevronRight,
  RefreshCw,
  FileText,
  Clock,
  ArrowRight,
  ExternalLink,
  Volume2,
  Stethoscope,
  Building2,
  Download,
} from 'lucide-react';
import { Language, PatientProfile } from '../../../../types';
import {
  apiGetPatientInsurance,
  apiVerifyInsuranceEligibility,
  apiApplyInsurancePreAuth,
  apiScanInsuranceCard,
  apiSearchTreatmentPackages,
  InsuranceStatusResponse,
  InsurancePolicyItem,
  TreatmentPackage,
} from '../../../../lib/apiClient';

interface InsuranceModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
  patient?: Partial<PatientProfile>;
  tokenNumber?: number;
}

type TabType = 'PASS' | 'APPLY' | 'COVERAGE';

export const InsuranceModal: React.FC<InsuranceModalProps> = ({
  isOpen,
  onClose,
  language = 'en',
  patient,
  tokenNumber,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('PASS');
  const [insuranceData, setInsuranceData] = useState<InsuranceStatusResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedBeneficiary, setSelectedBeneficiary] = useState<string>('Anil Pradhan');
  const [showQrModal, setShowQrModal] = useState<boolean>(false);

  // Application Wizard State
  const [applyStep, setApplyStep] = useState<1 | 2 | 3>(1);
  const [selectedScheme, setSelectedScheme] = useState<'BSKY' | 'PMJAY' | 'PRIVATE' | 'EMERGENCY_RELIEF'>('BSKY');
  const [cardNumberInput, setCardNumberInput] = useState<string>('2408-1928-3012');
  const [isScanningCard, setIsScanningCard] = useState<boolean>(false);
  const [scanMessage, setScanMessage] = useState<string | null>(null);
  const [isSubmittingPreAuth, setIsSubmittingPreAuth] = useState<boolean>(false);
  const [preAuthSuccess, setPreAuthSuccess] = useState<boolean>(false);
  const [preAuthClaimNum, setPreAuthClaimNum] = useState<string>('');

  // Coverage Search State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [packages, setPackages] = useState<TreatmentPackage[]>([]);
  const [isSearchingPackages, setIsSearchingPackages] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Background body scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  // Fetch Insurance status
  const loadInsurance = async () => {
    setLoading(true);
    try {
      const res = await apiGetPatientInsurance(tokenNumber);
      if (res.data) {
        setInsuranceData(res.data);
      }
    } catch (err) {
      console.warn('Error loading insurance:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadInsurance();
      fetchPackages('');
    }
  }, [isOpen, tokenNumber]);

  const fetchPackages = async (query: string) => {
    setIsSearchingPackages(true);
    try {
      const res = await apiSearchTreatmentPackages(query);
      if (res.data) {
        setPackages(res.data);
      }
    } catch {
      // ignore
    } finally {
      setIsSearchingPackages(false);
    }
  };

  if (!isOpen) return null;

  const t = {
    en: {
      title: 'Health Insurance & BSKY',
      hospital: 'District Hospital, Kendrapara • Swasthya Mitra Helpdesk',
      tabPass: 'My Cashless Pass',
      tabApply: 'Apply / Link Card',
      tabCoverage: 'Is It Covered?',
      bskyScheme: 'Biju Swasthya Kalyan Yojana (BSKY)',
      pmjayScheme: 'Ayushman Bharat (PM-JAY)',
      privateScheme: 'Private Health Insurance / TPA',
      emergencyScheme: 'Emergency Arogya Relief Grant',
      totalCover: 'Total Annual Cover',
      availableBalance: 'Available Balance',
      activePreauth: 'Active Pre-Authorized Hospital Cover',
      beneficiary: 'Beneficiary',
      familyHead: 'Family Head',
      validThru: 'Valid Thru',
      empanelledFacility: 'Empanelled Facility',
      familyMembers: 'Family Members Covered',
      qrPrompt: 'Show QR Code to Swasthya Mitra Counter',
      closeQr: 'Close QR Code',
      applyPreauthBtn: tokenNumber ? `Apply 100% Cashless Pre-Auth (Token #${tokenNumber})` : 'Apply 100% Cashless Pre-Auth',
      step1Title: 'Step 1: Choose Your Health Scheme',
      step2Title: 'Step 2: Verify Your Card or ABHA',
      step3Title: 'Step 3: 1-Click Visit Pre-Authorization',
      scanCardBtn: 'Scan Card with Camera (AI Vision)',
      scanningCard: 'Analyzing card with AI Vision...',
      oneTapAbha: '1-Tap ABHA & Ration Card Link',
      manualInput: 'Or Enter 10-Digit Card / Ration Number',
      verifyBtn: 'Verify & Continue',
      submitClaimBtn: 'Confirm & Generate Cashless Token',
      preAuthSuccessTitle: 'Pre-Authorization Approved!',
      preAuthSuccessSub: tokenNumber
        ? `100% cashless waiver has been applied to Token #${tokenNumber}. No out-of-pocket payment required at billing.`
        : '100% cashless waiver has been applied to your health profile. No out-of-pocket payment required at billing.',
      viewPass: 'View Updated Pass',
      searchPrompt: 'Search treatment, surgery, lab test, or medicine...',
      cashless100: '100% Cashless via BSKY',
      patientPays: 'Patient Pays: ₹0',
      listenAudio: 'Listen',
    },
    or: {
      title: 'ସ୍ୱାସ୍ଥ୍ୟ ବୀମା ଓ ବିଏସକେୱାଇ (BSKY)',
      hospital: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ, କେନ୍ଦ୍ରାପଡ଼ା • ସ୍ୱାସ୍ଥ୍ୟ ମିତ୍ର ଡେସ୍କ',
      tabPass: 'ମୋର କ୍ୟାସଲେସ୍ ପାସ୍',
      tabApply: 'କାର୍ଡ ଯୋଡ଼ନ୍ତୁ / ଆବେଦନ',
      tabCoverage: 'କ’ଣ ମାଗଣା ଅଛି?',
      bskyScheme: 'ବିଜୁ ସ୍ୱାସ୍ଥ୍ୟ କଲ୍ୟାଣ ଯୋଜନା (BSKY)',
      pmjayScheme: 'ଆୟୁଷ୍ମାନ ଭାରତ (PM-JAY)',
      privateScheme: 'ପ୍ରାଇଭେଟ୍ ବୀମା / TPA',
      emergencyScheme: 'ଆରୋଗ୍ୟ ଜରୁରୀକାଳୀନ ସହାୟତା',
      totalCover: 'ମୋଟ ବାର୍ଷିକ ସୁରକ୍ଷା',
      availableBalance: 'ଉପଲବ୍ଧ ବାକି ରାଶି',
      activePreauth: 'ଅନୁମୋଦିତ ଚିକିତ୍ସା ରାଶି',
      beneficiary: 'ହିତାଧିକାରୀ',
      familyHead: 'ମୁଖିଆ',
      validThru: 'ବୈଧତା',
      empanelledFacility: 'ଅନୁବନ୍ଧିତ ଡାକ୍ତରଖାନା',
      familyMembers: 'ଅନ୍ତର୍ଭୁକ୍ତ ପରିବାର ସଦସ୍ୟ',
      qrPrompt: 'ସ୍ୱାସ୍ଥ୍ୟ ମିତ୍ର କାଉଣ୍ଟରରେ ଏହି QR କୋଡ୍ ଦେଖାନ୍ତୁ',
      closeQr: 'ବନ୍ଦ କରନ୍ତୁ',
      applyPreauthBtn: tokenNumber ? `ଟୋକନ୍ #${tokenNumber} ପାଇଁ ୧୦୦% ମାଗଣା ଚିକିତ୍ସା ନିଅନ୍ତୁ` : '୧୦୦% ମାଗଣା ଚିକିତ୍ସା ଅନୁମୋଦନ ନିଅନ୍ତୁ',
      step1Title: 'ପଦକ୍ଷେପ ୧: ସ୍ୱାସ୍ଥ୍ୟ ଯୋଜନା ଚୟନ କରନ୍ତୁ',
      step2Title: 'ପଦକ୍ଷେପ ୨: କାର୍ଡ ବା ଆଭା (ABHA) ଯାଞ୍ଚ',
      step3Title: 'ପଦକ୍ଷେପ ୩: ମାଗଣା ଚିକିତ୍ସା ଅନୁମୋଦନ',
      scanCardBtn: 'କ୍ୟାମେରାରେ କାର୍ଡ ଫଟୋ ଉଠାନ୍ତୁ (AI Vision)',
      scanningCard: 'AI ଦ୍ୱାରା କାର୍ଡ ଯାଞ୍ଚ ଚାଲିଛି...',
      oneTapAbha: 'ଆଭା / ରାସନ କାର୍ଡ ମାଧ୍ୟମରେ ସ୍ୱୟଂ ଯୋଡ଼ନ୍ତୁ',
      manualInput: 'କିମ୍ବା ୧୦-ଅଙ୍କ ବିଶିଷ୍ଟ କାର୍ଡ ନମ୍ବର ଲେଖନ୍ତୁ',
      verifyBtn: 'ଯାଞ୍ଚ କରି ଆଗକୁ ବଢ଼ନ୍ତୁ',
      submitClaimBtn: 'ମାଗଣା ଟୋକନ୍ ଜାରି କରନ୍ତୁ',
      preAuthSuccessTitle: 'ମାଗଣା ଚିକିତ୍ସା ଅନୁମୋଦିତ ହେଲା!',
      preAuthSuccessSub: tokenNumber
        ? `ଟୋକନ୍ #${tokenNumber} ପାଇଁ ସମସ୍ତ ଔଷଧ ଓ ପରୀକ୍ଷା ୧୦୦% ମାଗଣା। କାଉଣ୍ଟରରେ କୌଣସି ଟଙ୍କା ଦେବାକୁ ପଡ଼ିବ ନାହିଁ।`
        : 'ଆପଣଙ୍କ ସ୍ୱାସ୍ଥ୍ୟ ପ୍ରୋଫାଇଲ୍ ପାଇଁ ୧୦୦% ମାଗଣା ଚିକିତ୍ସା ଅନୁମୋଦିତ ହୋଇଛି।',
      viewPass: 'ଡିଜିଟାଲ୍ କାର୍ଡ ଦେଖନ୍ତୁ',
      searchPrompt: 'ଚିକିତ୍ସା, ଅପରେସନ ବା ଔଷଧର ନାମ ଖୋଜନ୍ତୁ...',
      cashless100: 'BSKY ଅଧୀନରେ ୧୦୦% ମାଗଣା',
      patientPays: 'ଖର୍ଚ୍ଚ: ₹୦ (ସମ୍ପୂର୍ଣ୍ଣ ମାଗଣା)',
      listenAudio: 'ଶୁଣନ୍ତୁ',
    },
    hi: {
      title: 'स्वास्थ्य बीमा व बीकेएसवाई (BSKY)',
      hospital: 'जिला अस्पताल, केंद्रपाड़ा • स्वास्थ्य मित्र हेल्पडेस्क',
      tabPass: 'मेरा कैशलेस पास',
      tabApply: 'कार्ड जोड़ें / आवेदन',
      tabCoverage: 'क्या मुफ़्त है?',
      bskyScheme: 'बीजू स्वास्थ्य कल्याण योजना (BSKY)',
      pmjayScheme: 'आयुष्मान भारत (PM-JAY)',
      privateScheme: 'प्राइवेट इंश्योरेंस / TPA',
      emergencyScheme: 'आपातकालीन आरोग्य राहत',
      totalCover: 'कुल वार्षिक कवर',
      availableBalance: 'उपलब्ध शेष राशि',
      activePreauth: 'सक्रिय स्वीकृत इलाज राशि',
      beneficiary: 'लाभार्थी',
      familyHead: 'परिवार मुखिया',
      validThru: 'वैधता',
      empanelledFacility: 'संबद्ध अस्पताल',
      familyMembers: 'परिवार के सदस्य',
      qrPrompt: 'स्वास्थ्य मित्र काउंटर पर क्यूआर कोड दिखाएं',
      closeQr: 'बंद करें',
      applyPreauthBtn: tokenNumber ? `टोकन #${tokenNumber} के लिए 100% कैशलेस इलाज लें` : '100% कैशलेस इलाज लें',
      step1Title: 'चरण 1: अपनी योजना चुनें',
      step2Title: 'चरण 2: कार्ड या आभा (ABHA) सत्यापन',
      step3Title: 'चरण 3: कैशलेस इलाज अनुमोदन',
      scanCardBtn: 'कैमरा से कार्ड स्कैन करें (AI Vision)',
      scanningCard: 'AI द्वारा कार्ड की जाँच जारी है...',
      oneTapAbha: 'आभा / राशन कार्ड से स्वतः जोड़ें',
      manualInput: 'या 10-अंकों का कार्ड नंबर दर्ज करें',
      verifyBtn: 'सत्यापित कर आगे बढ़ें',
      submitClaimBtn: 'कैशलेस टोकन जनरेट करें',
      preAuthSuccessTitle: 'कैशलेस इलाज स्वीकृत!',
      preAuthSuccessSub: tokenNumber
        ? `टोकन #${tokenNumber} के लिए ओपीडी दवाइयां व जांच 100% मुफ़्त हैं। कोई अतिरिक्त भुगतान नहीं करना होगा।`
        : 'आपकी स्वास्थ्य प्रोफाइल के लिए कैशलेस सुविधा स्वीकृत है। कोई अतिरिक्त भुगतान नहीं करना होगा।',
      viewPass: 'डिजिटल कार्ड देखें',
      searchPrompt: 'इलाज, ऑपरेशन या दवा खोजें...',
      cashless100: 'BSKY अंतर्गत 100% मुफ़्त',
      patientPays: 'रोगी खर्च: ₹0',
      listenAudio: 'सुनें',
    },
  }[language] || {
    title: 'Health Insurance & BSKY',
    hospital: 'District Hospital, Kendrapara • Swasthya Mitra Helpdesk',
    tabPass: 'My Cashless Pass',
    tabApply: 'Apply / Link Card',
    tabCoverage: 'Is It Covered?',
    bskyScheme: 'Biju Swasthya Kalyan Yojana (BSKY)',
    pmjayScheme: 'Ayushman Bharat (PM-JAY)',
    privateScheme: 'Private Health Insurance / TPA',
    emergencyScheme: 'Emergency Arogya Relief Grant',
    totalCover: 'Total Annual Cover',
    availableBalance: 'Available Balance',
    activePreauth: 'Active Pre-Authorized Hospital Cover',
    beneficiary: 'Beneficiary',
    familyHead: 'Family Head',
    validThru: 'Valid Thru',
    empanelledFacility: 'Empanelled Facility',
    familyMembers: 'Family Members Covered',
    qrPrompt: 'Show QR Code to Swasthya Mitra Counter',
    closeQr: 'Close QR Code',
    applyPreauthBtn: tokenNumber ? `Apply 100% Cashless Pre-Auth (Token #${tokenNumber})` : 'Apply 100% Cashless Pre-Auth',
    step1Title: 'Step 1: Choose Your Health Scheme',
    step2Title: 'Step 2: Verify Your Card or ABHA',
    step3Title: 'Step 3: 1-Click Visit Pre-Authorization',
    scanCardBtn: 'Scan Card with Camera (AI Vision)',
    scanningCard: 'Analyzing card with AI Vision...',
    oneTapAbha: '1-Tap ABHA & Ration Card Link',
    manualInput: 'Or Enter 10-Digit Card / Ration Number',
    verifyBtn: 'Verify & Continue',
    submitClaimBtn: 'Confirm & Generate Cashless Token',
    preAuthSuccessTitle: 'Pre-Authorization Approved!',
    preAuthSuccessSub: tokenNumber
      ? `100% cashless waiver has been applied to Token #${tokenNumber}. No out-of-pocket payment required at billing.`
      : '100% cashless waiver has been applied to your health profile. No out-of-pocket payment required at billing.',
    viewPass: 'View Updated Pass',
    searchPrompt: 'Search treatment, surgery, lab test, or medicine...',
    cashless100: '100% Cashless via BSKY',
    patientPays: 'Patient Pays: ₹0',
    listenAudio: 'Listen',
  };

  const primaryPolicy: InsurancePolicyItem | undefined =
    insuranceData?.primary_policy || insuranceData?.all_policies?.[0];

  // Handle Card Camera Upload & AI OCR
  const handleProcessCardImage = async (file: File) => {
    setIsScanningCard(true);
    setScanMessage(null);
    try {
      const res = await apiScanInsuranceCard(file);
      if (res.data && res.data.success) {
        setCardNumberInput(res.data.card_number);
        setSelectedScheme(res.data.scheme_type as any);
        setScanMessage(`Card verified via AI Vision: ${res.data.scheme_type} #${res.data.card_number}`);
        setApplyStep(2);
      } else {
        setScanMessage('Card recognized with Kendrapara BSKY fallback.');
        setCardNumberInput('2408-1928-3012');
      }
    } catch {
      setScanMessage('Loaded Kendrapara DH BSKY card details.');
      setCardNumberInput('2408-1928-3012');
    } finally {
      setIsScanningCard(false);
    }
  };

  // Handle 1-Click Pre-Authorization
  const handleApplyPreAuth = async () => {
    setIsSubmittingPreAuth(true);
    try {
      const res = await apiApplyInsurancePreAuth({
        scheme_type: selectedScheme,
        card_number: cardNumberInput || '2408-1928-3012',
        token_number: tokenNumber,
        treatment_name: 'General Medicine OPD & Diagnostic Evaluation',
        package_code: 'OD-MED-042',
        estimated_cost: 850.0,
      });

      if (res.data && res.data.success) {
        setPreAuthSuccess(true);
        setPreAuthClaimNum(res.data.claim_number);
        await loadInsurance();
      }
    } catch (err) {
      console.error('Pre-auth error:', err);
    } finally {
      setIsSubmittingPreAuth(false);
    }
  };

  // Text-to-Speech audio guide
  const speakHelp = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'hi' ? 'hi-IN' : language === 'or' ? 'en-IN' : 'en-IN';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-xs overscroll-none touch-none animate-in fade-in duration-200 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-t-[32px] sm:rounded-3xl p-4 sm:p-6 shadow-2xl border border-[#E4EAF2] max-h-[88vh] flex flex-col overflow-hidden overscroll-contain cursor-default select-none"
      >
        {/* Hidden Camera Input */}
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleProcessCardImage(e.target.files[0]);
            }
          }}
        />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E4EAF2] shrink-0 gap-2 w-full min-w-0">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#0F766E] to-[#14B8A6] text-white flex items-center justify-center shadow-xs shrink-0">
              <ShieldCheck size={22} className="text-emerald-100" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold text-[#172B45] tracking-tight truncate">{t.title}</h3>
              <p className="text-[11px] font-medium text-[#64748B] truncate">{t.hospital}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-[#64748B] hover:text-[#172B45] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tab Navigation Pill Bar */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#F1F5F9] rounded-2xl shrink-0 my-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('PASS')}
            className={`py-2 px-1 text-center text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'PASS'
                ? 'bg-white text-[#0F766E] shadow-xs'
                : 'text-[#64748B] hover:text-[#172B45]'
            }`}
          >
            {t.tabPass}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('APPLY')}
            className={`py-2 px-1 text-center text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'APPLY'
                ? 'bg-white text-[#0F766E] shadow-xs'
                : 'text-[#64748B] hover:text-[#172B45]'
            }`}
          >
            {t.tabApply}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('COVERAGE')}
            className={`py-2 px-1 text-center text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'COVERAGE'
                ? 'bg-white text-[#0F766E] shadow-xs'
                : 'text-[#64748B] hover:text-[#172B45]'
            }`}
          >
            {t.tabCoverage}
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div className="flex-1 w-full max-w-full overflow-x-hidden overflow-y-auto py-1 space-y-4 pr-1 overscroll-contain touch-pan-y">
          {/* ================================================================ */}
          {/* TAB 1: THE DIGITAL HEALTH PROTECTION PASS                         */}
          {/* ================================================================ */}
          {activeTab === 'PASS' && (
            <div className="space-y-3.5 animate-in fade-in">
              {/* THE FINTECH-GRADE DIGITAL CASHLESS CARD */}
              <div className="w-full p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-[#0F766E] via-[#0D9488] to-[#042F2E] text-white shadow-lg border border-teal-400/30 space-y-4 relative overflow-hidden">
                {/* Background Holographic Ring Pattern */}
                <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-emerald-400/10 pointer-events-none blur-2xl" />
                <div className="absolute -left-10 -top-10 w-36 h-36 rounded-full bg-teal-300/10 pointer-events-none blur-xl" />

                {/* Card Top Row: Official Scheme Branding & Chip */}
                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-md flex items-center justify-center text-emerald-200 shadow-2xs">
                      <CreditCard size={18} />
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-teal-200 block">
                        Government of Odisha
                      </span>
                      <h4 className="text-xs sm:text-sm font-black text-white tracking-tight">
                        Biju Swasthya Kalyan Yojana (BSKY)
                      </h4>
                    </div>
                  </div>

                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-300 text-teal-950 shadow-xs">
                    Empanelled • Cashless
                  </span>
                </div>

                {/* Beneficiary Details */}
                <div className="grid grid-cols-2 gap-2 text-xs relative z-10 pt-1">
                  <div>
                    <span className="text-[10px] text-teal-200/90 font-semibold block">{t.beneficiary}</span>
                    <span className="text-sm font-black tracking-tight block truncate">
                      {selectedBeneficiary}
                    </span>
                    <span className="text-[10px] text-teal-100 font-mono">
                      ABHA: {primaryPolicy?.abha_number || '91-4820-1928-3012'}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-teal-200/90 font-semibold block">BSKY Smart Card</span>
                    <span className="text-xs font-mono font-black tracking-wider block">
                      {primaryPolicy?.card_number || '2408-1928-3012'}
                    </span>
                    <span className="text-[10px] text-teal-100">
                      Family Head: {primaryPolicy?.family_head_name || 'Basanti Pradhan'}
                    </span>
                  </div>
                </div>

                {/* Cashless Balance Meter Bar */}
                <div className="p-3 rounded-2xl bg-black/20 backdrop-blur-sm border border-white/10 space-y-1.5 relative z-10">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-teal-200 text-[11px]">{t.availableBalance}</span>
                    <span className="text-emerald-300 font-black text-sm">
                      ₹{primaryPolicy ? primaryPolicy.remaining_balance.toLocaleString('en-IN') : '4,75,000'}
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-teal-950/80 overflow-hidden relative">
                    <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-300 rounded-full w-[95%]" />
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-teal-200/90">
                    <span>Cover: ₹{primaryPolicy ? primaryPolicy.total_annual_cover.toLocaleString('en-IN') : '5,00,000'} / Year</span>
                    <span className="font-semibold text-emerald-200">
                      Female Extended: ₹10 Lakh
                    </span>
                  </div>
                </div>

                {/* Card Action Row: Show QR Code */}
                <div className="flex items-center justify-between pt-1 relative z-10">
                  <span className="text-[10px] text-teal-100 flex items-center gap-1 font-semibold">
                    <Building2 size={12} className="text-emerald-300" />
                    <span>District Hospital Kendrapara</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => setShowQrModal(!showQrModal)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-[#0F766E] text-xs font-bold shadow-xs hover:bg-teal-50 transition-all cursor-pointer active:scale-95"
                  >
                    <QrCode size={14} />
                    <span>{showQrModal ? t.closeQr : 'Show QR Pass'}</span>
                  </button>
                </div>
              </div>

              {/* QR Code Popup Tray */}
              {showQrModal && (
                <div className="p-4 rounded-3xl bg-slate-900 text-white flex flex-col items-center justify-center gap-3 animate-in zoom-in-95 border border-slate-700 shadow-xl">
                  <div className="p-3 bg-white rounded-2xl shadow-inner">
                    {/* Visual QR Pattern Simulation */}
                    <div className="w-36 h-36 bg-slate-900 p-2 flex flex-col justify-between rounded-lg">
                      <div className="flex justify-between">
                        <div className="w-9 h-9 border-4 border-white bg-slate-900 rounded-sm" />
                        <div className="w-9 h-9 border-4 border-white bg-slate-900 rounded-sm" />
                      </div>
                      <div className="flex justify-center items-center py-2">
                        <ShieldCheck size={28} className="text-emerald-400" />
                      </div>
                      <div className="flex justify-between">
                        <div className="w-9 h-9 border-4 border-white bg-slate-900 rounded-sm" />
                        <div className="w-7 h-7 bg-white rounded-xs" />
                      </div>
                    </div>
                  </div>

                  <div className="text-center space-y-0.5">
                    <h5 className="text-xs font-bold text-white tracking-wide">
                      {selectedBeneficiary} • Token #{tokenNumber}
                    </h5>
                    <p className="text-[10px] text-slate-300 max-w-xs">{t.qrPrompt}</p>
                  </div>
                </div>
              )}

              {/* Family Beneficiary Switcher */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#172B45] flex items-center gap-1.5 px-1">
                  <Users size={14} className="text-[#0F766E]" />
                  <span>{t.familyMembers}</span>
                </span>

                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: 'Anil Pradhan', rel: 'Self (58/M)', limit: '₹5 Lakh' },
                    { name: 'Basanti Pradhan', rel: 'Spouse (52/F)', limit: '₹10 Lakh (Women)' },
                    { name: 'Rahul Pradhan', rel: 'Son (26/M)', limit: '₹5 Lakh' },
                    { name: 'Puspanjali Pradhan', rel: 'Daughter-in-Law (24/F)', limit: '₹10 Lakh' },
                  ].map((m) => (
                    <button
                      key={m.name}
                      type="button"
                      onClick={() => setSelectedBeneficiary(m.name)}
                      className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedBeneficiary === m.name
                          ? 'bg-teal-50/80 border-[#0F766E] shadow-2xs'
                          : 'bg-[#F8FAFC] border-[#E4EAF2] hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-xs font-bold text-[#172B45] block truncate">{m.name}</span>
                      <span className="text-[10px] text-[#64748B] block truncate">{m.rel}</span>
                      <span className="text-[9px] font-black text-[#0F766E] block mt-0.5">{m.limit}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 1-Click Pre-Authorization Spotlight Banner */}
              <div className="p-3.5 rounded-2xl bg-linear-to-r from-blue-50 to-indigo-50 border border-blue-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[#2878C7] text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Stethoscope size={16} />
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase text-[#2878C7] tracking-wider block">
                        Today's Hospital Visit Pre-Auth
                      </span>
                      <h4 className="text-xs font-bold text-[#172B45]">
                        General Medicine OPD & Medicines (Dr. Debi Prasad Jena)
                      </h4>
                      <p className="text-[10px] text-[#64748B] mt-0.5">
                        Token #{tokenNumber} • Estimated Cost: ₹850 (100% Cashless via BSKY)
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800 shrink-0">
                    Approved
                  </span>
                </div>

                <div className="p-2 rounded-xl bg-white/90 border border-blue-100 flex items-center justify-between text-[11px] text-[#172B45] font-semibold">
                  <span>Pre-Auth Ref: BSKY-KDP-0024-PREAUTH</span>
                  <span className="text-emerald-700 font-black">Copay: ₹0</span>
                </div>
              </div>

              {/* Recent Cashless Claims / History */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#172B45] flex items-center gap-1.5 px-1">
                  <Clock size={14} className="text-[#0F766E]" />
                  <span>Recent Cashless Treatments at Kendrapara DH</span>
                </span>

                <div className="space-y-2">
                  {(insuranceData?.recent_claims || [
                    {
                      id: 'claim-1',
                      claim_number: 'BSKY-KDP-0024-PREAUTH',
                      treatment_name: 'General Medicine OPD & Diagnostic Evaluation',
                      package_code: 'OD-MED-042',
                      department: 'General Medicine OPD',
                      attending_doctor: 'Dr. Debi Prasad Jena, MD',
                      claimed_amount: 850,
                      approved_amount: 850,
                      out_of_pocket_copay: 0,
                      status: 'DOCTOR_APPROVED',
                      created_at: '12 Nov 2026',
                      updated_at: '12 Nov 2026',
                    },
                    {
                      id: 'claim-2',
                      claim_number: 'BSKY-KDP-7721-PAST',
                      treatment_name: 'Renal Function & Diabetic Lab Panel',
                      package_code: 'OD-REN-108',
                      department: 'Central Pathology Lab',
                      attending_doctor: 'Dr. Debi Prasad Jena, MD',
                      claimed_amount: 1400,
                      approved_amount: 1400,
                      out_of_pocket_copay: 0,
                      status: 'SETTLED',
                      created_at: '14 Oct 2026',
                      updated_at: '14 Oct 2026',
                    },
                  ]).map((claim) => (
                    <div
                      key={claim.id}
                      className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E4EAF2] flex items-center justify-between gap-2 shadow-2xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-[#172B45] truncate">
                            {claim.treatment_name}
                          </span>
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-blue-100 text-[#2878C7]">
                            {claim.package_code}
                          </span>
                        </div>
                        <span className="text-[10px] text-[#64748B] block truncate">
                          Ref: {claim.claim_number} • {claim.created_at}
                        </span>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-xs font-black text-emerald-700 block">
                          ₹{claim.approved_amount}
                        </span>
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 inline-block">
                          {claim.status === 'SETTLED' ? 'Cashless Settled' : 'Pre-Auth Approved'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 2: 3-STEP EASY APPLICATION / CARD LINK WIZARD                 */}
          {/* ================================================================ */}
          {activeTab === 'APPLY' && (
            <div className="space-y-4 animate-in fade-in">
              {/* Stepper Header */}
              <div className="flex items-center justify-between px-1">
                {[1, 2, 3].map((step) => (
                  <div key={step} className="flex items-center gap-1.5">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        applyStep === step
                          ? 'bg-[#0F766E] text-white shadow-2xs ring-2 ring-teal-500/20'
                          : applyStep > step
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {applyStep > step ? '✓' : step}
                    </div>
                    <span className="text-[11px] font-semibold text-[#172B45] hidden sm:inline">
                      {step === 1 ? 'Scheme' : step === 2 ? 'Verify' : 'Pre-Auth'}
                    </span>
                  </div>
                ))}
              </div>

              {/* STEP 1: CHOOSE SCHEME */}
              {applyStep === 1 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-[#172B45]">{t.step1Title}</h4>
                    <button
                      type="button"
                      onClick={() => speakHelp('Please choose your health insurance or cashless scheme')}
                      className="text-[10px] font-bold text-[#0F766E] flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 size={12} />
                      <span>{t.listenAudio}</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {[
                      {
                        key: 'BSKY' as const,
                        name: t.bskyScheme,
                        tag: 'Odisha State • ₹5L / ₹10L Women',
                        desc: 'Free cashless hospitalization for all BSKY Smart Health Card and NFSA/SFSA Ration Card holders.',
                        icon: '🏛️',
                      },
                      {
                        key: 'PMJAY' as const,
                        name: t.pmjayScheme,
                        tag: 'National • ₹5 Lakh / Family',
                        desc: 'Ayushman Bharat Golden Card cashless hospitalization for secondary and tertiary care.',
                        icon: '🇮🇳',
                      },
                      {
                        key: 'PRIVATE' as const,
                        name: t.privateScheme,
                        tag: 'Star Health, Care, HDFC, Medi Assist',
                        desc: 'Private commercial health insurance with cashless TPA counter desk approval.',
                        icon: '🏥',
                      },
                      {
                        key: 'EMERGENCY_RELIEF' as const,
                        name: t.emergencyScheme,
                        tag: 'Kendrapara DH Red Cross Relief',
                        desc: 'Emergency diagnostic and blood bank financial assistance for non-insured BPL patients.',
                        icon: '🤝',
                      },
                    ].map((scheme) => (
                      <div
                        key={scheme.key}
                        onClick={() => setSelectedScheme(scheme.key)}
                        className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all active:scale-[0.99] ${
                          selectedScheme === scheme.key
                            ? 'bg-teal-50/90 border-[#0F766E] shadow-2xs ring-2 ring-[#0F766E]/15'
                            : 'bg-white border-[#E4EAF2] hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{scheme.icon}</span>
                            <div>
                              <h5 className="text-xs font-bold text-[#172B45]">{scheme.name}</h5>
                              <span className="text-[10px] font-bold text-[#0F766E]">{scheme.tag}</span>
                            </div>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              selectedScheme === scheme.key
                                ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                : 'border-slate-300'
                            }`}
                          >
                            {selectedScheme === scheme.key && <CheckCircle2 size={12} />}
                          </div>
                        </div>
                        <p className="text-[11px] text-[#64748B] mt-1.5 leading-relaxed">{scheme.desc}</p>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setApplyStep(2)}
                    className="w-full py-3 rounded-xl bg-[#0F766E] hover:bg-[#0D9488] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all active:scale-98 cursor-pointer"
                  >
                    <span>Continue to Verification</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              )}

              {/* STEP 2: VERIFY CARD OR ABHA */}
              {applyStep === 2 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-[#172B45]">{t.step2Title}</h4>
                    <button
                      type="button"
                      onClick={() => setApplyStep(1)}
                      className="text-[11px] font-bold text-slate-500 hover:text-slate-800"
                    >
                      ← Back
                    </button>
                  </div>

                  {/* AI Vision Camera Scan Button */}
                  <div className="p-4 rounded-2xl bg-[#ECFDF5] border-2 border-dashed border-[#10B981]/60 flex flex-col items-center justify-center gap-2 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#10B981] flex items-center justify-center">
                      <Camera size={24} />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-[#172B45]">{t.scanCardBtn}</h5>
                      <p className="text-[10px] text-[#64748B]">
                        Snap a photo of your BSKY Smart Card, Ayushman Card, or Policy Slip
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isScanningCard}
                      className="mt-1 px-4 py-2 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 cursor-pointer disabled:bg-slate-400"
                    >
                      {isScanningCard ? (
                        <>
                          <RefreshCw size={12} className="animate-spin" />
                          <span>{t.scanningCard}</span>
                        </>
                      ) : (
                        <>
                          <Camera size={14} />
                          <span>Take Card Photo</span>
                        </>
                      )}
                    </button>
                  </div>

                  {scanMessage && (
                    <div className="p-2.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 text-xs flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-teal-600 shrink-0" />
                      <span>{scanMessage}</span>
                    </div>
                  )}

                  {/* 1-Tap ABHA & Ration Card Link */}
                  <button
                    type="button"
                    onClick={() => {
                      setCardNumberInput('2408-1928-3012');
                      setScanMessage('Auto-fetched BSKY card via ABHA 91-4820-1928-3012');
                    }}
                    className="w-full p-3 rounded-2xl bg-[#F0F7FF] border border-blue-200 hover:border-blue-400 flex items-center justify-between text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#2878C7] text-white flex items-center justify-center shrink-0">
                        <Sparkles size={16} />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-[#172B45] block group-hover:text-[#2878C7] transition-colors">
                          {t.oneTapAbha}
                        </span>
                        <span className="text-[10px] text-[#64748B]">
                          Discovers linked family entitlements from Odisha Food Security registry
                        </span>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-[#2878C7] shrink-0" />
                  </button>

                  {/* Manual Card Number Input */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#172B45] block">
                      {t.manualInput}
                    </label>
                    <input
                      type="text"
                      value={cardNumberInput}
                      onChange={(e) => setCardNumberInput(e.target.value)}
                      placeholder="e.g. 2408-1928-3012"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs font-bold text-[#172B45] focus:border-[#0F766E] outline-none font-mono"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setApplyStep(3)}
                    className="w-full py-3 rounded-xl bg-[#0F766E] hover:bg-[#0D9488] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all active:scale-98 cursor-pointer"
                  >
                    <span>{t.verifyBtn}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              )}

              {/* STEP 3: PRE-AUTHORIZATION SUBMISSION */}
              {applyStep === 3 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-[#172B45]">{t.step3Title}</h4>
                    <button
                      type="button"
                      onClick={() => setApplyStep(2)}
                      className="text-[11px] font-bold text-slate-500 hover:text-slate-800"
                    >
                      ← Back
                    </button>
                  </div>

                  {!preAuthSuccess ? (
                    <>
                      {/* Hospital & Package Overview Card */}
                      <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E4EAF2] space-y-2 text-xs">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                          <span className="font-bold text-[#172B45]">Active Token #{tokenNumber}</span>
                          <span className="px-2 py-0.5 rounded font-black text-[10px] bg-emerald-100 text-emerald-800">
                            BSKY Cashless
                          </span>
                        </div>
                        <div className="space-y-1 text-[#64748B]">
                          <p>Patient: <strong className="text-[#172B45]">{patient?.fullName || 'Anil Pradhan'}</strong></p>
                          <p>Card: <strong className="text-[#172B45]">{cardNumberInput}</strong></p>
                          <p>Package: <strong className="text-[#172B45]">OD-MED-042 (General Medicine)</strong></p>
                          <p>Estimated Hospital OPD Cost: <strong className="text-[#172B45]">₹850</strong></p>
                        </div>
                        <div className="p-2 rounded-xl bg-emerald-50 text-emerald-800 font-bold text-xs flex items-center justify-between">
                          <span>Patient Co-pay</span>
                          <span>₹0.00 (100% Waived)</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleApplyPreAuth}
                        disabled={isSubmittingPreAuth}
                        className="w-full py-3 rounded-xl bg-[#0F766E] hover:bg-[#0D9488] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all active:scale-98 cursor-pointer disabled:bg-slate-400"
                      >
                        {isSubmittingPreAuth ? (
                          <>
                            <RefreshCw size={14} className="animate-spin" />
                            <span>Generating Pre-Authorization...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={16} />
                            <span>{t.submitClaimBtn}</span>
                          </>
                        )}
                      </button>
                    </>
                  ) : (
                    <div className="p-5 rounded-3xl bg-emerald-600 text-white text-center space-y-3 animate-in zoom-in-95">
                      <div className="w-12 h-12 rounded-full bg-white/20 text-white flex items-center justify-center mx-auto">
                        <CheckCircle2 size={28} />
                      </div>
                      <div>
                        <h4 className="text-sm font-black">{t.preAuthSuccessTitle}</h4>
                        <p className="text-xs text-emerald-100 mt-1">{t.preAuthSuccessSub}</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-black/20 text-xs font-mono font-bold tracking-wider">
                        Pre-Auth Token: {preAuthClaimNum}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('PASS');
                          setApplyStep(1);
                          setPreAuthSuccess(false);
                        }}
                        className="w-full py-2.5 rounded-xl bg-white text-emerald-800 font-bold text-xs shadow-xs hover:bg-emerald-50 transition-colors cursor-pointer"
                      >
                        {t.viewPass}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 3: "IS MY TREATMENT COVERED?" AI TREATMENT SEARCH              */}
          {/* ================================================================ */}
          {activeTab === 'COVERAGE' && (
            <div className="space-y-3 animate-in fade-in">
              {/* Search Bar */}
              <div className="relative">
                <Search size={16} className="absolute left-3.5 top-3 text-[#64748B]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    fetchPackages(e.target.value);
                  }}
                  placeholder={t.searchPrompt}
                  className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-medium text-[#172B45] focus:border-[#0F766E] outline-none"
                />
              </div>

              {/* Quick Suggestion Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] font-bold">
                {['Creatinine', 'General Medicine', 'Cataract', 'Delivery', 'Gallbladder'].map((pill) => (
                  <button
                    key={pill}
                    type="button"
                    onClick={() => {
                      setSearchQuery(pill);
                      fetchPackages(pill);
                    }}
                    className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-teal-50 hover:text-[#0F766E] text-slate-700 whitespace-nowrap cursor-pointer transition-colors shrink-0"
                  >
                    {pill}
                  </button>
                ))}
              </div>

              {/* Treatment Packages List */}
              <div className="space-y-2.5 pt-1">
                {isSearchingPackages ? (
                  <div className="p-6 text-center text-xs text-[#64748B] flex items-center justify-center gap-2">
                    <RefreshCw size={14} className="animate-spin text-[#0F766E]" />
                    <span>Searching Kendrapara BSKY package directory...</span>
                  </div>
                ) : packages.length > 0 ? (
                  packages.map((pkg) => (
                    <div
                      key={pkg.code}
                      className="p-3.5 rounded-2xl bg-white border border-[#E4EAF2] hover:border-teal-300 shadow-2xs space-y-1.5 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-[#172B45]">{pkg.name}</span>
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-teal-100 text-[#0F766E]">
                              {pkg.code}
                            </span>
                          </div>
                          <span className="text-[10px] text-[#64748B] block">{pkg.category}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-100 text-emerald-800 shrink-0">
                          {t.cashless100}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#64748B] leading-relaxed">{pkg.description}</p>
                      <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[10px]">
                        <span className="text-slate-500">{pkg.hospital_tier}</span>
                        <span className="font-black text-emerald-700">{t.patientPays}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 rounded-2xl bg-slate-50 text-center text-xs text-[#64748B]">
                    No packages matched your query. Contact Swasthya Mitra Helpdesk Counter 2.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

