import React, { useState, useEffect, useMemo } from 'react';
import { 
  User, 
  Phone, 
  KeyRound, 
  ArrowRight, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle,
  Calendar,
  MapPin,
  CreditCard,
  UserPlus,
  LogIn,
  ChevronDown,
  Eye,
  EyeOff
} from 'lucide-react';
import { Language, PatientProfile } from '../../types';
import { 
  apiPatientLogin, 
  apiPatientRegister 
} from '../../lib/apiClient';
import { AcuMedLogo } from '../common/AcuMedLogo';
import { getDistrictOptions, getBlocksForDistrict } from '../../data/odishaDistricts';

interface PatientSignInProps {
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
  onSignInSuccess: (patient: Partial<PatientProfile>) => void;
  onOpenStaffPortal?: () => void;
}

interface DemoProfile {
  name: string;
  phone: string;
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
    age: 58,
    sex: 'MALE',
    department: 'General Medicine',
    condition: 'T2D, HTN',
    language: 'en',
  },
  {
    name: 'Sunita Rout',
    phone: '9876543211',
    age: 46,
    sex: 'FEMALE',
    department: 'Cardiology',
    condition: 'Follow-up',
    language: 'or',
  },
  {
    name: 'Ramesh Chandra Das',
    phone: '9861054321',
    age: 62,
    sex: 'MALE',
    department: 'General Medicine',
    condition: 'Glycemic control',
    language: 'hi',
  },
];

