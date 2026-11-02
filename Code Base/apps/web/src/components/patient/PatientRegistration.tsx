import React, { useState } from 'react';
import { Language, PatientProfile } from '../../types';
import { ArrowRight, Delete, KeyRound, Phone, User, Calendar, Check } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface PatientRegistrationProps {
  language: Language;
  initialProfile?: Partial<PatientProfile>;
  onComplete: (profile: Partial<PatientProfile>) => void;
  onBack: () => void;
}

/**
 * Screen 4: Quick Patient Registration (Kendrapara District Hospital Design)
 */
export const PatientRegistration: React.FC<PatientRegistrationProps> = ({
  language,
  initialProfile,
  onComplete,
}) => {
  const [fullName, setFullName] = useState(
    initialProfile?.fullName || (language === 'or' ? 'ଅନିଲ ପ୍ରଧାନ' : 'Anil Pradhan')
  );
  const [yearOfBirth, setYearOfBirth] = useState(initialProfile?.yearOfBirth?.toString() || '1968');
  const [sex, setSex] = useState<'MALE' | 'FEMALE' | 'OTHER'>(initialProfile?.sex || 'MALE');
  const [phoneNumber, setPhoneNumber] = useState(initialProfile?.phone || '9876543210');

  const handleSubmit = () => {
    const birthYear = parseInt(yearOfBirth, 10) || 1968;
    const currentYear = new Date().getFullYear();
    const computedAge = currentYear - birthYear;

    onComplete({
      fullName: fullName.trim() || 'Anil Pradhan',
      yearOfBirth: birthYear,
      age: computedAge > 0 && computedAge < 120 ? computedAge : 58,
      sex,
      phone: phoneNumber.trim() || '9876543210',
    });
  };

  return (
    <div className="flex flex-col justify-between flex-1 py-1 space-y-4">
      <div className="space-y-3">
        {/* Eyebrow & Title */}
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2878C7] block mb-1">
            {language === 'or' ? 'ରୋଗୀ ପଞ୍ଜୀକରଣ • ବିବରଣୀ' : language === 'hi' ? 'मरीज पंजीकरण • विवरण' : 'PATIENT REGISTRATION • DETAILS'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#172B45] tracking-tight">
            {language === 'or' ? 'ରୋଗୀଙ୍କ ସାଧାରଣ ତଥ୍ୟ।' : language === 'hi' ? 'बुनियादी विवरण दर्ज करें।' : 'Patient basic details.'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] font-medium mt-1">
            {language === 'or' ? 'କେନ୍ଦ୍ରାପଡ଼ା ଓପିଡି ପରାମର୍ଶ ଟୋକନ୍ ପାଇଁ ନାମ ଓ ଜନ୍ମ ବର୍ଷ ଦିଅନ୍ତୁ।' : language === 'hi' ? 'ताकि डॉक्टर व ओपीडी काउंटर आपके नाम से टोकन जारी कर सकें।' : 'Entered details will appear on your Kendrapara OPD token & doctor slip.'}
          </p>
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          promptText={language === 'or' ? 'ଏହା ଶୁଣନ୍ତୁ' : language === 'hi' ? 'इसे सुनें' : 'Listen to this'}
          speechText={language === 'or' ? 'ରୋଗୀଙ୍କ ନାମ, ଜନ୍ମ ବର୍ଷ ଏବଂ ମୋବାଇଲ୍ ନମ୍ବର ଯାଞ୍ଚ କରନ୍ତୁ।' : 'Enter patient name, birth year and contact number.'}
          language={language}
        />

        {/* Form Inputs */}
        <div className="space-y-3 my-1">
          {/* Patient's Name */}
          <div>
            <label className="text-xs font-bold text-[#172B45] block mb-1">
              {language === 'or' ? 'ରୋଗୀଙ୍କ ପୂରା ନାମ' : language === 'hi' ? 'मरीज का पूरा नाम' : "Patient's Full Name"}
            </label>
            <div className="relative">
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Anil Pradhan"
                className="w-full px-4 py-3 rounded-2xl bg-white border border-[#E4EAF2] focus:border-[#2878C7] focus:ring-2 focus:ring-[#2878C7]/15 outline-none text-base font-bold text-[#172B45] shadow-2xs"
              />
            </div>
          </div>

          {/* Year of Birth & Sex (2 Columns) */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#172B45] block mb-1">
                {language === 'or' ? 'ଜନ୍ମ ବର୍ଷ' : language === 'hi' ? 'जन्म वर्ष' : 'Year of Birth'}
              </label>
              <input
                type="number"
                value={yearOfBirth}
                onChange={(e) => setYearOfBirth(e.target.value)}
                placeholder="1968"
                className="w-full px-4 py-3 rounded-2xl bg-white border border-[#E4EAF2] focus:border-[#2878C7] focus:ring-2 focus:ring-[#2878C7]/15 outline-none text-base font-bold text-[#172B45] shadow-2xs"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#172B45] block mb-1">
                {language === 'or' ? 'ଲିଙ୍ଗ' : language === 'hi' ? 'लिंग' : 'Gender'}
              </label>
              <div className="flex bg-[#F5F7FB] rounded-2xl p-1 border border-[#E4EAF2] gap-1 h-[48px] items-center">
                {(['MALE', 'FEMALE', 'OTHER'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setSex(g)}
                    className={`flex-1 h-full rounded-xl text-xs font-bold transition-all ${
                      sex === g ? 'bg-[#2878C7] text-white shadow-xs' : 'text-[#64748B] hover:text-[#172B45]'
                    }`}
                  >
                    {g === 'MALE' ? 'M' : g === 'FEMALE' ? 'F' : 'O'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Phone Number */}
          <div>
            <label className="text-xs font-bold text-[#172B45] block mb-1">
              {language === 'or' ? 'ମୋବାଇଲ୍ ନମ୍ବର (SMS ସତର୍କତା)' : language === 'hi' ? 'मोबाइल नंबर (एसएमएस के लिए)' : 'Mobile Number (for SMS & Queue Alerts)'}
            </label>
            <div className="relative">
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="9876543210"
                maxLength={10}
                className="w-full px-4 py-3 rounded-2xl bg-white border border-[#E4EAF2] focus:border-[#2878C7] focus:ring-2 focus:ring-[#2878C7]/15 outline-none text-base font-bold text-[#172B45] shadow-2xs font-mono"
              />
            </div>
          </div>
        </div>

        {/* Verification Note */}
        <p className="text-[11px] text-[#64748B] text-center font-medium">
          {language === 'or' ? 'ଡାକ୍ତରଖାନା କାଉଣ୍ଟର ୨ ରେ ଏହି ନାମରେ ଟୋକନ୍ ଡକାଯିବ।' : 'This token number will be called at OPD Consultation Counter.'}
        </p>
      </div>

      {/* Primary Action Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full py-4 px-6 rounded-2xl bg-[#2878C7] hover:bg-[#1F67B5] active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2.5 transition-all cursor-pointer"
        >
          <span>{language === 'or' ? 'ଆଗକୁ ବଢ଼ନ୍ତୁ (ସୁରକ୍ଷା ଯାଞ୍ଚ)' : language === 'hi' ? 'आगे बढ़ें (सुरक्षा जांच)' : 'Continue to Safety Check'}</span>
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default PatientRegistration;
