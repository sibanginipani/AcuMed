/**
 * ==============================================================================
 * AcuMed Patient Daily Health Companion & Hospital Gateway
 * File: src/components/patient/PatientHomeCompanion.tsx
 * 
 * Purpose:
 * Serves as the primary everyday screen on the patient's smartphone.
 * Prioritizes:
 *  1. "Take Medicine" daily schedule with check-off actions
 *  2. "Health Stats": Blood pressure (BP), Diabetes (blood glucose), SpO2, Heart rate
 *  3. Past prescriptions & doctor consultation summary
 *  4. Prominent bottom '+' (Plus) action to check in / register at hospital for a new visit or emergency
 * ==============================================================================
 */

import React, { useState } from 'react';
import { Language, PatientProfile } from '../../types';
import { 
  HeartPulse, 
  Pill, 
  Plus, 
  Sun, 
  Moon, 
  Coffee, 
  Activity, 
  Droplet, 
  CheckCircle2, 
  Circle, 
  Volume2, 
  FileText, 
  ChevronRight, 
  ShieldAlert, 
  Calendar,
  Sparkles,
  TrendingUp,
  X
} from 'lucide-react';

interface PatientHomeCompanionProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  patient: Partial<PatientProfile>;
  onStartHospitalVisit: (isEmergency?: boolean) => void;
  onOpenWallet: () => void;
}

interface MedicationItem {
  id: string;
  name: string;
  dosage: string;
  timing: 'MORNING' | 'AFTERNOON' | 'NIGHT';
  instruction: string;
  taken: boolean;
  takenTime?: string;
}

