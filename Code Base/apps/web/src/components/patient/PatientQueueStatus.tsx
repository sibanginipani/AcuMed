import React, { useState, useEffect } from 'react';
import { Language, TriageTier } from '../../types';
import { WifiOff, Clock, ListOrdered, Wallet, AlertCircle, Home, ArrowRight, ShieldCheck, Stethoscope } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';
import { clinicalStore } from '../../services/clinicalStore';

interface PatientQueueStatusProps {
  language: Language;
  tokenNumber?: number;
  patientName?: string;
  tier?: TriageTier;
  estimatedWaitMinutes?: number;
  currentCallingToken?: number;
  assignedChamber?: string;
  assignedDoctorName?: string;
  onConditionDeteriorated?: () => void;
  onGoHome?: () => void;
  onOpenWallet?: () => void;
}

const formatChamberDisplay = (chamberStr: string): string => {
  if (!chamberStr) return 'Chamber 3 Dr. Jena';
  if (chamberStr.includes('Chamber 1') || chamberStr.toLowerCase().includes('emergency')) {
    return 'Chamber 1 Emergency';
  }
  if (chamberStr.includes('Chamber 2') || chamberStr.toLowerCase().includes('mishra') || chamberStr.toLowerCase().includes('chronic')) {
    return 'Chamber 2 Dr. Mishra';
  }
  if (chamberStr.includes('Chamber 4') || chamberStr.toLowerCase().includes('mohanty') || chamberStr.toLowerCase().includes('pediatric')) {
    return 'Chamber 4 Dr. Mohanty';
  }
  if (chamberStr.includes('Chamber 3') || chamberStr.toLowerCase().includes('jena')) {
    return 'Chamber 3 Dr. Jena';
  }
  return chamberStr;
};

const formatDoctorDisplay = (docStr?: string, chamberStr?: string): string => {
  if (docStr && docStr.trim().length > 0) {
    if (docStr.includes('Dash') || docStr.includes('Emergency') || (chamberStr && chamberStr.includes('Chamber 1'))) {
      return 'Dr. Subhashree Dash, MD';
    }
    if (docStr.includes('Mishra') || (chamberStr && chamberStr.includes('Chamber 2'))) {
      return 'Dr. A. K. Mishra, MD';
    }
    if (docStr.includes('Mohanty') || docStr.includes('Priyadarshini') || (chamberStr && chamberStr.includes('Chamber 4'))) {
      return 'Dr. Priyadarshini Mohanty, MD';
    }
    if (docStr.includes('Jena') || (chamberStr && chamberStr.includes('Chamber 3'))) {
      return 'Dr. Debi Prasad Jena, MD';
    }
    return docStr;
  }
  if (chamberStr?.includes('Chamber 1')) return 'Dr. Subhashree Dash, MD';
  if (chamberStr?.includes('Chamber 2')) return 'Dr. A. K. Mishra, MD';
  if (chamberStr?.includes('Chamber 4')) return 'Dr. Priyadarshini Mohanty, MD';
  return 'Dr. Debi Prasad Jena, MD';
};

/**
 * Screen 12: Allocated Token & Live Queue Status (Kendrapara District Hospital Design)
 */
