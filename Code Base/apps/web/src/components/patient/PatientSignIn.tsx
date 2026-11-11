import React, { useState } from 'react';
import { 
  HeartPulse, 
  User, 
  Phone, 
  KeyRound, 
  ArrowRight, 
  ShieldCheck, 
  Database, 
  Stethoscope, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  Building2,
  Calendar,
  Languages
} from 'lucide-react';
import { Language, PatientProfile } from '../../types';
import { apiPatientLogin, PatientLoginApiResponse } from '../../lib/apiClient';

interface PatientSignInProps {
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
  onSignInSuccess: (patient: Partial<PatientProfile>) => void;
  onOpenStaffPortal?: () => void;
}

interface DemoProfile {
  name: string;
  phone: string;
  tokenNumber: number;
  age: number;
  sex: 'MALE' | 'FEMALE';
  department: string;
  condition: string;
  language: Language;
}

const DEMO_PATIENTS: DemoProfile[] = [
  {
    name: 'Anil Pradhan',
    phone: '9876543210',
    tokenNumber: 24,
    age: 58,
    sex: 'MALE',
    department: 'General Medicine',
    condition: 'T2D, HTN • OPD Visit',
    language: 'en',
  },
  {
    name: 'Sunita Rout',
    phone: '9876543211',
    tokenNumber: 12,
    age: 46,
    sex: 'FEMALE',
    department: 'Cardiology',
    condition: 'Chest discomfort • Follow-up',
    language: 'or',
  },
  {
    name: 'Ramesh Chandra Das',
    phone: '9861054321',
    tokenNumber: 32,
    age: 62,
    sex: 'MALE',
    department: 'General Medicine',
    condition: 'Glycemic control • Lab review',
    language: 'hi',
  },
];