export const PatientHomeCompanion: React.FC<PatientHomeCompanionProps> = ({
  language,
  onLanguageChange,
  patient,
  onStartHospitalVisit,
  onOpenWallet,
}) => {
  // Action sheet state for '+' button
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [showAddStatsModal, setShowAddStatsModal] = useState(false);

  // Health Stats State (BP, Sugar, SpO2, Pulse)
  const [bpSystolic, setBpSystolic] = useState(128);
  const [bpDiastolic, setBpDiastolic] = useState(82);
  const [bloodSugar, setBloodSugar] = useState(142);
  const [spo2, setSpo2] = useState(98);
  const [pulse, setPulse] = useState(74);

  // New readings modal state
  const [inputBpSys, setInputBpSys] = useState('128');
  const [inputBpDia, setInputBpDia] = useState('82');
  const [inputSugar, setInputSugar] = useState('142');

  // Daily Medicines State
  const [medications, setMedications] = useState<MedicationItem[]>([
    {
      id: 'm1',
      name: 'Metformin 500mg',
      dosage: '1 tablet',
      timing: 'MORNING',
      instruction: language === 'or' ? 'ସକାଳେ ଖାଇବା ସହିତ (ମଧୁମେହ ନିୟନ୍ତ୍ରଣ)' : language === 'hi' ? 'सुबह नाश्ते के साथ (शुगर नियंत्रण)' : 'Morning with breakfast (Blood sugar)',
      taken: true,
      takenTime: '08:30 AM',
    },
    {
      id: 'm2',
      name: 'Vitamin D3 & B12',
      dosage: '1 capsule',
      timing: 'AFTERNOON',
      instruction: language === 'or' ? 'ମଧ୍ୟାହ୍ନ ଭୋଜନ ପରେ' : language === 'hi' ? 'दोपहर भोजन के बाद' : 'After lunch',
      taken: false,
    },
    {
      id: 'm3',
      name: 'Telmisartan 40mg',
      dosage: '1 tablet',
      timing: 'NIGHT',
      instruction: language === 'or' ? 'ରାତିରେ ଖାଇବା ପରେ (ରକ୍ତଚାପ ନିୟନ୍ତ୍ରଣ)' : language === 'hi' ? 'रात भोजन के बाद (बीपी नियंत्रण)' : 'Night after dinner (Blood pressure)',
      taken: false,
    },
  ]);

  const toggleMedication = (id: string) => {
    setMedications((prev) =>
      prev.map((med) => {
        if (med.id === id) {
          const nextTaken = !med.taken;
          return {
            ...med,
            taken: nextTaken,
            takenTime: nextTaken ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : undefined,
          };
        }
        return med;
      })
    );
  };

  const handleSaveNewStats = (e: React.FormEvent) => {
    e.preventDefault();
    const sys = parseInt(inputBpSys, 10);
    const dia = parseInt(inputBpDia, 10);
    const sugar = parseInt(inputSugar, 10);
    if (!isNaN(sys)) setBpSystolic(sys);
    if (!isNaN(dia)) setBpDiastolic(dia);
    if (!isNaN(sugar)) setBloodSugar(sugar);
    setShowAddStatsModal(false);
  };

  const takenCount = medications.filter((m) => m.taken).length;
  const totalCount = medications.length;

  const t = {
    en: {
      appName: 'AcuMed Health Companion',
      greeting: `Hello, ${patient.fullName || 'Anil Pradhan'}`,
      abhaId: 'ABHA: 91-4820-1928-3012',
      tokenNote: 'Token #24 • General Medicine',
      voiceSummary: 'Listen to today’s health summary',
      
      // Medicine section
      medHeader: 'Take Medicine Today',
      medProgress: `${takenCount} of ${totalCount} taken`,
      medStreak: '🔥 6-day adherence streak',
      morning: 'Morning',
      afternoon: 'Afternoon',
      night: 'Night',
      markTaken: 'Take Now',
      completed: 'Taken',

      // Health Stats section
      statsHeader: 'My Health Stats',
      statsSub: 'Monitored with OPD care team',
      logNewStats: '+ Log Reading',
      bpTitle: 'Blood Pressure',
      bpUnit: 'mmHg',
      bpStatus: bpSystolic < 130 ? 'Normal' : 'Elevated',
      bpNote: 'Yesterday at clinic',
      
      sugarTitle: 'Blood Sugar (GRBS)',
      sugarUnit: 'mg/dL',
      sugarStatus: bloodSugar <= 140 ? 'Under Control' : 'Check with doctor',
      sugarNote: 'Fasting / Post-prandial',
      
      spo2Title: 'Oxygen (SpO₂)',
      pulseTitle: 'Pulse',
      
      // Consult card
      lastConsultTitle: 'Recent OPD Consultation',
      doctorName: 'Dr. Debi Prasad Jena, MD',
      deptName: 'General Medicine • OPD Counter 3',
      viewRx: 'View Active Prescription & Wallet',

      // Bottom bar
      navHome: 'Home',
      navAddVisit: 'Hospital Visit',
      navWallet: 'Records',

      // Modal
      modalTitle: 'Hospital Visit & Check-In',
      modalSub: 'Are you visiting the hospital today?',
      opdOptionTitle: 'Regular OPD Visit / Check-In',
      opdOptionDesc: 'Doctor consultation, routine check-up, new symptoms, or follow-up.',
      emergencyOptionTitle: 'Emergency Triage Check-In',
      emergencyOptionDesc: 'Severe chest pain, breathlessness, heavy bleeding, or accident.',
      cancel: 'Cancel',

      // Stats Modal
      addStatsTitle: 'Record Today’s Health Stats',
      save: 'Save Reading',
    },
    hi: {
      appName: 'एक्यूमेड हेल्थ साथी',
      greeting: `नमस्ते, ${patient.fullName || 'अनिल प्रधान'}`,
      abhaId: 'आभा: 91-4820-1928-3012',
      tokenNote: 'टोकन #24 • सामान्य चिकित्सा',
      voiceSummary: 'आज की स्वास्थ्य दिनचर्या सुनें',

      medHeader: 'आज की दवाएं',
      medProgress: `${totalCount} में से ${takenCount} ली गईं`,
      medStreak: '🔥 लगातार 6 दिन का नियम',
      morning: 'सुबह',
      afternoon: 'दोपहर',
      night: 'रात',
      markTaken: 'दवा लें',
      completed: 'ली जा चुकी',

      statsHeader: 'मेरा स्वास्थ्य रिकॉर्ड',
      statsSub: 'अस्पताल रिकॉर्ड से जुड़ा',
      logNewStats: '+ नया माप जोड़ें',
      bpTitle: 'रक्तचाप (बीपी)',
      bpUnit: 'mmHg',
      bpStatus: bpSystolic < 130 ? 'सामान्य' : 'बढ़ा हुआ',
      bpNote: 'कल ओपीडी में मापा गया',

      sugarTitle: 'ब्लड शुगर (मधुमेह)',
      sugarUnit: 'mg/dL',
      sugarStatus: bloodSugar <= 140 ? 'नियंत्रित' : 'डॉक्टर से परामर्श लें',
      sugarNote: 'खाली पेट / भोजन उपरांत',

      spo2Title: 'ऑक्सीजन (SpO₂)',
      pulseTitle: 'नाड़ी गति (Pulse)',

      lastConsultTitle: 'पिछली डॉक्टर मुलाकात',
      doctorName: 'डॉ. देबी प्रसाद जेना, एमडी',
      deptName: 'सामान्य चिकित्सा • ओपीडी कक्ष 3',
      viewRx: 'सक्रिय पर्चा और वॉलेट देखें',

      navHome: 'होम',
      navAddVisit: 'अस्पताल विज़िट',
      navWallet: 'दस्तावेज़',

      modalTitle: 'अस्पताल विज़िट और चेक-इन',
      modalSub: 'क्या आप आज अस्पताल जा रहे हैं?',
      opdOptionTitle: 'सामान्य ओपीडी विज़िट / चेक-इन',
      opdOptionDesc: 'डॉक्टर से परामर्श, सामान्य जांच, नए लक्षण या पुरानी बीमारी।',
      emergencyOptionTitle: 'आपातकालीन (इमरजेंसी) चेक-इन',
      emergencyOptionDesc: 'सीने में तेज़ दर्द, सांस लेने में तकलीफ़, अत्यधिक रक्तस्राव या दुर्घटना।',
      cancel: 'रद्द करें',

      addStatsTitle: 'आज का बीपी व शुगर दर्ज करें',
      save: 'सुरक्षित करें',
    },
    or: {
      appName: 'ଏକ୍ୟୁମେଡ୍ ସ୍ୱାସ୍ଥ୍ୟ ସାଥୀ',
      greeting: `ନମସ୍କାର, ${patient.fullName || 'ଅନିଲ ପ୍ରଧାନ'}`,
      abhaId: 'ଆଭା: 91-4820-1928-3012',
      tokenNote: 'ଟୋକନ୍ #୨୪ • ଜେନେରାଲ୍ ମେଡିସିନ୍',
      voiceSummary: 'ଆଜିର ସ୍ୱାସ୍ଥ୍ୟ ସାରାଂଶ ଶୁଣନ୍ତୁ',

      medHeader: 'ଆଜି ଖାଇବାକୁ ଥିବା ଔଷଧ',
      medProgress: `${totalCount}ଟିରୁ ${takenCount}ଟି ଖିଆସରିଛି`,
      medStreak: '🔥 କ୍ରମାଗତ ୬ ଦିନ ନିୟମିତ',
      morning: 'ସକାଳେ',
      afternoon: 'ମଧ୍ୟାହ୍ନ',
      night: 'ରାତିରେ',
      markTaken: 'ଏବେ ଖାଆନ୍ତୁ',
      completed: 'ଖିଆସରିଛି',

      statsHeader: 'ମୋର ସ୍ୱାସ୍ଥ୍ୟ ତଥ୍ୟ',
      statsSub: 'ଡାକ୍ତରଖାନା ଯାଞ୍ଚ ଅନୁଯାୟୀ',
      logNewStats: '+ ନୂଆ ମାପ ଲେଖନ୍ତୁ',
      bpTitle: 'ରକ୍ତଚାପ (ବିପି)',
      bpUnit: 'mmHg',
      bpStatus: bpSystolic < 130 ? 'ସ୍ୱାଭାବିକ' : 'ଅଧିକ ଅଛି',
      bpNote: 'ଗତକାଲି ଓପିଡିରେ ମପାଯାଇଛି',

      sugarTitle: 'ରକ୍ତ ଶର୍କରା (ଡାଇବେଟିସ୍)',
      sugarUnit: 'mg/dL',
      sugarStatus: bloodSugar <= 140 ? 'ନିୟନ୍ତ୍ରଣରେ ଅଛି' : 'ଡାକ୍ତରଙ୍କ ପରାମର୍ଶ ନିଅନ୍ତୁ',
      sugarNote: 'ଖାଲି ପେଟ / ଖାଇବା ପରେ',

      spo2Title: 'ଅମ୍ଳଜାନ (SpO₂)',
      pulseTitle: 'ନାଡ଼ି ସ୍ପନ୍ଦନ (Pulse)',

      lastConsultTitle: 'ନିକଟତମ ଡାକ୍ତରୀ ପରାମର୍ଶ',
      doctorName: 'ଡାକ୍ତର ଦେବୀ ପ୍ରସାଦ ଜେନା, ଏମଡି',
      deptName: 'ଜେନେରାଲ୍ ମେଡିସିନ୍ • ଓପିଡି କାଉଣ୍ଟର ୩',
      viewRx: 'ସକ୍ରିୟ ପ୍ରେସକ୍ରିପସନ୍ ଓ ୱାଲେଟ୍ ଦେଖନ୍ତୁ',

      navHome: 'ହୋମ୍',
      navAddVisit: 'ଡାକ୍ତରଖାନା ଭିଜିଟ୍',
      navWallet: 'ୱାଲେଟ୍',

      modalTitle: 'ଡାକ୍ତରଖାନା ଭିଜିଟ୍ ଓ ପଞ୍ଜୀକରଣ',
      modalSub: 'ଆପଣ ଆଜି ଡାକ୍ତରଖାନାକୁ ଆସିଛନ୍ତି କି?',
      opdOptionTitle: 'ସାଧାରଣ ଓପିଡି ପରାମର୍ଶ / ଚେକ୍-ଇନ୍',
      opdOptionDesc: 'ଡାକ୍ତର ଦେଖାଇବା, ନିୟମିତ ଯାଞ୍ଚ ବା ନୂଆ ରୋଗର ଲକ୍ଷଣ ପାଇଁ ଟୋକନ୍ ନିଅନ୍ତୁ।',
      emergencyOptionTitle: 'ଜରୁରୀକାଳୀନ (ଇମରଜେନ୍ସି) ଚେକ୍-ଇନ୍',
      emergencyOptionDesc: 'ଛାତିରେ ଅତ୍ୟଧିକ ଯନ୍ତ୍ରଣା, ନିଶ୍ୱାସ କଷ୍ଟ, ରକ୍ତସ୍ରାବ ବା ଦୁର୍ଘଟଣା।',
      cancel: 'ଫେରିଯାଆନ୍ତୁ',

      addStatsTitle: 'ଆଜିର ବିପି ଓ ଶୁଗାର ତଥ୍ୟ ଯୋଡ଼ନ୍ତୁ',
      save: 'ଦାଖଲ କରନ୍ତୁ',
    },
  }[language];

  const handleSpeakOverview = () => {
    if ('speechSynthesis' in window) {
      const speechText = `${t.greeting}. ${t.medHeader}: ${t.medProgress}. ${t.bpTitle}: ${bpSystolic} by ${bpDiastolic}. ${t.sugarTitle}: ${bloodSugar}.`;
      const utterance = new SpeechSynthesisUtterance(speechText);
      utterance.lang = language === 'or' ? 'or-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="w-full max-w-[430px] mx-auto bg-[#F8F9FA] min-h-[890px] flex flex-col justify-between rounded-[48px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.12),0_0_0_1px_rgba(0,0,0,0.06)] ring-8 ring-slate-900/5 overflow-hidden relative font-sans select-none transition-all">
      
      {/* Sleek Apple Dynamic Island Capsule */}
      <div className="pt-3 pb-1 flex justify-center shrink-0">
        <div className="w-28 h-6 bg-black/90 rounded-full flex items-center justify-between px-2.5 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500/80 animate-pulse" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#1c1c1e] ring-1 ring-white/10" />
        </div>
      </div>

      {/* Scrollable Content Container */}
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-4 pb-24">
        
        {/* Top Header Card */}
        <div className="bg-gradient-to-br from-[#203B38] to-[#172D2B] text-white p-4.5 rounded-3xl shadow-[0_8px_24px_-4px_rgba(32,59,56,0.3)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
              {t.appName}
            </span>
            {/* Language Switcher */}
            <div className="flex items-center gap-1 bg-white/10 rounded-full p-0.5 text-[11px] font-bold">
              {(['or', 'hi', 'en'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onLanguageChange(lang)}
                  className={`px-2 py-0.5 rounded-full transition-all ${
                    language === lang ? 'bg-white text-[#203B38] shadow-xs' : 'text-teal-200 hover:text-white'
                  }`}
                >
                  {lang === 'or' ? 'ଓଡ଼ିଆ' : lang === 'hi' ? 'हिंदी' : 'EN'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-xl font-black text-white tracking-tight">
                {t.greeting}
              </h1>
              <p className="text-xs text-teal-200 font-mono mt-0.5">
                {t.abhaId}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSpeakOverview}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 flex items-center justify-center text-teal-200 transition-all border border-white/10"
              title={t.voiceSummary}
            >
              <Volume2 size={18} />
            </button>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-teal-800/80 text-[11px] text-teal-300 font-medium">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {t.tokenNote}
            </span>
            <span>{t.medStreak}</span>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* SECTION 1: TAKE MEDICINE TODAY (Priority #1)                          */}
        {/* ==================================================================== */}
        <div className="bg-white p-4 rounded-3xl border border-[#DCE5DE] shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-teal-50 text-[#28665C] flex items-center justify-center">
                <Pill size={18} />
              </div>
              <div>
                <h2 className="text-sm font-black text-[#203B38]">
                  {t.medHeader}
                </h2>
                <p className="text-[11px] text-[#657671] font-semibold">
                  {t.medProgress}
                </p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-20 bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200">
              <div 
                className="bg-[#28665C] h-full transition-all duration-300 rounded-full"
                style={{ width: `${(takenCount / totalCount) * 100}%` }}
              />
            </div>
          </div>

          {/* Medication Cards List */}
          <div className="space-y-2 pt-1">
            {medications.map((med) => {
              const isMorning = med.timing === 'MORNING';
              const isAfternoon = med.timing === 'AFTERNOON';

              return (
                <div
                  key={med.id}
                  onClick={() => toggleMedication(med.id)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    med.taken
                      ? 'bg-[#F2F7F4] border-emerald-200'
                      : 'bg-[#FDFDFD] border-slate-200 hover:border-teal-400'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isMorning
                          ? 'bg-amber-100 text-amber-700'
                          : isAfternoon
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-indigo-100 text-indigo-700'
                      }`}
                    >
                      {isMorning ? <Sun size={18} /> : isAfternoon ? <Coffee size={18} /> : <Moon size={18} />}
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[#203B38]">
                          {med.name}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600 font-mono font-medium">
                          {med.dosage}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#657671] mt-0.5 line-clamp-1 font-medium">
                        {med.instruction}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center">
                    {med.taken ? (
                      <div className="flex items-center gap-1 text-emerald-700 text-xs font-bold bg-emerald-100/80 px-2 py-1 rounded-full">
                        <CheckCircle2 size={15} />
                        <span className="text-[10px]">{t.completed}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-teal-800 text-xs font-bold bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200 hover:bg-teal-100">
                        <Circle size={14} />
                        <span className="text-[10px]">{t.markTaken}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ==================================================================== */}
        {/* SECTION 2: HEALTH STATS (BP, DIABETES, SPO2, PULSE)                  */}
        {/* ==================================================================== */}
        <div className="bg-white p-4 rounded-3xl border border-[#DCE5DE] shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <HeartPulse size={18} />
              </div>
              <div>
                <h2 className="text-sm font-black text-[#203B38]">
                  {t.statsHeader}
                </h2>
                <p className="text-[11px] text-[#657671] font-semibold">
                  {t.statsSub}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowAddStatsModal(true)}
              className="text-[11px] font-bold text-[#28665C] hover:underline flex items-center gap-0.5 bg-teal-50 px-2 py-1 rounded-full border border-teal-100"
            >
              {t.logNewStats}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            {/* Blood Pressure Card */}
            <div className="p-3 bg-[#F8FAF9] rounded-2xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#657671] uppercase tracking-wider flex items-center gap-1">
                  <Activity size={13} className="text-rose-500" />
                  {t.bpTitle}
                </span>
                <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-bold">
                  {t.bpStatus}
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-[#203B38] font-mono">
                  {bpSystolic}/{bpDiastolic}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {t.bpUnit}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium">
                {t.bpNote}
              </p>
            </div>

            {/* Diabetes / Blood Sugar Card */}
            <div className="p-3 bg-[#F8FAF9] rounded-2xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#657671] uppercase tracking-wider flex items-center gap-1">
                  <Droplet size={13} className="text-blue-500" />
                  {t.sugarTitle}
                </span>
                <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-bold">
                  {t.sugarStatus}
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-[#203B38] font-mono">
                  {bloodSugar}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {t.sugarUnit}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium">
                {t.sugarNote}
              </p>
            </div>

            {/* SpO2 */}
            <div className="p-2.5 bg-[#F8FAF9] rounded-2xl border border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-[#657671] uppercase">
                  {t.spo2Title}
                </span>
                <p className="text-lg font-black text-[#203B38] font-mono mt-0.5">
                  {spo2}%
                </p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                98% SpO₂
              </span>
            </div>

            {/* Pulse */}
            <div className="p-2.5 bg-[#F8FAF9] rounded-2xl border border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-[#657671] uppercase">
                  {t.pulseTitle}
                </span>
                <p className="text-lg font-black text-[#203B38] font-mono mt-0.5">
                  {pulse} <span className="text-[10px] font-sans font-normal text-slate-500">bpm</span>
                </p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Steady
              </span>
            </div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* SECTION 3: RECENT CONSULTATION & WALLET GATEWAY                      */}
        {/* ==================================================================== */}
        <div 
          onClick={onOpenWallet}
          className="p-4 bg-white rounded-3xl border border-[#DCE5DE] shadow-xs cursor-pointer hover:border-teal-400 transition-all space-y-2 group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#657671]">
              {t.lastConsultTitle}
            </span>
            <ChevronRight size={16} className="text-[#657671] group-hover:translate-x-0.5 transition-transform" />
          </div>

          <p className="text-sm font-bold text-[#203B38]">
            {t.doctorName}
          </p>
          <p className="text-xs text-[#657671] font-medium">
            {t.deptName}
          </p>

          <div className="pt-1 flex items-center gap-1.5 text-xs font-bold text-[#28665C]">
            <FileText size={14} />
            <span>{t.viewRx}</span>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* BOTTOM ACTION BAR WITH PROMINENT '+' (PLUS) HOSPITAL VISIT GATEWAY   */}
      {/* ==================================================================== */}
      <div className="w-full bg-white/95 backdrop-blur-md border-t border-[#DCE5DE] px-6 py-2.5 flex items-center justify-between shadow-lg relative z-20">
        
        {/* 1. Home Tab */}
        <button
          type="button"
          className="flex flex-col items-center gap-1 text-[#28665C] font-bold text-[11px]"
        >
          <Sparkles size={20} />
          <span>{t.navHome}</span>
        </button>

        {/* 2. Elevated Center '+' Action Button */}
        <div className="relative -top-5 flex flex-col items-center">
          <button
            type="button"
            onClick={() => setShowVisitModal(true)}
            className="w-14 h-14 rounded-full bg-[#28665C] hover:bg-[#20524a] active:scale-95 text-white flex items-center justify-center shadow-xl shadow-teal-900/30 border-4 border-[#F6F7F3] transition-all group"
            title={t.navAddVisit}
          >
            <Plus size={28} className="stroke-[2.8] group-hover:rotate-90 transition-transform duration-300" />
          </button>
          <span className="text-[10px] font-black text-[#203B38] mt-0.5 tracking-tight">
            {t.navAddVisit}
          </span>
        </div>

        {/* 3. Records / Wallet Tab */}
        <button
          type="button"
          onClick={onOpenWallet}
          className="flex flex-col items-center gap-1 text-[#657671] hover:text-[#28665C] font-bold text-[11px] transition-colors"
        >
          <FileText size={20} />
          <span>{t.navWallet}</span>
        </button>
      </div>

      {/* ==================================================================== */}
      {/* ACTION SHEET MODAL: CHOOSE OPD VISIT VS EMERGENCY TRIAGE            */}
      {/* ==================================================================== */}
      {showVisitModal && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs z-50 flex flex-col justify-end p-3 animate-fadeIn">
          <div className="bg-white rounded-3xl p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-base font-black text-[#203B38]">
                  {t.modalTitle}
                </h3>
                <p className="text-xs text-[#657671] font-medium">
                  {t.modalSub}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowVisitModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            {/* Option A: Regular OPD Visit / Check-In */}
            <button
              type="button"
              onClick={() => {
                setShowVisitModal(false);
                onStartHospitalVisit(false);
              }}
              className="w-full text-left p-4 rounded-2xl bg-[#F6F7F3] hover:bg-[#E7F0E9] border border-[#DCE5DE] transition-all flex items-start gap-3.5 group"
            >
              <div className="w-10 h-10 rounded-xl bg-teal-100 text-[#28665C] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Calendar size={22} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-[#203B38]">
                  {t.opdOptionTitle}
                </p>
                <p className="text-xs text-[#657671] mt-0.5 leading-snug">
                  {t.opdOptionDesc}
                </p>
              </div>
              <ChevronRight size={18} className="text-slate-400 group-hover:text-[#28665C] group-hover:translate-x-0.5 transition-all mt-1" />
            </button>

            {/* Option B: Emergency Triage Check-In */}
            <button
              type="button"
              onClick={() => {
                setShowVisitModal(false);
                onStartHospitalVisit(true);
              }}
              className="w-full text-left p-4 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-all flex items-start gap-3.5 group"
            >
              <div className="w-10 h-10 rounded-xl bg-rose-200 text-rose-800 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <ShieldAlert size={22} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-black text-rose-900">
                    {t.emergencyOptionTitle}
                  </p>
                  <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[9px] font-bold">
                    RED
                  </span>
                </div>
                <p className="text-xs text-rose-700 mt-0.5 leading-snug">
                  {t.emergencyOptionDesc}
                </p>
              </div>
              <ChevronRight size={18} className="text-rose-500 group-hover:translate-x-0.5 transition-all mt-1" />
            </button>

            <button
              type="button"
              onClick={() => setShowVisitModal(false)}
              className="w-full h-11 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-xs text-slate-700"
            >
              {t.cancel}
            </button>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: ADD/UPDATE BLOOD PRESSURE & BLOOD SUGAR READINGS             */}
      {/* ==================================================================== */}
      {showAddStatsModal && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs z-50 flex flex-col justify-end p-3 animate-fadeIn">
          <form onSubmit={handleSaveNewStats} className="bg-white rounded-3xl p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-base font-black text-[#203B38]">
                {t.addStatsTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddStatsModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {t.bpTitle} (Systolic / Diastolic mmHg)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={inputBpSys}
                    onChange={(e) => setInputBpSys(e.target.value)}
                    className="w-1/2 h-11 px-3 rounded-xl border border-slate-300 font-mono text-sm font-bold text-center"
                    placeholder="120"
                    required
                  />
                  <span className="font-bold text-slate-400">/</span>
                  <input
                    type="number"
                    value={inputBpDia}
                    onChange={(e) => setInputBpDia(e.target.value)}
                    className="w-1/2 h-11 px-3 rounded-xl border border-slate-300 font-mono text-sm font-bold text-center"
                    placeholder="80"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {t.sugarTitle} (mg/dL)
                </label>
                <input
                  type="number"
                  value={inputSugar}
                  onChange={(e) => setInputSugar(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 font-mono text-sm font-bold text-center"
                  placeholder="140"
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddStatsModal(false)}
                className="w-1/2 h-11 rounded-xl bg-slate-100 font-bold text-xs text-slate-700"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="w-1/2 h-11 rounded-xl bg-[#28665C] hover:bg-[#20524a] text-white font-bold text-xs"
              >
                {t.save}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};
