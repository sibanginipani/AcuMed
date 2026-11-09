import React, { useState } from 'react';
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
  Home
} from 'lucide-react';

interface PatientWalletProps {
  language: Language;
  patient?: Partial<PatientProfile>;
  onBack: () => void;
}

/**
 * Screen: Modern AcuMed Medical Wallet (Kendrapara District Hospital Design)
 */
export const PatientWallet: React.FC<PatientWalletProps> = ({
  language,
  patient,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<'PRESCRIPTIONS' | 'LABS' | 'VISITS' | 'RECORDS'>('PRESCRIPTIONS');
  const [morningTaken, setMorningTaken] = useState(true);
  const [afternoonTaken, setAfternoonTaken] = useState(false);
  const [nightTaken, setNightTaken] = useState(false);

  const tokenNumber = patient?.tokenNumber || 24;
  const patientName = patient?.fullName || 'Anil Pradhan';
  const tokenFormatted = `GM-${tokenNumber.toString().padStart(3, '0')}`;

  const t = {
    en: {
      eyebrow: 'MY MEDICAL WALLET • DISTRICT HOSPITAL KENDRAPARA',
      title: 'Digital Health Wallet',
      subtitle: `${patientName} • Token #${tokenNumber} • General Medicine OPD`,
      activeVisitBadge: `Active Token: ${tokenFormatted}`,
      tabPrescriptions: 'Prescriptions',
      tabLabs: 'Lab Reports',
      tabVisits: 'Visit History',
      tabRecords: 'Health Records',
      backToHome: 'Return to Dashboard',
      doctorName: 'Dr. Debi Prasad Jena, MD',
      doctorDept: 'General Medicine OPD Counter 3 • Consultation Active',
      med1Name: 'Metformin Hydrochloride 500mg',
      med1Time: 'Morning • With Breakfast (08:00 AM)',
      med1Ind: 'Blood sugar regulation (Glycomet 500)',
      med2Name: 'Vit D3 & B12 60,000 IU',
      med2Time: 'Afternoon • After Lunch with water (01:30 PM)',
      med2Ind: 'Bone strength & nerve energy (Calcirol 60K)',
      med3Name: 'Telmisartan Tablets 40mg',
      med3Time: 'Night • After Dinner (08:30 PM)',
      med3Ind: 'Blood pressure control (Telma 40)',
      takenStatus: 'Taken',
      markTaken: 'Mark as Taken',
    },
    hi: {
      eyebrow: 'डिजिटल हेल्थ वॉलेट • जिला अस्पताल केंद्रपाड़ा',
      title: 'डिजिटल हेल्थ वॉलेट',
      subtitle: `${patientName} • टोकन #${tokenNumber} • सामान्य चिकित्सा ओपीडी`,
      activeVisitBadge: `सक्रिय टोकन: ${tokenFormatted}`,
      tabPrescriptions: 'दवाइयां',
      tabLabs: 'लैब रिपोर्ट',
      tabVisits: 'विज़िट इतिहास',
      tabRecords: 'स्वास्थ्य रिकॉर्ड',
      backToHome: 'डैशबोर्ड पर वापस जाएं',
      doctorName: 'डॉ. देबी प्रसाद जेना, एमडी',
      doctorDept: 'सामान्य चिकित्सा ओपीडी काउंटर 3 • परामर्श सक्रिय',
      med1Name: 'मेटफॉर्मिन 500mg (ग्लाइकोमेट)',
      med1Time: 'सुबह • नाश्ते के साथ (08:00 AM)',
      med1Ind: 'ब्लड शुगर नियंत्रण',
      med2Name: 'विटामिन डी3 व बी12 60k IU',
      med2Time: 'दोपहर • भोजन पश्चात (01:30 PM)',
      med2Ind: 'हड्डी मजबूती व तंत्रिका ऊर्जा',
      med3Name: 'टेल्मीसार्टन 40mg (टेल्मा)',
      med3Time: 'रात • भोजन के बाद (08:30 PM)',
      med3Ind: 'रक्तचाप नियंत्रण',
      takenStatus: 'ली जा चुकी',
      markTaken: 'दवा लें',
    },
    or: {
      eyebrow: 'ଡିଜିଟାଲ୍ ହେଲ୍ଥ ୱାଲେଟ୍ • ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ କେନ୍ଦ୍ରାପଡ଼ା',
      title: 'ମୋର ମେଡିକାଲ୍ ୱାଲେଟ୍',
      subtitle: `${patientName} • ଟୋକନ୍ #${tokenNumber} • ଜେନେରାଲ୍ ମେଡିସିନ୍`,
      activeVisitBadge: `ସକ୍ରିୟ ଟୋକନ୍: ${tokenFormatted}`,
      tabPrescriptions: 'ପ୍ରେସକ୍ରିପସନ୍',
      tabLabs: 'ଲାବ୍ ରିପୋର୍ଟ',
      tabVisits: 'ପରାମର୍ଶ ଇତିହାସ',
      tabRecords: 'ସ୍ୱାସ୍ଥ୍ୟ ରେକର୍ଡ',
      backToHome: 'ମୁଖ୍ୟ ଡ୍ୟାସବୋର୍ଡକୁ ଫେରନ୍ତୁ',
      doctorName: 'ଡାକ୍ତର ଦେବୀ ପ୍ରସାଦ ଜେନା, ଏମଡି',
      doctorDept: 'ଜେନେରାଲ୍ ମେଡିସିନ୍ ଓପିଡି କାଉଣ୍ଟର ୩ • ସକ୍ରିୟ ପରାମର୍ଶ',
      med1Name: 'ମେଟଫର୍ମିନ୍ ୫୦୦ମିଗ୍ରା (Glycomet 500)',
      med1Time: 'ସକାଳ • ଜଳଖିଆ ସହିତ (08:00 AM)',
      med1Ind: 'ରକ୍ତ ଶର୍କରା ନିୟନ୍ତ୍ରଣ',
      med2Name: 'ଭିଟାମିନ୍ ଡି୩ ଓ ବି୧୨ ୬୦କେ',
      med2Time: 'ମଧ୍ୟାହ୍ନ • ଭୋଜନ ପରେ (01:30 PM)',
      med2Ind: 'ହାଡ଼ ମଜବୁତ ଓ ସ୍ନାୟୁ ଶକ୍ତି',
      med3Name: 'ଟେଲମିସାର୍ଟାନ୍ ୪୦ମିଗ୍ରା (Telma 40)',
      med3Time: 'ରାତି • ରାତ୍ରିଭୋଜନ ପରେ (08:30 PM)',
      med3Ind: 'ରକ୍ତଚାପ (BP) ନିୟନ୍ତ୍ରଣ',
      takenStatus: 'ଖିଆସରିଛି',
      markTaken: 'ଖାଇଲି ବୋଲି ଚିହ୍ନଟ କରନ୍ତୁ',
    },
  }[language];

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

      {/* Active Hospital Visit Banner */}
      <div className="p-4 rounded-3xl bg-gradient-to-br from-[#2878C7] to-[#1C64B0] text-white shadow-md shadow-blue-500/20 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <Stethoscope size={18} />
            </div>
            <div>
              <p className="text-sm font-black">{t.doctorName}</p>
              <p className="text-[11px] text-blue-100">{t.doctorDept}</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-white text-[#2878C7] text-xs font-black shadow-xs">
            {t.activeVisitBadge}
          </span>
        </div>
      </div>

      {/* 4 Wallet Category Tabs */}
      <div className="grid grid-cols-4 gap-1.5 p-1 bg-[#F5F7FB] rounded-2xl border border-[#E4EAF2]">
        <button
          type="button"
          onClick={() => setActiveTab('PRESCRIPTIONS')}
          className={`py-2 px-1 rounded-xl text-center text-[11px] font-bold transition-all cursor-pointer ${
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
          className={`py-2 px-1 rounded-xl text-center text-[11px] font-bold transition-all cursor-pointer ${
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
          className={`py-2 px-1 rounded-xl text-center text-[11px] font-bold transition-all cursor-pointer ${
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
          className={`py-2 px-1 rounded-xl text-center text-[11px] font-bold transition-all cursor-pointer ${
            activeTab === 'RECORDS'
              ? 'bg-[#2878C7] text-white shadow-xs'
              : 'text-[#64748B] hover:text-[#172B45]'
          }`}
        >
          {t.tabRecords}
        </button>
      </div>

      {/* TAB 1: PRESCRIPTIONS & MEDICATION SCHEDULE */}
      {activeTab === 'PRESCRIPTIONS' && (
        <div className="space-y-3 animate-in fade-in">
          {/* Dose 1: Morning */}
          <div className="p-3.5 bg-white rounded-2xl border border-[#E4EAF2] shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <Sun size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-black text-[#172B45]">{t.med1Name}</h4>
                  <p className="text-[10px] text-amber-800 font-semibold">{t.med1Time}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMorningTaken(!morningTaken)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                  morningTaken
                    ? 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0]'
                    : 'bg-white text-amber-800 border border-amber-300'
                }`}
              >
                {morningTaken ? `✓ ${t.takenStatus}` : t.markTaken}
              </button>
            </div>
            <p className="text-[11px] text-[#64748B] pl-10.5 font-medium">{t.med1Ind}</p>
          </div>

          {/* Dose 2: Afternoon */}
          <div className="p-3.5 bg-white rounded-2xl border border-[#E4EAF2] shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-[#2878C7] flex items-center justify-center shrink-0">
                  <Sun size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-black text-[#172B45]">{t.med2Name}</h4>
                  <p className="text-[10px] text-blue-800 font-semibold">{t.med2Time}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAfternoonTaken(!afternoonTaken)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                  afternoonTaken
                    ? 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0]'
                    : 'bg-white text-blue-800 border border-blue-300'
                }`}
              >
                {afternoonTaken ? `✓ ${t.takenStatus}` : t.markTaken}
              </button>
            </div>
            <p className="text-[11px] text-[#64748B] pl-10.5 font-medium">{t.med2Ind}</p>
          </div>

          {/* Dose 3: Night */}
          <div className="p-3.5 bg-white rounded-2xl border border-[#E4EAF2] shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                  <Moon size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-black text-[#172B45]">{t.med3Name}</h4>
                  <p className="text-[10px] text-purple-800 font-semibold">{t.med3Time}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNightTaken(!nightTaken)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                  nightTaken
                    ? 'bg-[#ECFDF5] text-[#15803D] border border-[#A7F3D0]'
                    : 'bg-white text-purple-800 border border-purple-300'
                }`}
              >
                {nightTaken ? `✓ ${t.takenStatus}` : t.markTaken}
              </button>
            </div>
            <p className="text-[11px] text-[#64748B] pl-10.5 font-medium">{t.med3Ind}</p>
          </div>
        </div>
      )}

      {/* TAB 2: LAB REPORTS */}
      {activeTab === 'LABS' && (
        <div className="space-y-2.5 animate-in fade-in">
          <div className="p-3.5 bg-white rounded-2xl border border-[#E4EAF2] shadow-2xs flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <FlaskConical size={18} />
              </div>
              <div>
                <p className="text-xs font-black text-[#172B45]">HbA1c Glycated Hemoglobin</p>
                <p className="text-[10px] text-[#64748B]">Result: 6.8% (Target &lt; 7.0%) • Verified</p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-[#ECFDF5] text-[#15803D] text-[10px] font-extrabold border border-[#A7F3D0]">
              Optimal
            </span>
          </div>

          <div className="p-3.5 bg-white rounded-2xl border border-[#E4EAF2] shadow-2xs flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-100 text-[#2878C7] flex items-center justify-center">
                <FlaskConical size={18} />
              </div>
              <div>
                <p className="text-xs font-black text-[#172B45]">Lipid Profile & Serum Cholesterol</p>
                <p className="text-[10px] text-[#64748B]">Total: 178 mg/dL • Verified by Kendrapara Lab</p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-[#ECFDF5] text-[#15803D] text-[10px] font-extrabold border border-[#A7F3D0]">
              Normal
            </span>
          </div>
        </div>
      )}

      {/* TAB 3: VISIT HISTORY */}
      {activeTab === 'VISITS' && (
        <div className="space-y-2.5 animate-in fade-in">
          <div className="p-3.5 bg-white rounded-2xl border border-[#E4EAF2] shadow-2xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-[#172B45]">Token #{tokenNumber} • General Medicine OPD</span>
              <span className="px-2 py-0.5 rounded-md bg-blue-100 text-[#2878C7] text-[10px] font-bold">
                Today
              </span>
            </div>
            <p className="text-xs text-[#64748B]">
              Consultation with Dr. Debi Prasad Jena, MD • Room 3
            </p>
          </div>

          <div className="p-3.5 bg-white rounded-2xl border border-[#E4EAF2] shadow-2xs space-y-1.5 opacity-80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-[#172B45]">Token #18 • Cardiology Review</span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                14 Oct 2026
              </span>
            </div>
            <p className="text-xs text-[#64748B]">
              ECG Normal • BP Recorded 128/82 mmHg • Completed
            </p>
          </div>
        </div>
      )}

      {/* TAB 4: HEALTH RECORDS */}
      {activeTab === 'RECORDS' && (
        <div className="space-y-2.5 animate-in fade-in">
          <div className="p-4 bg-white rounded-2xl border border-[#E4EAF2] shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-[#172B45]">Ayushman Bharat ABHA Health ID</span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                Linked & Verified
              </span>
            </div>
            <p className="text-xs text-[#64748B]">
              ABHA Address: <strong>anil.pradhan@abdm</strong>
            </p>
            <p className="text-[11px] text-[#64748B]">
              Secure clinical records linked with District Hospital Kendrapara electronic registry.
            </p>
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
    </div>
  );
};

export default PatientWallet;