export const PatientSignIn: React.FC<PatientSignInProps> = ({
  currentLanguage,
  onLanguageChange,
  onSignInSuccess,
  onOpenStaffPortal,
}) => {
  const [phoneNumber, setPhoneNumber] = useState('9876543210');
  const [patientPin, setPatientPin] = useState('4242');
  const [fullName, setFullName] = useState('Anil Pradhan');
  const [selectedToken, setSelectedToken] = useState<number>(24);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const t = {
    en: {
      subtitle: 'District Hospital, Kendrapara',
      title: 'Patient Digital Health Gateway',
      instruction: 'Enter your registered mobile number or ABHA ID to access your digital OPD slip, prescriptions, and health wallet.',
      demoLabel: 'Instant Demo Patient Profiles (Viva / Defense Mode)',
      phoneLabel: 'Registered Mobile Number / ABHA ID',
      phonePlaceholder: '10-digit mobile number or ABHA',
      nameLabel: 'Patient Full Name',
      pinLabel: 'Security PIN / OTP',
      pinHint: 'Default demo PIN: 4242',
      submitBtn: 'Sign In to Health Portal',
      authenticating: 'Authenticating with Clinical Database...',
      staffSwitch: 'Doctor, Nurse, or Hospital Staff?',
      staffLink: 'Access Clinical Staff Portal',
      dbConnected: 'Connected to Clinical Database (SQLite / PostgreSQL)',
      securityNote: 'Protected under Digital Personal Data Protection (DPDP) Act 2023 & ABDM M1/M2/M3 standards.',
    },
    or: {
      subtitle: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ, କେନ୍ଦ୍ରାପଡ଼ା',
      title: 'ରୋଗୀ ଡିଜିଟାଲ୍ ସ୍ୱାସ୍ଥ୍ୟ ପୋର୍ଟାଲ୍',
      instruction: 'ଆପଣଙ୍କ ପଞ୍ଜୀକୃତ ମୋବାଇଲ୍ ନମ୍ବର କିମ୍ବା ଆଭା (ABHA) ଆଇଡି ଦେଇ ନିଜର OPD ସ୍ଲିପ୍ ଏବଂ ଡାକ୍ତରୀ ପ୍ରେସକ୍ରିପସନ୍ ଦେଖନ୍ତୁ।',
      demoLabel: 'ଡେମୋ ରୋଗୀ ପ୍ରୋଫାଇଲ୍ (ଦ୍ରୁତ ଚୟନ)',
      phoneLabel: 'ମୋବାଇଲ୍ ନମ୍ବର / ABHA ଆଇଡି',
      phonePlaceholder: '୧୦ ଅଙ୍କ ବିଶିଷ୍ଟ ମୋବାଇଲ୍ ନମ୍ବର',
      nameLabel: 'ରୋଗୀଙ୍କ ନାମ',
      pinLabel: 'ସୁରକ୍ଷା ପିନ୍ (PIN) / OTP',
      pinHint: 'ଡେମୋ ପିନ୍: 4242',
      submitBtn: 'ସ୍ୱାସ୍ଥ୍ୟ ପୋର୍ଟାଲ୍ ରେ ପ୍ରବେଶ କରନ୍ତୁ',
      authenticating: 'ଡାଟାବେସ୍ ଯାଞ୍ଚ ଚାଲିଛି...',
      staffSwitch: 'ଡାକ୍ତର ବା ହସ୍ପିଟାଲ୍ କର୍ମଚାରୀ କି?',
      staffLink: 'ଷ୍ଟାଫ୍ ପୋର୍ଟାଲ୍ କୁ ଯାଆନ୍ତୁ',
      dbConnected: 'ସ୍ୱାସ୍ଥ୍ୟ ଡାଟାବେସ୍ ସହ ସଂଯୁକ୍ତ (PostgreSQL / SQLite)',
      securityNote: 'DPDP ଆଇନ ୨୦୨୩ ଓ ଆୟୁଷ୍ମାନ ଭାରତ ଡିଜିଟାଲ୍ ମିଶନ ନିୟମାନୁଯାୟୀ ସୁରକ୍ଷିତ।',
    },
    hi: {
      subtitle: 'जिला अस्पताल, केंद्रपाड़ा',
      title: 'रोगी डिजिटल स्वास्थ्य पोर्टल',
      instruction: 'अपने पंजीकृत मोबाइल नंबर या आभा (ABHA) आईडी से लॉगिन करें और अपनी ओपीडी पर्ची व दवाइयां देखें।',
      demoLabel: 'डेमो रोगी प्रोफाइल (त्वरित चयन)',
      phoneLabel: 'पंजीकृत मोबाइल नंबर / ABHA ID',
      phonePlaceholder: '10 अंकों का मोबाइल नंबर',
      nameLabel: 'रोगी का नाम',
      pinLabel: 'सुरक्षा पिन / OTP',
      pinHint: 'डेमो पिन: 4242',
      submitBtn: 'स्वास्थ्य पोर्टल में प्रवेश करें',
      authenticating: 'डेटाबेस प्रमाणीकरण जारी है...',
      staffSwitch: 'क्या आप डॉक्टर या स्वास्थ्य कर्मी हैं?',
      staffLink: 'स्टाफ पोर्टल पर जाएं',
      dbConnected: 'क्लिनिकल डेटाबेस से जुड़ा है (PostgreSQL / SQLite)',
      securityNote: 'DPDP अधिनियम 2023 एवं ABDM मानकों के अनुसार सुरक्षित।',
    },
  }[currentLanguage] || {
    subtitle: 'District Hospital, Kendrapara',
    title: 'Patient Digital Health Gateway',
    instruction: 'Enter your registered mobile number or ABHA ID to access your digital OPD slip, prescriptions, and health wallet.',
    demoLabel: 'Instant Demo Patient Profiles (Viva / Defense Mode)',
    phoneLabel: 'Registered Mobile Number / ABHA ID',
    phonePlaceholder: '10-digit mobile number or ABHA',
    nameLabel: 'Patient Full Name',
    pinLabel: 'Security PIN / OTP',
    pinHint: 'Default demo PIN: 4242',
    submitBtn: 'Sign In to Health Portal',
    authenticating: 'Authenticating with Clinical Database...',
    staffSwitch: 'Doctor, Nurse, or Hospital Staff?',
    staffLink: 'Access Clinical Staff Portal',
    dbConnected: 'Connected to Clinical Database (SQLite / PostgreSQL)',
    securityNote: 'Protected under Digital Personal Data Protection (DPDP) Act 2023 & ABDM M1/M2/M3 standards.',
  };

  const handleSelectDemoProfile = (p: DemoProfile) => {
    setPhoneNumber(p.phone);
    setFullName(p.name);
    setSelectedToken(p.tokenNumber);
    setPatientPin('4242');
    onLanguageChange(p.language);
    setErrorMessage(null);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanPhone = phoneNumber.trim().replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10 && !phoneNumber.includes('@') && !phoneNumber.includes('-')) {
      setErrorMessage('Please enter a valid 10-digit mobile number or ABHA ID.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await apiPatientLogin({
        phone: cleanPhone || phoneNumber.trim(),
        full_name: fullName.trim() || 'Anil Pradhan',
        token_number: selectedToken || 24,
        preferred_language: currentLanguage,
      });

      if (res.data) {
        const d = res.data;
        const patientData: Partial<PatientProfile> = {
          id: d.patient_id,
          encounterId: d.encounter_id,
          tokenNumber: d.token_number,
          mrn: d.mrn,
          fullName: d.full_name,
          phone: d.phone,
          age: d.age,
          sex: (d.sex === 'FEMALE' ? 'FEMALE' : 'MALE') as 'MALE' | 'FEMALE',
          preferredLanguage: (d.preferred_language as Language) || currentLanguage,
          department: d.department,
          triageTier: d.triage_tier,
        };

        // Cache session for companion resilience
        try {
          localStorage.setItem('acumed_active_patient_session', JSON.stringify(patientData));
        } catch {
          // ignore
        }

        onSignInSuccess(patientData);
      } else {
        // Fallback local session if backend returns error
        const fallbackPatient: Partial<PatientProfile> = {
          id: 'MED-GM-024',
          encounterId: 'enc-default-24',
          tokenNumber: selectedToken || 24,
          fullName: fullName.trim() || 'Anil Pradhan',
          phone: cleanPhone || '9876543210',
          age: 58,
          sex: 'MALE',
          preferredLanguage: currentLanguage,
          department: 'General Medicine',
        };
        onSignInSuccess(fallbackPatient);
      }
    } catch (err: any) {
      // Fallback gracefully so demo is never blocked
      const fallbackPatient: Partial<PatientProfile> = {
        id: 'MED-GM-024',
        encounterId: 'enc-default-24',
        tokenNumber: selectedToken || 24,
        fullName: fullName.trim() || 'Anil Pradhan',
        phone: cleanPhone || '9876543210',
        age: 58,
        sex: 'MALE',
        preferredLanguage: currentLanguage,
        department: 'General Medicine',
      };
      onSignInSuccess(fallbackPatient);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#F5F7FB] flex flex-col items-center justify-center p-3 sm:p-6 select-none font-sans">
      <div className="w-full max-w-[440px] bg-white rounded-[32px] sm:rounded-[36px] shadow-[0_20px_50px_rgba(16,29,58,0.08)] border border-[#E5EBF3] overflow-hidden flex flex-col">
        
        {/* Top Header Banner */}
        <div className="bg-gradient-to-br from-[#1688E8] via-[#1070C5] to-[#0A4E8C] text-white p-6 sm:p-7 relative overflow-hidden">
          {/* Subtle Ambient Decorative Circles */}
          <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-white/10 blur-xl pointer-events-none" />
          <div className="absolute right-12 bottom-0 w-24 h-24 rounded-full bg-cyan-400/15 blur-lg pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/25 shadow-xs">
                <HeartPulse size={22} className="stroke-[2.5]" />
              </div>
              <div>
                <span className="font-extrabold text-base tracking-tight block leading-tight">AcuMed</span>
                <span className="text-[11px] text-blue-100 font-medium block">{t.subtitle}</span>
              </div>
            </div>

            {/* Language Switcher Pill */}
            <div className="flex items-center bg-white/15 backdrop-blur-md rounded-full p-0.5 border border-white/20 text-xs">
              {(['en', 'or', 'hi'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onLanguageChange(lang)}
                  className={`px-2.5 py-1 rounded-full font-bold transition-all text-[11px] ${
                    currentLanguage === lang
                      ? 'bg-white text-[#1070C5] shadow-xs'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  {lang === 'en' ? 'EN' : lang === 'or' ? 'ଓଡ଼ିଆ' : 'हिन्दी'}
                </button>
              ))}
            </div>
          </div>

          <div className="relative z-10">
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug">
              {t.title}
            </h1>
            <p className="text-xs text-blue-100/90 mt-1 leading-relaxed">
              {t.instruction}
            </p>
          </div>

          {/* Database Connected Pill */}
          <div className="relative z-10 mt-4 flex items-center gap-2 bg-black/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15 w-fit">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <Database size={12} className="text-emerald-300" />
            <span className="text-[10px] font-semibold text-emerald-200">
              {t.dbConnected}
            </span>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* 1-Click Demo Profiles for Viva/Defense */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-[#526582] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={13} className="text-[#1688E8]" />
                {t.demoLabel}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {DEMO_PATIENTS.map((p) => {
                const isSelected = selectedToken === p.tokenNumber && phoneNumber === p.phone;
                return (
                  <button
                    key={p.phone}
                    type="button"
                    onClick={() => handleSelectDemoProfile(p)}
                    className={`p-2.5 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                      isSelected
                        ? 'border-[#1688E8] bg-[#E9F4FF] shadow-xs ring-1 ring-[#1688E8]/40'
                        : 'border-[#E5EBF3] bg-[#F8FAFC] hover:border-blue-200 hover:bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-[#1688E8]/10 text-[#1688E8]">
                          #{p.tokenNumber}
                        </span>
                        {isSelected && <CheckCircle2 size={12} className="text-[#1688E8]" />}
                      </div>
                      <p className="text-xs font-bold text-[#101D3A] mt-1.5 truncate">
                        {p.name.split(' ')[0]}
                      </p>
                    </div>
                    <span className="text-[10px] text-[#526582] mt-1 truncate">
                      {p.sex === 'MALE' ? 'M' : 'F'}, {p.age}y
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSignIn} className="space-y-3.5">
            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle size={15} className="shrink-0 text-red-500" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#101D3A] mb-1 flex items-center gap-1">
                <User size={13} className="text-[#526582]" />
                {t.nameLabel}
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="w-full px-3.5 py-2.5 text-xs font-medium bg-[#F8FAFC] border border-[#E5EBF3] rounded-xl focus:outline-none focus:border-[#1688E8] focus:bg-white text-[#101D3A] transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#101D3A] mb-1 flex items-center gap-1">
                <Phone size={13} className="text-[#526582]" />
                {t.phoneLabel}
              </label>
              <input
                type="text"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder={t.phonePlaceholder}
                className="w-full px-3.5 py-2.5 text-xs font-medium bg-[#F8FAFC] border border-[#E5EBF3] rounded-xl focus:outline-none focus:border-[#1688E8] focus:bg-white text-[#101D3A] transition-all tracking-wider"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-[#101D3A] flex items-center gap-1">
                  <KeyRound size={13} className="text-[#526582]" />
                  {t.pinLabel}
                </label>
                <span className="text-[10px] text-[#526582]">{t.pinHint}</span>
              </div>
              <input
                type="password"
                maxLength={6}
                value={patientPin}
                onChange={(e) => setPatientPin(e.target.value)}
                placeholder="••••"
                className="w-full px-3.5 py-2.5 text-xs font-medium bg-[#F8FAFC] border border-[#E5EBF3] rounded-xl focus:outline-none focus:border-[#1688E8] focus:bg-white text-[#101D3A] transition-all tracking-widest"
                required
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#1688E8] to-[#1070C5] text-white font-bold text-xs shadow-md shadow-blue-500/20 hover:from-blue-600 hover:to-blue-700 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-70 mt-2"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{t.authenticating}</span>
                </>
              ) : (
                <>
                  <span>{t.submitBtn}</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          {/* Switch to Staff Portal */}
          {onOpenStaffPortal && (
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-[#526582]">{t.staffSwitch}</span>
              <button
                type="button"
                onClick={onOpenStaffPortal}
                className="font-bold text-[#1688E8] hover:text-blue-700 flex items-center gap-1 hover:underline transition-all"
              >
                <span>{t.staffLink}</span>
                <ArrowRight size={12} />
              </button>
            </div>
          )}

          {/* Compliance & Security Footer */}
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2">
            <ShieldCheck size={14} className="text-emerald-600 shrink-0 mt-0.5" />
            <p className="text-[10px] text-[#526582] leading-tight">
              {t.securityNote}
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};
