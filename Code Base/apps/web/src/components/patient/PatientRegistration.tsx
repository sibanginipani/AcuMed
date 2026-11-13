import React, { useState, useMemo, useEffect } from 'react';
import { Language, PatientProfile } from '../../types';
import { 
  ArrowRight, 
  Phone, 
  User, 
  Calendar, 
  MapPin, 
  CreditCard, 
  ShieldCheck, 
  AlertCircle,
  ChevronDown
} from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';
import { getDistrictOptions, getBlocksForDistrict } from '../../data/odishaDistricts';

interface PatientRegistrationProps {
  language: Language;
  initialProfile?: Partial<PatientProfile>;
  onComplete: (profile: Partial<PatientProfile>) => void;
  onBack: () => void;
}

/**
 * Screen 4: Patient Registration (Kendrapara District Hospital Design)
 * Captures core demographic, Kendrapara block, and BSKY / ABHA health IDs.
 */
export const PatientRegistration: React.FC<PatientRegistrationProps> = ({
  language,
  initialProfile,
  onComplete,
}) => {
  const [fullName, setFullName] = useState(
    initialProfile?.fullName || (language === 'or' ? 'ଅନିଲ ପ୍ରଧାନ' : language === 'hi' ? 'अनिल प्रधान' : 'Anil Pradhan')
  );
  const [yearOfBirth, setYearOfBirth] = useState(initialProfile?.yearOfBirth?.toString() || '1968');
  const [sex, setSex] = useState<'MALE' | 'FEMALE' | 'OTHER'>(initialProfile?.sex || 'MALE');
  const [phoneNumber, setPhoneNumber] = useState(initialProfile?.phone || '9876543210');
  const [selectedDistrict, setSelectedDistrict] = useState(initialProfile?.district || 'Kendrapara');
  const [selectedBlock, setSelectedBlock] = useState(initialProfile?.block || 'Kendrapara Sadar');
  const [bskyCardNo, setBskyCardNo] = useState(initialProfile?.bskyCardNo || '');
  const [abhaId, setAbhaId] = useState(initialProfile?.abhaNumber || '');
  const [validationError, setValidationError] = useState<string | null>(null);

  const districtOptions = useMemo(() => getDistrictOptions(language), [language]);
  const availableBlocks = useMemo(() => getBlocksForDistrict(selectedDistrict, language), [selectedDistrict, language]);

  const handleDistrictChange = (newDistrict: string) => {
    setSelectedDistrict(newDistrict);
    const blocks = getBlocksForDistrict(newDistrict, language);
    if (blocks.length > 0) {
      setSelectedBlock(blocks[0].id);
    } else {
      setSelectedBlock('');
    }
  };

  useEffect(() => {
    if (availableBlocks.length > 0 && !availableBlocks.some((b) => b.id === selectedBlock)) {
      setSelectedBlock(availableBlocks[0].id);
    }
  }, [availableBlocks, selectedBlock]);

  const t = {
    en: {
      eyebrow: 'PATIENT REGISTRATION • DISTRICT HOSPITAL KENDRAPARA',
      title: 'Patient Demographic Details',
      subtitle: 'Entered details will appear on your Kendrapara OPD token & clinical doctor slip.',
      promptLabel: 'Listen to this',
      spokenPrompt: 'Enter patient name, district, block, birth year, mobile number and optional BSKY card number.',
      nameLabel: "Patient's Full Name",
      namePlaceholder: 'e.g. Anil Pradhan',
      yobLabel: 'Year of Birth',
      yobPlaceholder: '1968',
      genderLabel: 'Gender',
      districtLabel: 'District (Odisha)',
      blockLabel: 'Administrative Block / Village',
      phoneLabel: 'Mobile Number (for SMS & Queue Alerts)',
      bskyLabel: 'BSKY Card / Ration Card No. (Optional)',
      bskyHint: 'Enables cashless OPD investigations, diagnostics & medicines under Biju Swasthya Kalyan Yojana.',
      bskyPlaceholder: 'e.g. BSKY-10293847',
      abhaLabel: 'ABHA ID / Address (Optional)',
      abhaHint: '14-digit Ayushman Bharat Health Account ID or username@abdm',
      abhaPlaceholder: 'e.g. 91-1234-5678-9012 or anil@abdm',
      tokenNote: 'This token number will be called at OPD Consultation Counter.',
      continueBtn: 'Continue to Safety Check',
      phoneError: 'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.',
      nameError: 'Please enter patient full name (at least 2 characters).',
      yobError: 'Please enter a valid 4-digit birth year (1910 - 2026).',
    },
    or: {
      eyebrow: 'ରୋଗୀ ପଞ୍ଜୀକରଣ • ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ, କେନ୍ଦ୍ରାପଡ଼ା',
      title: 'ରୋଗୀଙ୍କ ବ୍ୟକ୍ତିଗତ ଓ ଠିକଣା ବିବରଣୀ',
      subtitle: 'କେନ୍ଦ୍ରାପଡ଼ା ଓପିଡି ପରାମର୍ଶ ଟୋକନ୍ ଓ ଡାକ୍ତରୀ ପ୍ରେସକ୍ରିପସନ୍ ପାଇଁ ନିମ୍ନ ତଥ୍ୟ ଦିଅନ୍ତୁ।',
      promptLabel: 'ଏହା ଶୁଣନ୍ତୁ',
      spokenPrompt: 'ରୋଗୀଙ୍କ ନାମ, ଜିଲ୍ଲା, ବ୍ଲକ, ଜନ୍ମ ବର୍ଷ ଏବଂ ମୋବାଇଲ୍ ନମ୍ବର ଯାଞ୍ଚ କରନ୍ତୁ। ବି.ଏସ.କେ.ୱାଇ କାର୍ଡ ଥିଲେ ନମ୍ବର ଦିଅନ୍ତୁ।',
      nameLabel: 'ରୋଗୀଙ୍କ ପୂରା ନାମ',
      namePlaceholder: 'ଉଦାହରଣ: ଅନିଲ ପ୍ରଧାନ',
      yobLabel: 'ଜନ୍ମ ବର୍ଷ',
      yobPlaceholder: '୧୯୬୮',
      genderLabel: 'ଲିଙ୍ଗ',
      districtLabel: 'ଜିଲ୍ଲା (ଓଡ଼ିଶା)',
      blockLabel: 'ପ୍ରଶାସନିକ ବ୍ଲକ / ଗ୍ରାମ',
      phoneLabel: 'ମୋବାଇଲ୍ ନମ୍ବର (SMS ଓ ଧାଡ଼ି ସୂଚନା ପାଇଁ)',
      bskyLabel: 'ବି.ଏସ.କେ.ୱାଇ (BSKY) / ରାସନ କାର୍ଡ ନଂ (ଇଚ୍ଛାଧୀନ)',
      bskyHint: 'ବିଜୁ ସ୍ୱାସ୍ଥ୍ୟ କଲ୍ୟାଣ ଯୋଜନା ଅଧୀନରେ ମାଗଣା ଔଷଧ ଓ ରୋଗ ପରୀକ୍ଷା ସୁବିଧା ପାଇଁ।',
      bskyPlaceholder: 'ଉଦା: BSKY-10293847',
      abhaLabel: 'ଆଭା (ABHA) ଆଇଡି (ଇଚ୍ଛାଧୀନ)',
      abhaHint: '୧୪ ଅଙ୍କ ବିଶିଷ୍ଟ ଆୟୁଷ୍ମାନ ଭାରତ ସ୍ୱାସ୍ଥ୍ୟ ଆଇଡି କିମ୍ବା username@abdm',
      abhaPlaceholder: 'ଉଦା: 91-1234-5678-9012',
      tokenNote: 'ଡାକ୍ତରଖାନା କାଉଣ୍ଟରରେ ଏହି ନାମରେ ଟୋକନ୍ ଡକାଯିବ।',
      continueBtn: 'ଆଗକୁ ବଢ଼ନ୍ତୁ (ସୁରକ୍ଷା ଯାଞ୍ଚ)',
      phoneError: 'ଦୟାକରି ୬-୯ ରୁ ଆରମ୍ଭ ହେଉଥିବା ୧୦ ଅଙ୍କର ମୋବାଇଲ୍ ନମ୍ବର ଦିଅନ୍ତୁ।',
      nameError: 'ଦୟାକରି ରୋଗୀଙ୍କ ସଠିକ୍ ନାମ ଲେଖନ୍ତୁ।',
      yobError: 'ଦୟାକରି ସଠିକ୍ ଜନ୍ମ ବର୍ଷ (୧୯୧୦ - ୨୦୨୬) ଦିଅନ୍ତୁ।',
    },
    hi: {
      eyebrow: 'मरीज पंजीकरण • जिला अस्पताल, केंद्रपाड़ा',
      title: 'रोगी जनसांख्यिकीय विवरण',
      subtitle: 'ओपीडी टोकन और डॉक्टर पर्ची पर आपके दर्ज किए गए विवरण मुद्रित होंगे।',
      promptLabel: 'इसे सुनें',
      spokenPrompt: 'रोगी का नाम, जिला, ब्लॉक, जन्म वर्ष और मोबाइल नंबर दर्ज करें। BSKY कार्ड हो तो विवरण दें।',
      nameLabel: 'मरीज का पूरा नाम',
      namePlaceholder: 'उदा: अनिल प्रधान',
      yobLabel: 'जन्म वर्ष',
      yobPlaceholder: '1968',
      genderLabel: 'लिंग',
      districtLabel: 'जिला (ओडिशा)',
      blockLabel: 'प्रशासनिक ब्लॉक / ग्राम',
      phoneLabel: 'मोबाइल नंबर (एसएमएस व कतार अलर्ट हेतु)',
      bskyLabel: 'बीएसकेवाई (BSKY) / राशन कार्ड सं. (वैकल्पिक)',
      bskyHint: 'बीजू स्वास्थ्य कल्याण योजना के तहत मुफ्त ओपीडी जांच व दवाइयों की सुविधा हेतु।',
      bskyPlaceholder: 'उदा: BSKY-10293847',
      abhaLabel: 'आभा (ABHA) आईडी (वैकल्पिक)',
      abhaHint: '14 अंकों का आयुष्मान भारत हेल्थ खाता या username@abdm',
      abhaPlaceholder: 'उदा: 91-1234-5678-9012',
      tokenNote: 'ओपीडी परामर्श काउंटर पर इसी नाम से टोकन पुकारा जाएगा।',
      continueBtn: 'आगे बढ़ें (सुरक्षा जांच)',
      phoneError: 'कृपया 6-9 से शुरू होने वाला 10 अंकों का वैध मोबाइल नंबर दर्ज करें।',
      nameError: 'कृपया मरीज का पूरा नाम दर्ज करें।',
      yobError: 'कृपया 1910 से 2026 के बीच का वैध जन्म वर्ष दर्ज करें।',
    },
  }[language];

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setValidationError(null);

    const cleanName = fullName.trim();
    if (cleanName.length < 2) {
      setValidationError(t.nameError);
      return;
    }

    const birthYear = parseInt(yearOfBirth.trim(), 10);
    const currentYear = new Date().getFullYear();
    if (isNaN(birthYear) || birthYear < 1910 || birthYear > currentYear) {
      setValidationError(t.yobError);
      return;
    }

    const cleanPhone = phoneNumber.trim().replace(/[^0-9]/g, '');
    const phoneValid = /^[6-9]\d{9}$/.test(cleanPhone);
    if (!phoneValid) {
      setValidationError(t.phoneError);
      return;
    }

    const computedAge = currentYear - birthYear;

    onComplete({
      fullName: cleanName,
      yearOfBirth: birthYear,
      age: computedAge > 0 && computedAge < 120 ? computedAge : 58,
      sex,
      phone: cleanPhone,
      district: selectedDistrict,
      block: selectedBlock,
      bskyCardNo: bskyCardNo.trim() || undefined,
      abhaNumber: abhaId.trim() || undefined,
    });
  };

  return (
    <div className="flex flex-col justify-between flex-1 py-1 space-y-4">
      <div className="space-y-3">
        {/* Eyebrow & Title */}
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2878C7] block mb-1">
            {t.eyebrow}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#172B45] tracking-tight">
            {t.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] font-medium mt-1">
            {t.subtitle}
          </p>
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          promptText={t.promptLabel}
          speechText={t.spokenPrompt}
          language={language}
        />

        {/* Validation Error Banner */}
        {validationError && (
          <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0 text-red-500" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Form Inputs */}
        <form onSubmit={handleSubmit} className="space-y-3 my-1">
          {/* Patient's Name */}
          <div>
            <label className="text-xs font-bold text-[#172B45] block mb-1 flex items-center gap-1.5">
              <User size={13} className="text-[#2878C7]" />
              {t.nameLabel} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder={t.namePlaceholder}
                className="w-full px-4 py-3 rounded-2xl bg-white border border-[#E4EAF2] focus:border-[#2878C7] focus:ring-2 focus:ring-[#2878C7]/15 outline-none text-base font-bold text-[#172B45] shadow-2xs transition-all"
                required
              />
            </div>
          </div>

          {/* Year of Birth & Sex (2 Columns) */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#172B45] block mb-1 flex items-center gap-1.5">
                <Calendar size={13} className="text-[#2878C7]" />
                {t.yobLabel} <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={yearOfBirth}
                onChange={(e) => {
                  setYearOfBirth(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder={t.yobPlaceholder}
                min={1910}
                max={2026}
                className="w-full px-4 py-3 rounded-2xl bg-white border border-[#E4EAF2] focus:border-[#2878C7] focus:ring-2 focus:ring-[#2878C7]/15 outline-none text-base font-bold text-[#172B45] shadow-2xs transition-all font-mono"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#172B45] block mb-1">
                {t.genderLabel} <span className="text-red-500">*</span>
              </label>
              <div className="flex bg-[#F5F7FB] rounded-2xl p-1 border border-[#E4EAF2] gap-1 h-[48px] items-center">
                {(['MALE', 'FEMALE', 'OTHER'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setSex(g)}
                    className={`flex-1 h-full rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      sex === g ? 'bg-[#2878C7] text-white shadow-xs' : 'text-[#64748B] hover:text-[#172B45]'
                    }`}
                  >
                    {g === 'MALE' 
                      ? (language === 'or' ? 'ପୁରୁଷ' : language === 'hi' ? 'पुरुष' : 'M') 
                      : g === 'FEMALE' 
                      ? (language === 'or' ? 'ମହିଳା' : language === 'hi' ? 'महिला' : 'F') 
                      : (language === 'or' ? 'ଅନ୍ୟ' : language === 'hi' ? 'अन्य' : 'O')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 2-Tiered Cascading Selector: District & Block */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* District Dropdown (All 30 Districts) */}
            <div>
              <label className="text-xs font-bold text-[#172B45] block mb-1 flex items-center gap-1.5">
                <MapPin size={13} className="text-[#2878C7]" />
                {t.districtLabel} <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={selectedDistrict}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-white border border-[#E4EAF2] focus:border-[#2878C7] focus:ring-2 focus:ring-[#2878C7]/15 outline-none text-sm sm:text-base font-bold text-[#172B45] shadow-2xs transition-all cursor-pointer appearance-none pr-10"
                >
                  {districtOptions.map((district) => (
                    <option key={district.id} value={district.id} className="text-[#172B45] font-semibold py-1">
                      {district.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#64748B]">
                  <ChevronDown size={16} />
                </div>
              </div>
            </div>

            {/* Block Dropdown (Dynamically Loaded) */}
            <div>
              <label className="text-xs font-bold text-[#172B45] block mb-1 flex items-center gap-1.5">
                <MapPin size={13} className="text-[#2878C7]" />
                {t.blockLabel} <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={selectedBlock}
                  onChange={(e) => setSelectedBlock(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-white border border-[#E4EAF2] focus:border-[#2878C7] focus:ring-2 focus:ring-[#2878C7]/15 outline-none text-sm sm:text-base font-bold text-[#172B45] shadow-2xs transition-all cursor-pointer appearance-none pr-10"
                >
                  {availableBlocks.map((block) => (
                    <option key={block.id} value={block.id} className="text-[#172B45] font-semibold py-1">
                      {block.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#64748B]">
                  <ChevronDown size={16} />
                </div>
              </div>
            </div>
          </div>

          {/* Phone Number */}
          <div>
            <label className="text-xs font-bold text-[#172B45] block mb-1 flex items-center gap-1.5">
              <Phone size={13} className="text-[#2878C7]" />
              {t.phoneLabel} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => {
                  setPhoneNumber(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="9876543210"
                maxLength={10}
                className="w-full px-4 py-3 rounded-2xl bg-white border border-[#E4EAF2] focus:border-[#2878C7] focus:ring-2 focus:ring-[#2878C7]/15 outline-none text-base font-bold text-[#172B45] shadow-2xs font-mono tracking-wider transition-all"
                required
              />
            </div>
          </div>

          {/* Optional BSKY Card Field */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                <CreditCard size={13} className="text-emerald-700" />
                {t.bskyLabel}
              </label>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                BSKY Cashless
              </span>
            </div>
            <input
              type="text"
              value={bskyCardNo}
              onChange={(e) => setBskyCardNo(e.target.value)}
              placeholder={t.bskyPlaceholder}
              maxLength={20}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-emerald-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm font-semibold text-[#172B45] shadow-2xs font-mono transition-all"
            />
            <p className="text-[11px] text-emerald-800/90 leading-tight">
              {t.bskyHint}
            </p>
          </div>

          {/* Optional ABHA ID Field */}
          <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-200/80 space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-[#2878C7]" />
                {t.abhaLabel}
              </label>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                ABDM National
              </span>
            </div>
            <input
              type="text"
              value={abhaId}
              onChange={(e) => setAbhaId(e.target.value)}
              placeholder={t.abhaPlaceholder}
              maxLength={30}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-blue-200 focus:border-[#2878C7] focus:ring-2 focus:ring-blue-500/20 outline-none text-sm font-semibold text-[#172B45] shadow-2xs font-mono transition-all"
            />
            <p className="text-[11px] text-blue-800/90 leading-tight">
              {t.abhaHint}
            </p>
          </div>
        </form>

        {/* Verification Note */}
        <p className="text-[11px] text-[#64748B] text-center font-medium">
          {t.tokenNote}
        </p>
      </div>

      {/* Primary Action Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => handleSubmit()}
          className="w-full py-4 px-6 rounded-2xl bg-[#2878C7] hover:bg-[#1F67B5] active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2.5 transition-all cursor-pointer"
        >
          <span>{t.continueBtn}</span>
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default PatientRegistration;
