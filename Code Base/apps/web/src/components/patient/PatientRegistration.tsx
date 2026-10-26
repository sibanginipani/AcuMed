import React, { useState } from 'react';
import { Language, PatientProfile } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { ArrowRight, Delete, KeyRound, Phone, User } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface PatientRegistrationProps {
  language: Language;
  onComplete: (profile: Partial<PatientProfile>) => void;
  onBack: () => void;
}

/**
 * Screen 4: Quick Patient Registration
 * Exact 1:1 implementation of Figma 'Quick patient registration.svg'
 */
export const PatientRegistration: React.FC<PatientRegistrationProps> = ({
  language,
  onComplete,
}) => {
  const [fullName, setFullName] = useState(language === 'or' ? 'ରମେଶ ପଟେଲ' : 'Anil Pradhan');
  const [yearOfBirth, setYearOfBirth] = useState('1968');
  const [authMode, setAuthMode] = useState<'PIN' | 'PHONE'>('PIN');
  const [deskPin, setDeskPin] = useState('4726');
  const [phoneNumber, setPhoneNumber] = useState('9876543210');

  const handleKeyPress = (num: string) => {
    if (authMode === 'PIN') {
      if (deskPin.length < 4) setDeskPin((prev) => prev + num);
    } else {
      if (phoneNumber.length < 10) setPhoneNumber((prev) => prev + num);
    }
  };

  const handleKeyDelete = () => {
    if (authMode === 'PIN') {
      setDeskPin((prev) => prev.slice(0, -1));
    } else {
      setPhoneNumber((prev) => prev.slice(0, -1));
    }
  };

  const handleSubmit = () => {
    const birthYear = parseInt(yearOfBirth, 10) || 1968;
    const currentYear = new Date().getFullYear();
    const computedAge = currentYear - birthYear;

    onComplete({
      fullName,
      yearOfBirth: birthYear,
      age: computedAge > 0 && computedAge < 120 ? computedAge : 58,
      sex: 'MALE',
      phone: authMode === 'PHONE' ? phoneNumber : '9876543210',
    });
  };

  return (
    <div className="flex flex-col justify-between flex-1 py-1">
      
      <div>
        {/* Eyebrow & Title */}
        <div className="mb-3">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#657671] block mb-1">
            {language === 'or' ? 'ରୋଗୀଙ୍କ ବିବରଣୀ' : language === 'hi' ? 'मरीज का विवरण' : 'ABOUT THE PATIENT'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-heading font-black text-[#203B38] tracking-tight">
            {language === 'or' ? 'କିଛି ସାଧାରଣ ତଥ୍ୟ।' : language === 'hi' ? 'कुछ बुनियादी विवरण।' : 'A few details.'}
          </h1>
          <p className="text-xs text-[#657671] font-medium mt-1">
            {language === 'or' ? 'ଡାକ୍ତର ଯେପରି ଜାଣିପାରିବେ କାହାକୁ ଚିକିତ୍ସା ଦିଆଯାଉଛି।' : language === 'hi' ? 'ताकि डॉक्टर जान सकें कि किसे देखना है।' : 'So your care team knows who to see.'}
          </p>
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          promptText={language === 'or' ? 'ଏହା ଶୁଣନ୍ତୁ' : language === 'hi' ? 'इसे सुनें' : 'Listen to this'}
          speechText={language === 'or' ? 'ରୋଗୀଙ୍କ ନାମ ଓ ଜନ୍ମ ବର୍ଷ ଦିଅନ୍ତୁ।' : 'Enter patient name and birth year.'}
          language={language}
        />

        {/* Form Inputs */}
        <div className="space-y-3 my-2">
          {/* Patient's Name */}
          <div>
            <label className="text-xs font-bold text-[#203B38] block mb-1">
              {language === 'or' ? 'ରୋଗୀଙ୍କ ପୂରା ନାମ' : language === 'hi' ? 'मरीज का पूरा नाम' : "Patient's name"}
            </label>
            <div className="relative">
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-white border border-[#DCE5DE] focus:border-[#203B38] focus:ring-1 focus:ring-[#203B38] outline-none text-base font-bold text-[#203B38] shadow-xs"
              />
            </div>
          </div>

          {/* Year of birth */}
          <div>
            <label className="text-xs font-bold text-[#203B38] block mb-1">
              {language === 'or' ? 'ଜନ୍ମ ବର୍ଷ' : language === 'hi' ? 'जन्म वर्ष' : 'Year of birth'}
            </label>
            <input
              type="text"
              value={yearOfBirth}
              onChange={(e) => setYearOfBirth(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-white border border-[#DCE5DE] focus:border-[#203B38] focus:ring-1 focus:ring-[#203B38] outline-none text-base font-bold text-[#203B38] shadow-xs font-mono"
            />
            <span className="text-[11px] text-[#657671] block mt-1">
              {language === 'or' ? 'ଆନୁମାନିକ ବର୍ଷ ଚଳିବ। ଅନିଶ୍ଚିତ ହେଲେ ସହାୟକଙ୍କୁ ପଚାରନ୍ତୁ।' : language === 'hi' ? 'अनुमानित वर्ष भी चलेगा। यदि अनिश्चित हैं तो सहायक से पूछें।' : 'Approximate is okay. Ask a helper if unsure.'}
            </span>
          </div>

          {/* Verification Tab: Desk PIN vs Phone */}
          <div className="pt-1">
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-200/60 border border-[#DCE5DE]">
              <button
                type="button"
                onClick={() => setAuthMode('PIN')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  authMode === 'PIN' ? 'bg-white text-[#203B38] shadow-xs font-black' : 'text-[#657671]'
                }`}
              >
                <KeyRound size={14} />
                <span>Desk PIN</span>
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('PHONE')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  authMode === 'PHONE' ? 'bg-white text-[#203B38] shadow-xs font-black' : 'text-[#657671]'
                }`}
              >
                <Phone size={14} />
                <span>Phone</span>
              </button>
            </div>

            {/* Display active PIN or Phone value */}
            <div className="mt-2 p-3 rounded-2xl bg-white border border-[#DCE5DE] flex items-center justify-between font-mono font-black text-lg text-[#203B38] shadow-xs">
              <span>{authMode === 'PIN' ? 'PIN:' : 'Mobile:'}</span>
              <span className="tracking-widest">
                {authMode === 'PIN' ? (deskPin || '----') : (phoneNumber || '----------')}
              </span>
            </div>

            {/* On-screen touch keypad (3x4) */}
            <div className="grid grid-cols-3 gap-1.5 mt-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleKeyPress(digit)}
                  className="py-2.5 rounded-xl bg-white border border-[#DCE5DE] hover:bg-[#E8F1EC] active:scale-95 text-base font-bold text-[#203B38] shadow-xs transition-all"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  if (authMode === 'PIN') setDeskPin('');
                  else setPhoneNumber('');
                }}
                className="py-2.5 rounded-xl bg-slate-100 border border-[#DCE5DE] hover:bg-slate-200 text-xs font-bold text-[#657671] transition-all"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => handleKeyPress('0')}
                className="py-2.5 rounded-xl bg-white border border-[#DCE5DE] hover:bg-[#E8F1EC] active:scale-95 text-base font-bold text-[#203B38] shadow-xs transition-all"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleKeyDelete}
                className="py-2.5 rounded-xl bg-slate-100 border border-[#DCE5DE] hover:bg-slate-200 text-[#657671] flex items-center justify-center transition-all"
                title="Backspace"
              >
                <Delete size={18} />
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Primary Action Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full py-4 px-6 rounded-2xl bg-[#28665C] hover:bg-[#203B38] active:scale-[0.99] text-white font-heading font-bold text-base shadow-lg shadow-[#28665C]/20 flex items-center justify-center gap-2.5 transition-all"
        >
          <ArrowRight size={20} />
          <span>{language === 'or' ? 'ସୁରକ୍ଷା ଯାଞ୍ଚକୁ ଯାଆନ୍ତୁ' : language === 'hi' ? 'सुरक्षा जांच पर जाएं' : 'Continue to safety check'}</span>
        </button>
      </div>

    </div>
  );
};

export default PatientRegistration;