export const PatientQueueStatus: React.FC<PatientQueueStatusProps> = ({
  language,
  tokenNumber,
  patientName = 'Anil Pradhan',
  tier = 'GREEN',
  estimatedWaitMinutes = 10,
  currentCallingToken,
  assignedChamber = 'Chamber 3 (Dr. Jena)',
  assignedDoctorName = 'Dr. Debi Prasad Jena, MD',
  onConditionDeteriorated,
  onGoHome,
  onOpenWallet,
}) => {
  const safeToken = tokenNumber || 1;
  const tokenFormatted = `GM-${safeToken.toString().padStart(3, '0')}`;

  // Read initial from clinicalStore or fallback to props
  const initialItem = clinicalStore.getQueue().find(q => q.tokenNumber === safeToken);
  const initialCalling = clinicalStore.getCurrentCallingToken() === safeToken || currentCallingToken === safeToken || initialItem?.status === 'IN_CONSULTATION';

  const [liveChamber, setLiveChamber] = useState<string>(
    () => initialItem?.assignedChamber || assignedChamber || 'Chamber 3 (Dr. Jena)'
  );
  const [liveDoctor, setLiveDoctor] = useState<string>(
    () => formatDoctorDisplay(initialItem?.assignedDoctorName || assignedDoctorName, initialItem?.assignedChamber || assignedChamber)
  );
  const [liveCalling, setLiveCalling] = useState<boolean>(
    () => Boolean(initialCalling)
  );
  const [liveTier, setLiveTier] = useState<TriageTier>(
    () => initialItem?.tier || tier || 'GREEN'
  );

  // Sync state if props change directly
  useEffect(() => {
    if (assignedChamber) {
      setLiveChamber(assignedChamber);
      setLiveDoctor((prevDoc) => formatDoctorDisplay(assignedDoctorName || prevDoc, assignedChamber));
    }
  }, [assignedChamber, assignedDoctorName]);

  useEffect(() => {
    if (tier) setLiveTier(tier);
  }, [tier]);

  useEffect(() => {
    if (currentCallingToken !== undefined) {
      setLiveCalling(currentCallingToken === safeToken);
    }
  }, [currentCallingToken, safeToken]);

  // Subscribe to clinicalStore and window storage events for real-time reactivity
  useEffect(() => {
    const updateFromStore = () => {
      const item = clinicalStore.getQueue().find(q => q.tokenNumber === safeToken);
      const calling = clinicalStore.getCurrentCallingToken();
      if (item) {
        if (item.assignedChamber) {
          setLiveChamber(item.assignedChamber);
          setLiveDoctor(formatDoctorDisplay(item.assignedDoctorName, item.assignedChamber));
        }
        if (item.tier) {
          setLiveTier(item.tier);
        }
        const isInConsultation = item.status === 'IN_CONSULTATION';
        if (isInConsultation || calling === safeToken) {
          setLiveCalling(true);
        } else if (calling !== null && calling !== safeToken) {
          setLiveCalling(false);
        }
      } else if (calling === safeToken) {
        setLiveCalling(true);
      }
    };

    updateFromStore();

    // 1. Subscribe to clinical store events across tabs & cloud
    const unsubscribe = clinicalStore.subscribe((event) => {
      if (event.type === 'PATIENT_CALLED') {
        if (event.payload?.tokenNumber === safeToken) {
          setLiveCalling(true);
          const ch = event.payload.chamber || event.payload.roomNumber;
          if (ch) {
            setLiveChamber(ch);
            setLiveDoctor(formatDoctorDisplay(event.payload.doctorName, ch));
          }
        } else if (event.payload?.tokenNumber && event.payload.tokenNumber !== safeToken) {
          setLiveCalling(false);
        }
      } else if (event.type === 'VITALS_LOGGED') {
        if (event.payload?.tokenNumber === safeToken) {
          if (event.payload.assignedChamber) {
            setLiveChamber(event.payload.assignedChamber);
            setLiveDoctor(formatDoctorDisplay(event.payload.assignedDoctorName, event.payload.assignedChamber));
          }
          if (event.payload.tier) {
            setLiveTier(event.payload.tier);
          }
        }
      } else if (event.type === 'QUEUE_UPDATED') {
        updateFromStore();
      }
    });

    // 2. Storage event listener fallback for cross-window reactivity
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'acumed_live_queue_v1' || e.key === 'acumed_current_calling_token_v1') {
        updateFromStore();
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      unsubscribe();
      window.removeEventListener('storage', handleStorage);
    };
  }, [safeToken]);

  const t = {
    en: {
      eyebrow: 'TOKEN ALLOCATED • DISTRICT HOSPITAL KENDRAPARA',
      title: 'You are registered & in queue!',
      subtitle: `Token #${safeToken} assigned to ${patientName}. Please wait in the OPD lounge.`,
      offlineBadge: 'Offline-ready • token stored safely on phone',
      tokenLabel: 'YOUR OPD TOKEN NUMBER',
      dept: 'General Medicine OPD • Counter 3',
      doctor: 'Dr. Debi Prasad Jena, MD (Attending Physician)',
      tierRed: 'Priority Red • Immediate Medical Care',
      tierOrange: 'Orange • Very Urgent Priority',
      tierYellow: 'Yellow • Priority Consultation',
      tierGreen: 'Green • Standard OPD Care',
      waitEstimateLabel: 'Estimated wait time',
      waitEstimateTime: `About ${estimatedWaitMinutes} minutes`,
      queuePosition: 'Queue Position: 3rd in line',
      spokenPrompt: `Token ${tokenFormatted} generated. Estimated wait time is about ${estimatedWaitMinutes} minutes.`,
      notice1: 'Please be seated in the waiting area near your assigned chamber. Your number will be announced.',
      notice2: 'Show this digital token at the nurse counter or doctor desk when called.',
      goHomeBtn: 'Go to Patient Dashboard',
      openWalletBtn: 'View Medical Wallet',
      worsenedBtn: 'Condition worsened? Alert nurse station',
    },
    hi: {
      eyebrow: 'टोकन जारी • जिला अस्पताल केंद्रपाड़ा',
      title: 'पंजीकरण पूर्ण! आप कतार में हैं।',
      subtitle: `${patientName} के लिए टोकन #${safeToken} जारी हुआ। कृपया ओपीडी लाउंज में प्रतीक्षा करें।`,
      offlineBadge: 'ऑफ़लाइन सुरक्षित • टोकन फोन में सहेजा गया',
      tokenLabel: 'आपका ओपीडी टोकन नंबर',
      dept: 'सामान्य चिकित्सा ओपीडी • काउंटर 3',
      doctor: 'डॉ. देबी प्रसाद जेना, एमडी',
      tierRed: 'प्राथमिकता लाल • तत्काल देखभाल',
      tierOrange: 'नारंगी • अति आवश्यक',
      tierYellow: 'पीला • आवश्यक देखभाल',
      tierGreen: 'हरा • सामान्य ओपीडी देखभाल',
      waitEstimateLabel: 'अनुमानित प्रतीक्षा',
      waitEstimateTime: `लगभग ${estimatedWaitMinutes} मिनट`,
      queuePosition: 'कतार में स्थान: 3rd',
      spokenPrompt: `टोकन ${tokenFormatted} जारी हुआ। अनुमानित प्रतीक्षा समय लगभग ${estimatedWaitMinutes} मिनट है।`,
      notice1: 'कृपया आवंटित कक्ष के पास प्रतीक्षा क्षेत्र में बैठें। आपका नंबर पुकारा जाएगा।',
      notice2: 'पुकारे जाने पर यह डिजिटल टोकन नर्स या डॉक्टर को दिखाएं।',
      goHomeBtn: 'मुख्य डैशबोर्ड पर जाएं',
      openWalletBtn: 'स्वास्थ्य वॉलेट देखें',
      worsenedBtn: 'हालत बिगड़ी? नर्स को बताएं',
    },
    or: {
      eyebrow: 'ଟୋକନ୍ ପ୍ରଦାନ • ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ କେନ୍ଦ୍ରାପଡ଼ା',
      title: 'ପଞ୍ଜୀକରଣ ସଫଳ! ଆପଣ ଧାଡ଼ିରେ ଅଛନ୍ତି।',
      subtitle: `${patientName}ଙ୍କ ପାଇଁ ଟୋକନ୍ #${safeToken} ପ୍ରଦାନ କରାଗଲା।`,
      offlineBadge: 'ଅଫଲାଇନ୍ ସୁରକ୍ଷିତ • ଟୋକନ୍ ଫୋନରେ ରହିଛି',
      tokenLabel: 'ଆପଣଙ୍କ ଓପିଡି ଟୋକନ୍ ନମ୍ବର',
      dept: 'ଜେନେରାଲ୍ ମେଡିସିନ୍ ଓପିଡି • କାଉଣ୍ଟର ୩',
      doctor: 'ଡାକ୍ତର ଦେବୀ ପ୍ରସାଦ ଜେନା, ଏମଡି',
      tierRed: 'ନାଲି • ତୁରନ୍ତ ଡାକ୍ତରୀ ଚିକିତ୍ସା',
      tierOrange: 'କମଳା • ଅତି ଜରୁରୀ ଯତ୍ନ',
      tierYellow: 'ହଳଦିଆ • ପ୍ରାଥମିକତା ପରାମର୍ଶ',
      tierGreen: 'ସବୁଜ • ସାଧାରଣ ଓପିଡି ଯତ୍ନ',
      waitEstimateLabel: 'ଅନୁମାନିକ ଅପେକ୍ଷା ସମୟ',
      waitEstimateTime: `ପ୍ରାୟ ${estimatedWaitMinutes} ମିନିଟ୍`,
      queuePosition: 'ଧାଡ଼ିରେ ସ୍ଥାନ: ୩ୟ',
      spokenPrompt: `ଟୋକନ୍ ${tokenFormatted} ପ୍ରଦାନ କରାଗଲା। ଅପେକ୍ଷା ସମୟ ପ୍ରାୟ ${estimatedWaitMinutes} ମିନିଟ୍।`,
      notice1: 'ଆପଣଙ୍କୁ ଦିଆଯାଇଥିବା ଚାମ୍ବର ସାମ୍ନାରେ ବସନ୍ତୁ। ଆପଣଙ୍କ ଟୋକନ୍ ଡକାଗଲେ ଡାକ୍ତରଙ୍କ ପାଖକୁ ଯାଆନ୍ତୁ।',
      notice2: 'ଡାକିବା ସମୟରେ ଏହି ଡିଜିଟାଲ୍ ଟୋକନ୍ କାର୍ଡ ନର୍ସଙ୍କୁ ଦେଖାନ୍ତୁ।',
      goHomeBtn: 'ମୁଖ୍ୟ ଡ୍ୟାସବୋର୍ଡକୁ ଯାଆନ୍ତୁ',
      openWalletBtn: 'ମେଡିକାଲ୍ ୱାଲେଟ୍ ଦେଖନ୍ତୁ',
      worsenedBtn: 'ଅଧିକ ଅସୁବିଧା ହେଲା କି? ନର୍ସଙ୍କୁ ଜଣାନ୍ତୁ',
    },
  }[language];

  const tierBadgeStyle =
    liveTier === 'RED'
      ? 'bg-red-500 text-white'
      : liveTier === 'ORANGE'
      ? 'bg-amber-500 text-white'
      : liveTier === 'YELLOW'
      ? 'bg-yellow-400 text-slate-900'
      : 'bg-emerald-600 text-white';

  const tierText =
    liveTier === 'RED'
      ? t.tierRed
      : liveTier === 'ORANGE'
      ? t.tierOrange
      : liveTier === 'YELLOW'
      ? t.tierYellow
      : t.tierGreen;

  return (
    <div className="flex flex-col justify-between flex-1 py-1 space-y-4">
      <div className="space-y-3">
        {/* Header & Eyebrow */}
        <div>
          <span className="text-[11px] font-bold tracking-wider text-[#2878C7] uppercase block mb-1">
            {t.eyebrow}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#172B45] leading-tight">
            {t.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] font-medium mt-1">
            {t.subtitle}
          </p>
        </div>

        {/* Offline Ready Badge & Live Chamber Badge */}
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[11px] font-bold text-[#15803D]">
            <WifiOff size={13} />
            <span>{t.offlineBadge}</span>
          </div>
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-bold ${
            liveChamber.includes('Chamber 1')
              ? 'bg-red-50 border-red-200 text-red-800'
              : liveChamber.includes('Chamber 2')
              ? 'bg-amber-50 border-amber-200 text-amber-800'
              : liveChamber.includes('Chamber 4')
              ? 'bg-purple-50 border-purple-200 text-purple-800'
              : 'bg-blue-50 border-blue-200 text-blue-800'
          }`}>
            <Stethoscope size={13} />
            <span>{formatChamberDisplay(liveChamber)}</span>
          </div>
        </div>

        {/* Live Calling Alert (When Doctor presses "Call Patient" button) */}
        {liveCalling && (
          <div className="p-4 rounded-2xl bg-amber-500 text-white animate-bounce shadow-xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0 text-xl font-bold">
              🔔
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-amber-100">
                Doctor Calling Now!
              </p>
              <p className="text-base font-black">
                Please proceed inside {formatChamberDisplay(liveChamber)} ({liveDoctor})
              </p>
            </div>
          </div>
        )}

        {/* Modern Kendrapara Token Display Card */}
        <div className="p-5 rounded-3xl bg-gradient-to-br from-[#2878C7] to-[#1C64B0] text-white shadow-lg shadow-blue-500/25 space-y-3 text-center relative overflow-hidden">
          {/* Subtle Hospital artwork watermark in background */}
          <div className="absolute right-3 top-3 opacity-10 pointer-events-none">
            <Stethoscope size={90} />
          </div>

          <div>
            <p className="text-[11px] font-bold tracking-widest text-blue-100 uppercase">
              {t.tokenLabel}
            </p>
            <div className="text-[44px] sm:text-[48px] font-black tracking-tight my-1 font-mono text-white leading-none">
              Token #{safeToken}
            </div>
            <p className="text-xs text-blue-100 font-semibold mt-1">
              {tokenFormatted} • {formatChamberDisplay(liveChamber)}
            </p>
            <p className="text-[11px] text-blue-200 font-medium">
              Attending: {liveDoctor}
            </p>
          </div>

          {/* Priority Tier Pill */}
          <div className="inline-block px-3 py-1 rounded-full text-xs font-black shadow-xs">
            <span className={`px-2.5 py-0.5 rounded-full ${tierBadgeStyle}`}>
              {tierText}
            </span>
          </div>

          {/* Wait Time & Queue Position Metrics */}
          <div className="pt-3 border-t border-white/20 flex items-center justify-around text-xs text-blue-100 font-medium">
            <div className="flex items-center gap-1.5">
              <Clock size={15} />
              <span>{t.waitEstimateTime}</span>
            </div>
            <div className="w-1 h-3 bg-white/30 rounded-full" />
            <div className="flex items-center gap-1.5">
              <ListOrdered size={15} />
              <span className="font-bold text-white">{t.queuePosition}</span>
            </div>
          </div>
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          text={t.spokenPrompt}
          language={language}
          label={
            language === 'or'
              ? 'ଟୋକନ୍ ଘୋଷଣା ଶୁଣନ୍ତୁ'
              : language === 'hi'
              ? 'टोकन घोषणा सुनें'
              : 'Listen to token announcement'
          }
        />

        {/* Clinical Notice Cards */}
        <div className="space-y-2">
          <div className="p-3.5 rounded-2xl bg-white border border-[#E4EAF2] flex items-start gap-2.5 shadow-2xs">
            <ListOrdered size={18} className="text-[#2878C7] shrink-0 mt-0.5" />
            <p className="text-xs text-[#172B45] font-medium leading-relaxed">
              {t.notice1}
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-[#E4EAF2] flex items-start gap-2.5 shadow-2xs">
            <ShieldCheck size={18} className="text-[#299764] shrink-0 mt-0.5" />
            <p className="text-xs text-[#64748B] font-medium leading-relaxed">
              {t.notice2}
            </p>
          </div>
        </div>
      </div>

      {/* Primary Actions */}
      <div className="space-y-2 pt-2">
        {/* Go to Patient Dashboard Button (Returns to newly redesigned Home Companion) */}
        <button
          type="button"
          onClick={onGoHome}
          className="w-full py-4 px-6 rounded-2xl bg-[#2878C7] hover:bg-[#1F67B5] active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2.5 transition-all cursor-pointer"
        >
          <Home size={18} />
          <span>{t.goHomeBtn}</span>
          <ArrowRight size={18} />
        </button>

        {/* View Medical Wallet Button */}
        {onOpenWallet && (
          <button
            type="button"
            onClick={onOpenWallet}
            className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-slate-50 border border-[#E4EAF2] text-[#172B45] font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs"
          >
            <Wallet size={16} className="text-[#2878C7]" />
            <span>{t.openWalletBtn}</span>
          </button>
        )}

        {/* Deterioration Alert Button */}
        {onConditionDeteriorated && (
          <button
            type="button"
            onClick={onConditionDeteriorated}
            className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-red-50 border border-red-200 text-[#D9534F] font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <AlertCircle size={15} />
            <span>{t.worsenedBtn}</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default PatientQueueStatus;