export const PatientSignIn: React.FC<PatientSignInProps> = ({
  currentLanguage,
  onLanguageChange,
  onSignInSuccess,
  onOpenStaffPortal,
}) => {
  // Mode tabs: 'SIGN_IN' or 'REGISTER'
  const [activeTab, setActiveTab] = useState<'SIGN_IN' | 'REGISTER'>('SIGN_IN');

  // Quick Sign In state (Phone as UID + Password/PIN)
  const [phoneNumber, setPhoneNumber] = useState('9876543210');
  const [patientPin, setPatientPin] = useState('3210');
  const [showPassword, setShowPassword] = useState(false);

  // Registration state (Demographics only, NO password input)
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regYearOfBirth, setRegYearOfBirth] = useState('1968');
  const [regSex, setRegSex] = useState<'MALE' | 'FEMALE' | 'OTHER'>('MALE');
  const [regDistrict, setRegDistrict] = useState<string>('Kendrapara');
  const [regBlock, setRegBlock] = useState<string>('Kendrapara Sadar');
  const [regBsky, setRegBsky] = useState('');
  const [regAbha, setRegAbha] = useState('');

  // Post-registration display details
  const [registrationSuccessData, setRegistrationSuccessData] = useState<{
    phone: string;
    initialPassword: string;
    patientData: Partial<PatientProfile>;
  } | null>(null);

  // 2-Tiered Cascading Geographic Selection for Registration
  const regDistrictOptions = useMemo(() => getDistrictOptions(currentLanguage), [currentLanguage]);
  const regAvailableBlocks = useMemo(() => getBlocksForDistrict(regDistrict, currentLanguage), [regDistrict, currentLanguage]);

  const handleRegDistrictChange = (newDistrict: string) => {
    setRegDistrict(newDistrict);
    const blocks = getBlocksForDistrict(newDistrict, currentLanguage);
    if (blocks.length > 0) {
      setRegBlock(blocks[0].id);
    } else {
      setRegBlock('');
    }
  };

  useEffect(() => {
    if (regAvailableBlocks.length > 0 && !regAvailableBlocks.some((b) => b.id === regBlock)) {
      setRegBlock(regAvailableBlocks[0].id);
    }
  }, [regAvailableBlocks, regBlock]);

  // Common status
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const t = {
    en: {
      subtitle: 'District Hospital, Kendrapara',
      tabSignIn: 'Quick Sign In',
      tabRegister: 'New Patient Register',
      instructionSignIn: 'Enter your registered mobile number (Patient UID) and password/PIN to access your OPD slip and health wallet.',
      instructionRegister: 'Register as a new outpatient for consultation at District Hospital Kendrapara. Your mobile number serves as your unique Patient ID.',
      demoLabel: 'Demo Patient Profiles (1-Click Test)',
      phoneLabel: 'Mobile Number (Patient UID)',
      phonePlaceholder: '10-digit mobile number (e.g. 9876543210)',
      phoneHint: 'Your registered mobile number is your unique Patient ID (UID).',
      pinLabel: 'Password / Security PIN',
      pinPlaceholder: 'Enter 4-digit PIN / password',
      pinHint: 'Default password is the last 4 digits of your phone (or 4242 for demo accounts).',
      passwordRequired: 'Please enter your password or PIN.',
      submitBtn: 'Sign In to Health Portal',
      registerBtn: 'Complete Registration & Get Token',
      authenticating: 'Processing...',
      staffSwitch: 'Doctor or Hospital Staff?',
      staffLink: 'Staff Portal',
      securityNote: 'Encrypted & protected under ABDM & DPDP Act 2023 standards.',
      regTitle: 'New Patient OPD Registration',
      regPhoneLabel: 'Mobile Number (Patient UID)',
      regPhoneHint: '10-digit mobile number. This will be your permanent Patient ID.',
      yobLabel: 'Year of Birth',
      genderLabel: 'Gender',
      districtLabel: 'District (Odisha)',
      blockLabel: 'Administrative Block / Village',
      bskyLabel: 'BSKY Card / Ration Card No. (Optional)',
      bskyHint: 'Enables cashless OPD investigations & medicines under Biju Swasthya Kalyan Yojana.',
      bskyPlaceholder: 'e.g. BSKY-10293847',
      abhaLabel: 'ABHA ID / Address (Optional)',
      abhaHint: '14-digit Ayushman Bharat ID or username@abdm',
      abhaPlaceholder: 'e.g. 91-1234-5678-9012 or anil@abdm',
      invalidPhone: 'Please enter a valid 10-digit Indian mobile number (starting with 6-9).',
      nameRequired: 'Please enter patient full name (at least 2 characters).',
      yobInvalid: 'Please enter a valid birth year between 1910 and 2026.',
      nameLabel: 'Patient Full Name',
      proceedToPortal: 'Proceed to Patient Portal',
      switchSignIn: 'Go to Sign In',
    },
    or: {
      subtitle: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ, କେନ୍ଦ୍ରାପଡ଼ା',
      tabSignIn: 'ତ୍ୱରିତ ଲଗ୍-ଇନ୍',
      tabRegister: 'ନୂତନ ପଞ୍ଜୀକରଣ',
      instructionSignIn: 'ନିଜର ପଞ୍ଜୀକୃତ ମୋବାଇଲ୍ ନମ୍ବର (ରୋଗୀ UID) ଓ ପାସୱାର୍ଡ ଦେଇ OPD ସ୍ଲିପ୍ ଓ ପ୍ରେସକ୍ରିପସନ୍ ଦେଖନ୍ତୁ।',
      instructionRegister: 'କେନ୍ଦ୍ରାପଡ଼ା ଡାକ୍ତରଖାନାରେ ନୂତନ ରୋଗୀ ଭାବେ ପଞ୍ଜୀକରଣ କରନ୍ତୁ। ମୋବାଇଲ୍ ନମ୍ବର ଆପଣଙ୍କ ରୋଗୀ ଆଇଡି ଅଟେ।',
      demoLabel: 'ଡେମୋ ରୋଗୀ ପ୍ରୋଫାଇଲ୍ (୧-କ୍ଲିକ୍ ଟେଷ୍ଟ)',
      phoneLabel: 'ମୋବାଇଲ୍ ନମ୍ବର (ରୋଗୀ UID)',
      phonePlaceholder: '୧୦ ଅଙ୍କ ବିଶିଷ୍ଟ ମୋବାଇଲ୍ ନମ୍ବର',
      phoneHint: 'ଆପଣଙ୍କ ପଞ୍ଜୀକୃତ ମୋବାଇଲ୍ ନମ୍ବର ହିଁ ଆପଣଙ୍କ ରୋଗୀ ଆଇଡି (UID)।',
      pinLabel: 'ପାସୱାର୍ଡ / ସୁରକ୍ଷା ପିନ୍',
      pinPlaceholder: 'ପାସୱାର୍ଡ ବା ପିନ୍ ପ୍ରବେଶ କରନ୍ତୁ',
      pinHint: 'ପ୍ରାରମ୍ଭିକ ପାସୱାର୍ଡ ଆପଣଙ୍କ ଫୋନ୍ ନମ୍ବରର ଶେଷ ୪ ଅଙ୍କ (ବା ଡେମୋ ପାଇଁ 4242)।',
      passwordRequired: 'ଦୟାକରି ଆପଣଙ୍କ ପାସୱାର୍ଡ କିମ୍ବା ପିନ୍ ପ୍ରବେଶ କରନ୍ତୁ।',
      submitBtn: 'ପ୍ରବେଶ କରନ୍ତୁ',
      registerBtn: 'ପଞ୍ଜୀକରଣ ସମ୍ପୂର୍ଣ୍ଣ କରନ୍ତୁ',
      authenticating: 'ପ୍ରକ୍ରିୟା ଚାଲିଛି...',
      staffSwitch: 'ଡାକ୍ତର ବା ହସ୍ପିଟାଲ୍ କର୍ମଚାରୀ କି?',
      staffLink: 'ଷ୍ଟାଫ୍ ପୋର୍ଟାଲ୍',
      securityNote: 'ABDM ଓ DPDP ଆଇନ ଅନୁସାରେ ସମ୍ପୂର୍ଣ୍ଣ ସୁରକ୍ଷିତ।',
      regTitle: 'ନୂତନ ରୋଗୀ ଓପିଡି ପଞ୍ଜୀକରଣ',
      regPhoneLabel: 'ମୋବାଇଲ୍ ନମ୍ବର (ରୋଗୀ UID)',
      regPhoneHint: '୧୦-ଅଙ୍କ ମୋବାଇଲ୍ ନମ୍ବର। ଏହା ଆପଣଙ୍କ ସ୍ଥାୟୀ ରୋଗୀ ଆଇଡି ହେବ।',
      yobLabel: 'ଜନ୍ମ ବର୍ଷ',
      genderLabel: 'ଲିଙ୍ଗ',
      districtLabel: 'ଜିଲ୍ଲା (ଓଡ଼ିଶା)',
      blockLabel: 'ପ୍ରଶାସନିକ ବ୍ଲକ / ଗ୍ରାମ',
      bskyLabel: 'ବି.ଏସ.କେ.ୱାଇ (BSKY) / ରାସନ କାର୍ଡ (ଇଚ୍ଛାଧୀନ)',
      bskyHint: 'ବିଜୁ ସ୍ୱାସ୍ଥ୍ୟ କଲ୍ୟାଣ ଯୋଜନା ଅଧୀନରେ ନଗଦବିହୀନ ସ୍ୱାସ୍ଥ୍ୟସେବା।',
      bskyPlaceholder: 'ଉଦା: BSKY-10293847',
      abhaLabel: 'ଆଭା (ABHA) ଆଇଡି (ଇଚ୍ଛାଧୀନ)',
      abhaHint: '୧୪ ଅଙ୍କ ବିଶିଷ୍ଟ ଆୟୁଷ୍ମାନ ଭାରତ ସ୍ୱାସ୍ଥ୍ୟ ଆଇଡି',
      abhaPlaceholder: 'ଉଦା: 91-1234-5678-9012',
      invalidPhone: 'ଦୟାକରି ୬-୯ ରୁ ଆରମ୍ଭ ହେଉଥିବା ୧୦ ଅଙ୍କର ବୈଧ ମୋବାଇଲ୍ ନମ୍ବର ଦିଅନ୍ତୁ।',
      nameRequired: 'ଦୟାକରି ରୋଗୀଙ୍କ ସଠିକ୍ ପୂରା ନାମ ଲେଖନ୍ତୁ।',
      yobInvalid: 'ଦୟାକରି ୧୯୧୦ ରୁ ୨୦୨୬ ମଧ୍ୟରେ ସଠିକ୍ ଜନ୍ମ ବର୍ଷ ଦିଅନ୍ତୁ।',
      nameLabel: 'ରୋଗୀଙ୍କ ନାମ',
      proceedToPortal: 'ପୋର୍ଟାଲ୍ କୁ ଯାଆନ୍ତୁ',
      switchSignIn: 'ଲଗ୍-ଇନ୍ କୁ ଯାଆନ୍ତୁ',
    },
    hi: {
      subtitle: 'जिला अस्पताल, केंद्रपाड़ा',
      tabSignIn: 'त्वरित लॉगिन',
      tabRegister: 'नया पंजीकरण',
      instructionSignIn: 'अपने पंजीकृत मोबाइल नंबर (मरीज UID) और पासवर्ड/पिन से लॉगिन करें और अपनी ओपीडी पर्ची देखें।',
      instructionRegister: 'जिला अस्पताल केंद्रपाड़ा में नए मरीज के रूप में पंजीकरण करें। मोबाइल नंबर आपकी मरीज आईडी है।',
      demoLabel: 'डेमो रोगी प्रोफाइल (1-क्लिक टेस्ट)',
      phoneLabel: 'मोबाइल नंबर (मरीज UID)',
      phonePlaceholder: '10 अंकों का मोबाइल नंबर',
      phoneHint: 'आपका पंजीकृत मोबाइल नंबर आपकी मरीज विशिष्ट आईडी (UID) है।',
      pinLabel: 'पासवर्ड / सुरक्षा पिन',
      pinPlaceholder: 'पासवर्ड या पिन दर्ज करें',
      pinHint: 'प्रारंभिक पासवर्ड आपके फोन के अंतिम 4 अंक हैं (या डेमो के लिए 4242)।',
      passwordRequired: 'कृपया अपना पासवर्ड या पिन दर्ज करें।',
      submitBtn: 'प्रवेश करें',
      registerBtn: 'पंजीकरण पूर्ण करें व टोकन लें',
      authenticating: 'प्रक्रिया जारी है...',
      staffSwitch: 'डॉक्टर या अस्पताल स्टाफ हैं?',
      staffLink: 'स्टाफ पोर्टल',
      securityNote: 'ABDM एवं DPDP अधिनियम 2023 मानकों के अनुसार सुरक्षित।',
      regTitle: 'नया मरीज ओपीडी पंजीकरण',
      regPhoneLabel: 'मोबाइल नंबर (मरीज UID)',
      regPhoneHint: '10 अंकों का मोबाइल नंबर। यह आपकी स्थायी मरीज आईडी होगी।',
      yobLabel: 'जन्म वर्ष',
      genderLabel: 'लिंग',
      districtLabel: 'जिला (ओडिशा)',
      blockLabel: 'प्रशासनिक ब्लॉक / ग्राम',
      bskyLabel: 'बीएसकेवाई (BSKY) / राशन कार्ड सं. (वैकल्पिक)',
      bskyHint: 'बीजू स्वास्थ्य कल्याण योजना अंतर्गत मुफ्त ओपीडी जांच व दवाइयां।',
      bskyPlaceholder: 'उदा: BSKY-10293847',
      abhaLabel: 'आभा (ABHA) आईडी (वैकल्पिक)',
      abhaHint: '14 अंकों का आयुष्मान भारत स्वास्थ्य खाता',
      abhaPlaceholder: 'उदा: 91-1234-5678-9012',
      invalidPhone: 'कृपया 6-9 से शुरू होने वाला 10 अंकों का वैध मोबाइल नंबर दर्ज करें।',
      nameRequired: 'कृपया मरीज का पूरा नाम दर्ज करें।',
      yobInvalid: 'कृपया 1910 से 2026 के बीच का वैध जन्म वर्ष दर्ज करें।',
      nameLabel: 'रोगी का नाम',
      proceedToPortal: 'पोर्टल में आगे बढ़ें',
      switchSignIn: 'लॉगिन पर जाएं',
    },
  }[currentLanguage];

  // Helper: validate 10-digit mobile number
  const validatePhone = (input: string) => {
    const trimmed = input.trim();
    const cleanDigits = trimmed.replace(/\D/g, '');
    const isIndianMobile = /^[6-9]\d{9}$/.test(cleanDigits);
    return {
      isValid: isIndianMobile,
      cleanDigits: cleanDigits || trimmed,
    };
  };

  const handleSelectDemoProfile = (p: DemoProfile) => {
    setPhoneNumber(p.phone);
    setPatientPin(p.phone.slice(-4));
    setErrorMessage(null);
    setSuccessNotice(`Demo profile selected: ${p.name}. Phone & default PIN auto-filled.`);
    onLanguageChange(p.language);
  };

  // Quick Sign In handler (Direct Sign In with Phone UID & Password)
  const handleSignIn = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);
    setSuccessNotice(null);

    const validation = validatePhone(phoneNumber);
    if (!validation.isValid) {
      setErrorMessage(t.invalidPhone);
      return;
    }

    const pinClean = patientPin.trim();
    if (!pinClean) {
      setErrorMessage(t.passwordRequired);
      return;
    }

    setIsLoading(true);

    try {
      const res = await apiPatientLogin({
        phone: validation.cleanDigits,
        password: pinClean,
        preferred_language: currentLanguage,
      });

      if (res.data) {
        const d = res.data;
        const patientData: Partial<PatientProfile> = {
          id: d.patient_id,
          encounterId: d.encounter_id,
          tokenNumber: d.token_number || 24,
          mrn: d.mrn,
          fullName: d.full_name,
          phone: d.phone,
          age: d.age,
          sex: (d.sex === 'FEMALE' ? 'FEMALE' : 'MALE') as 'MALE' | 'FEMALE',
          preferredLanguage: (d.preferred_language as Language) || currentLanguage,
          department: d.department,
          triageTier: d.triage_tier,
        };

        try {
          localStorage.setItem('acumed_active_patient_session', JSON.stringify(patientData));
        } catch {
          // ignore
        }

        onSignInSuccess(patientData);
      } else {
        // Strictly show error message and DO NOT log in! Never fallback to fake profile!
        setErrorMessage(
          res.error || 'Authentication failed. Please verify your phone number and password.'
        );
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  // Register New Patient Handler (No password required; default PIN = last 4 digits)
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessNotice(null);
    setRegistrationSuccessData(null);

    const cleanName = regName.trim();
    if (cleanName.length < 2) {
      setErrorMessage(t.nameRequired);
      return;
    }

    const cleanPhone = regPhone.trim().replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setErrorMessage(t.invalidPhone);
      return;
    }

    const birthYear = parseInt(regYearOfBirth.trim(), 10);
    const currentYear = new Date().getFullYear();
    if (isNaN(birthYear) || birthYear < 1910 || birthYear > currentYear) {
      setErrorMessage(t.yobInvalid);
      return;
    }

    const computedAge = currentYear - birthYear;
    setIsLoading(true);

    try {
      const villageOrBlock = regBlock ? `${regBlock}, ${regDistrict}` : regDistrict;
      const res = await apiPatientRegister({
        full_name: cleanName,
        phone: cleanPhone,
        year_of_birth: birthYear,
        biological_sex: regSex,
        preferred_language: currentLanguage,
        village_or_block: villageOrBlock,
        bsky_card_no: regBsky.trim() || undefined,
        abha_id: regAbha.trim() || undefined,
      });

      if (res.data) {
        const d = res.data;
        const initialPass = d.initial_password || (cleanPhone.length >= 4 ? cleanPhone.slice(-4) : '1234');
        const patientData: Partial<PatientProfile> = {
          id: d.patient_id,
          encounterId: d.encounter_id,
          tokenNumber: d.token_number || 25,
          mrn: d.mrn,
          fullName: d.full_name,
          phone: d.phone,
          age: d.age || computedAge,
          yearOfBirth: birthYear,
          sex: (d.sex === 'FEMALE' ? 'FEMALE' : 'MALE') as 'MALE' | 'FEMALE',
          preferredLanguage: (d.preferred_language as Language) || currentLanguage,
          department: d.department || 'General Medicine',
          triageTier: d.triage_tier || 'GREEN',
          district: regDistrict,
          block: regBlock,
          bskyCardNo: regBsky.trim() || undefined,
          abhaNumber: regAbha.trim() || undefined,
        };

        try {
          localStorage.setItem('acumed_active_patient_session', JSON.stringify(patientData));
        } catch {
          // ignore
        }

        // Store registration result for prominent confirmation
        setRegistrationSuccessData({
          phone: cleanPhone,
          initialPassword: initialPass,
          patientData,
        });

        // Pre-fill Quick Sign In with new credentials
        setPhoneNumber(cleanPhone);
        setPatientPin(initialPass);

        setSuccessNotice(
          `Registration Successful! Your Phone (+91 ${cleanPhone}) is your Patient ID. Your initial login password is ${initialPass} (last 4 digits of your phone).`
        );
      } else {
        setErrorMessage(res.error || 'Registration failed. Please check your details and try again.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#F5F7FB] flex flex-col items-center justify-center p-3 sm:p-6 select-none font-sans">
      <div className="w-full max-w-[460px] bg-white rounded-[32px] sm:rounded-[36px] shadow-[0_20px_50px_rgba(16,29,58,0.08)] border border-[#E5EBF3] overflow-hidden flex flex-col">
        
        {/* Top Header Banner */}
        <div className="bg-gradient-to-br from-[#1688E8] via-[#1070C5] to-[#0A4E8C] text-white px-5 py-4 sm:px-6 sm:py-5 relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-white/10 blur-xl pointer-events-none" />
          <div className="absolute right-12 bottom-0 w-24 h-24 rounded-full bg-cyan-400/15 blur-lg pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <AcuMedLogo size="md" idPrefix="patientSignInLogo" className="border border-white/25 shadow-xs" />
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
                  className={`px-2.5 py-1 rounded-full font-bold transition-all text-[11px] cursor-pointer ${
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
        </div>

        {/* Dual Mode Switcher Tabs */}
        <div className="px-5 sm:px-6 pt-4 pb-1">
          <div className="grid grid-cols-2 p-1 bg-[#F0F4FA] rounded-2xl border border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => {
                setActiveTab('SIGN_IN');
                setErrorMessage(null);
                setSuccessNotice(null);
              }}
              className={`py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'SIGN_IN'
                  ? 'bg-white text-[#1070C5] shadow-xs'
                  : 'text-[#64748B] hover:text-[#101D3A]'
              }`}
            >
              <LogIn size={15} />
              <span>{t.tabSignIn}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('REGISTER');
                setErrorMessage(null);
                setSuccessNotice(null);
              }}
              className={`py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'REGISTER'
                  ? 'bg-white text-[#1070C5] shadow-xs'
                  : 'text-[#64748B] hover:text-[#101D3A]'
              }`}
            >
              <UserPlus size={15} />
              <span>{t.tabRegister}</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* Notifications */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0 text-red-500" />
              <span className="leading-snug">{errorMessage}</span>
            </div>
          )}

          {successNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
              <span className="leading-snug">{successNotice}</span>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 1: QUICK SIGN IN (PHONE UID + PASSWORD / PIN)              */}
          {/* ============================================================== */}
          {activeTab === 'SIGN_IN' && (
            <div className="space-y-4">
              {/* Instruction */}
              <p className="text-xs text-[#526582] font-medium leading-relaxed">
                {t.instructionSignIn}
              </p>

              {/* 1-Click Patient Demo Profiles */}
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#526582] block mb-1.5">
                  {t.demoLabel}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {DEMO_PATIENTS.map((p) => {
                    const isSelected = phoneNumber === p.phone;
                    return (
                      <button
                        key={p.phone}
                        type="button"
                        onClick={() => handleSelectDemoProfile(p)}
                        className={`p-2.5 rounded-2xl border text-left transition-all relative flex flex-col justify-between cursor-pointer ${
                          isSelected
                            ? 'border-[#1688E8] bg-[#E9F4FF] shadow-xs ring-1 ring-[#1688E8]/40'
                            : 'border-[#E5EBF3] bg-[#F8FAFC] hover:border-blue-200 hover:bg-white'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#1688E8]/10 text-[#1688E8]">
                              {p.sex === 'MALE' ? 'M' : 'F'}, {p.age}y
                            </span>
                            {isSelected && <CheckCircle2 size={12} className="text-[#1688E8]" />}
                          </div>
                          <p className="text-xs font-bold text-[#101D3A] mt-1.5 truncate">
                            {p.name.split(' ')[0]}
                          </p>
                        </div>
                        <span className="text-[10px] text-[#526582] mt-1 truncate">
                          {p.department}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Form: Phone Number (UID) & Password / PIN */}
              <form onSubmit={handleSignIn} className="space-y-3.5">
                {/* Mobile Number (UID) Input */}
                <div>
                  <label className="block text-xs font-bold text-[#101D3A] mb-1 flex items-center gap-1">
                    <Phone size={13} className="text-[#1688E8]" />
                    <span>{t.phoneLabel}</span>
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => {
                        setPhoneNumber(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      placeholder={t.phonePlaceholder}
                      maxLength={10}
                      className="w-full px-3.5 py-2.5 text-xs font-semibold bg-[#F8FAFC] border border-[#E5EBF3] rounded-xl focus:outline-none focus:border-[#1688E8] focus:bg-white text-[#101D3A] transition-all tracking-wider font-mono"
                      required
                    />
                  </div>
                  <span className="text-[10px] text-[#64748B] mt-1 block">
                    {t.phoneHint}
                  </span>
                </div>

                {/* Password / PIN Input with Visibility Toggle */}
                <div>
                  <label className="block text-xs font-bold text-[#101D3A] mb-1 flex items-center gap-1">
                    <KeyRound size={13} className="text-[#1688E8]" />
                    <span>{t.pinLabel}</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={patientPin}
                      onChange={(e) => {
                        setPatientPin(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      placeholder={t.pinPlaceholder}
                      className="w-full px-3.5 py-2.5 pr-10 text-xs font-semibold bg-[#F8FAFC] border border-[#E5EBF3] rounded-xl focus:outline-none focus:border-[#1688E8] focus:bg-white text-[#101D3A] transition-all tracking-wider font-mono"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1 cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  <span className="text-[10px] text-[#64748B] mt-1 block">
                    {t.pinHint}
                  </span>
                </div>

                {/* Direct Sign In Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#1688E8] to-[#1070C5] text-white font-bold text-xs shadow-md shadow-blue-500/20 hover:from-blue-600 hover:to-blue-700 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 mt-2"
                >
                  {isLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{t.authenticating}</span>
                    </>
                  ) : (
                    <>
                      <LogIn size={15} />
                      <span>{t.submitBtn}</span>
                      <ArrowRight size={14} />
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 2: NEW PATIENT REGISTRATION (DEMOGRAPHICS ONLY, NO PWD)     */}
          {/* ============================================================== */}
          {activeTab === 'REGISTER' && (
            <div className="space-y-4">
              <p className="text-xs text-[#526582] font-medium leading-relaxed">
                {t.instructionRegister}
              </p>

              {/* Registration Success Confirmation Card */}
              {registrationSuccessData && (
                <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-500/30 text-emerald-950 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 size={20} className="text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-extrabold text-xs text-emerald-900 leading-snug">
                        Registration Successful! Your Phone (+91 {registrationSuccessData.phone}) is your Patient ID. Your initial login password is{' '}
                        <span className="font-mono bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-300 text-emerald-900 font-bold">
                          {registrationSuccessData.initialPassword}
                        </span>{' '}
                        (last 4 digits of your phone).
                      </p>
                      <p className="text-[11px] text-emerald-700 mt-1">
                        Token #{registrationSuccessData.patientData.tokenNumber} allocated for {registrationSuccessData.patientData.fullName}.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onSignInSuccess(registrationSuccessData.patientData)}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
                    >
                      <span>{t.proceedToPortal}</span>
                      <ArrowRight size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('SIGN_IN');
                        setRegistrationSuccessData(null);
                      }}
                      className="py-2.5 px-3 rounded-xl bg-white border border-emerald-300 text-emerald-800 font-bold text-xs hover:bg-emerald-100 transition-all cursor-pointer"
                    >
                      {t.switchSignIn}
                    </button>
                  </div>
                </div>
              )}

              <form onSubmit={handleRegister} className="space-y-3">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-bold text-[#101D3A] mb-1 flex items-center gap-1">
                    <User size={13} className="text-[#1688E8]" />
                    {t.nameLabel} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Sarat Chandra Nayak"
                    className="w-full px-3.5 py-2.5 text-xs font-medium bg-[#F8FAFC] border border-[#E5EBF3] rounded-xl focus:outline-none focus:border-[#1688E8] focus:bg-white text-[#101D3A] transition-all"
                    required
                  />
                </div>

                {/* Mobile Number (UID) */}
                <div>
                  <label className="block text-xs font-bold text-[#101D3A] mb-1 flex items-center gap-1">
                    <Phone size={13} className="text-[#1688E8]" />
                    {t.regPhoneLabel} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="10-digit mobile (e.g. 9861054321)"
                    maxLength={10}
                    className="w-full px-3.5 py-2.5 text-xs font-medium bg-[#F8FAFC] border border-[#E5EBF3] rounded-xl focus:outline-none focus:border-[#1688E8] focus:bg-white text-[#101D3A] transition-all tracking-wider font-mono"
                    required
                  />
                  <span className="text-[10px] text-[#64748B] mt-0.5 block">
                    {t.regPhoneHint}
                  </span>
                </div>

                {/* Year of Birth + Gender */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-[#101D3A] mb-1 flex items-center gap-1">
                      <Calendar size={13} className="text-[#1688E8]" />
                      {t.yobLabel} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={regYearOfBirth}
                      onChange={(e) => setRegYearOfBirth(e.target.value)}
                      placeholder="1968"
                      min={1910}
                      max={2026}
                      className="w-full px-3.5 py-2.5 text-xs font-medium bg-[#F8FAFC] border border-[#E5EBF3] rounded-xl focus:outline-none focus:border-[#1688E8] focus:bg-white text-[#101D3A] transition-all font-mono"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#101D3A] mb-1">
                      {t.genderLabel} <span className="text-red-500">*</span>
                    </label>
                    <div className="flex bg-[#F1F5F9] rounded-xl p-0.5 border border-[#E2E8F0] h-[38px] items-center">
                      {(['MALE', 'FEMALE', 'OTHER'] as const).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setRegSex(g)}
                          className={`flex-1 h-full rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            regSex === g
                              ? 'bg-[#1688E8] text-white shadow-xs'
                              : 'text-[#64748B] hover:text-[#101D3A]'
                          }`}
                        >
                          {g === 'MALE' ? 'M' : g === 'FEMALE' ? 'F' : 'O'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 2-Tiered Cascading Geographic Selector: District & Block */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* District Dropdown (All 30 Districts) */}
                  <div>
                    <label className="block text-xs font-bold text-[#101D3A] mb-1 flex items-center gap-1">
                      <MapPin size={13} className="text-[#1688E8]" />
                      {t.districtLabel} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={regDistrict}
                        onChange={(e) => handleRegDistrictChange(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs font-semibold bg-[#F8FAFC] border border-[#E5EBF3] rounded-xl focus:outline-none focus:border-[#1688E8] focus:bg-white text-[#101D3A] transition-all cursor-pointer appearance-none pr-8"
                      >
                        {regDistrictOptions.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#64748B]">
                        <ChevronDown size={14} />
                      </div>
                    </div>
                  </div>

                  {/* Block Dropdown (Dynamically Loaded for District) */}
                  <div>
                    <label className="block text-xs font-bold text-[#101D3A] mb-1 flex items-center gap-1">
                      <MapPin size={13} className="text-[#1688E8]" />
                      {t.blockLabel} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={regBlock}
                        onChange={(e) => setRegBlock(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs font-semibold bg-[#F8FAFC] border border-[#E5EBF3] rounded-xl focus:outline-none focus:border-[#1688E8] focus:bg-white text-[#101D3A] transition-all cursor-pointer appearance-none pr-8"
                      >
                        {regAvailableBlocks.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.label}
                          </option>
                        ))}
                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#64748B]">
                        <ChevronDown size={14} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Optional BSKY Card */}
                <div>
                  <label className="block text-xs font-bold text-emerald-900 mb-1 flex items-center gap-1">
                    <CreditCard size={13} className="text-emerald-700" />
                    {t.bskyLabel}
                  </label>
                  <input
                    type="text"
                    value={regBsky}
                    onChange={(e) => setRegBsky(e.target.value)}
                    placeholder={t.bskyPlaceholder}
                    className="w-full px-3.5 py-2 text-xs font-medium bg-emerald-50/40 border border-emerald-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white text-[#101D3A] transition-all font-mono"
                  />
                  <span className="text-[10px] text-emerald-800/80 mt-0.5 block">
                    {t.bskyHint}
                  </span>
                </div>

                {/* Optional ABHA ID */}
                <div>
                  <label className="block text-xs font-bold text-blue-900 mb-1 flex items-center gap-1">
                    <ShieldCheck size={13} className="text-[#1688E8]" />
                    {t.abhaLabel}
                  </label>
                  <input
                    type="text"
                    value={regAbha}
                    onChange={(e) => setRegAbha(e.target.value)}
                    placeholder={t.abhaPlaceholder}
                    className="w-full px-3.5 py-2 text-xs font-medium bg-blue-50/40 border border-blue-200 rounded-xl focus:outline-none focus:border-[#1688E8] focus:bg-white text-[#101D3A] transition-all font-mono"
                  />
                  <span className="text-[10px] text-blue-800/80 mt-0.5 block">
                    {t.abhaHint}
                  </span>
                </div>

                {/* Register Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#1688E8] to-[#1070C5] text-white font-bold text-xs shadow-md shadow-blue-500/20 hover:from-blue-600 hover:to-blue-700 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 mt-2"
                >
                  {isLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{t.authenticating}</span>
                    </>
                  ) : (
                    <>
                      <UserPlus size={15} />
                      <span>{t.registerBtn}</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Switch to Staff Portal */}
          {onOpenStaffPortal && (
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-[#526582]">{t.staffSwitch}</span>
              <button
                type="button"
                onClick={onOpenStaffPortal}
                className="font-bold text-[#1688E8] hover:text-blue-700 flex items-center gap-1 hover:underline transition-all cursor-pointer"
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
