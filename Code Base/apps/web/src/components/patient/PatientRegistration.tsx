import React, { useState } from 'react';
import { Language, PatientProfile } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { ArrowLeft, Mic, User, Phone, Check, ArrowRight } from 'lucide-react';

interface PatientRegistrationProps {
  language: Language;
  onComplete: (profile: Partial<PatientProfile>) => void;
  onBack: () => void;
}

/**
 * Screen 4: Patient Demographic Registration (Responsive Civic Layout)
 */
export const PatientRegistration: React.FC<PatientRegistrationProps> = ({
  language,
  onComplete,
  onBack,
}) => {
  const t = TRANSLATIONS[language].registration;
  const common = TRANSLATIONS[language].common;

  const [fullName, setFullName] = useState('ରମେଶ ପଟେଲ');
  const [age, setAge] = useState<number>(58);
  const [sex, setSex] = useState<'MALE' | 'FEMALE' | 'OTHER'>('MALE');
  const [phone, setPhone] = useState('9876543210');
  const [isDictatingName, setIsDictatingName] = useState(false);

  const handleDictateName = () => {
    setIsDictatingName(true);
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      // @ts-ignore
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'or' ? 'or-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) setFullName(transcript);
        setIsDictatingName(false);
      };
      recognition.onerror = () => setIsDictatingName(false);
      recognition.start();
    } else {
      setTimeout(() => {
        setIsDictatingName(false);
      }, 1500);
    }
  };

  const handleKeypadPress = (digit: string) => {
    if (phone.length < 10) {
      setPhone((prev) => prev + digit);
    }
  };

  const handleKeypadBackspace = () => {
    setPhone((prev) => prev.slice(0, -1));
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const currentYear = new Date().getFullYear();
    const isChild = age <= 12;
    const isElderly = age >= 60;

    onComplete({
      fullName,
      age,
      yearOfBirth: currentYear - age,
      sex,
      phone,
      isChild,
      isElderly,
      preferredLanguage: language,
    });
  };

  return (
    <div className="flex flex-col justify-between select-none max-w-4xl mx-auto p-4 sm:p-6 md:p-8 space-y-6">
      
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            aria-label="Back"
          >
            <ArrowLeft size={20} />
          </button>
          <span className="text-xs sm:text-sm font-bold text-slate-500 bg-slate-100 px-3.5 py-1.5 rounded-full border border-slate-200">
            {common.step} 4 {common.of} 12
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-heading font-black text-slate-900 tracking-tight">
          {t.title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
          {t.subtitle}
        </p>
      </div>

      {/* Form Fields: 2 Columns on Tablet/Desktop */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 py-2">
        {/* Left Column: Name, Age, Sex */}
        <div className="space-y-4">
          {/* Full Name Field */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
              {t.nameLabel}
            </label>
            <div className="relative flex items-center">
              <User size={20} className="absolute left-3.5 text-slate-400" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t.namePlaceholder}
                className="w-full pl-11 pr-12 py-3.5 rounded-2xl bg-white border border-slate-300 text-slate-900 text-sm font-semibold focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 shadow-xs"
                required
              />
              <button
                type="button"
                onClick={handleDictateName}
                title="Dictate Name"
                className={`absolute right-2 p-2 rounded-xl transition-colors ${
                  isDictatingName
                    ? 'bg-red-100 text-red-600 animate-pulse'
                    : 'bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-teal-700'
                }`}
              >
                <Mic size={18} />
              </button>
            </div>
          </div>

          {/* Age Selector Slider */}
          <div className="p-4 sm:p-5 rounded-3xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs sm:text-sm font-bold text-slate-700">
                {t.ageLabel}
              </label>
              <span className="text-sm font-bold text-teal-800 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
                {age} {common.years} ({age >= 60 ? t.seniorBadge : age <= 12 ? t.childBadge : t.adultBadge})
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              value={age}
              onChange={(e) => setAge(parseInt(e.target.value, 10))}
              className="w-full accent-teal-600 bg-slate-200 h-2.5 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-500 font-bold">
              <span>1</span>
              <span>18</span>
              <span>45</span>
              <span>60+</span>
              <span>100</span>
            </div>
          </div>

          {/* Sex Selection */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
              {t.sexLabel}
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: 'MALE', label: t.male },
                { id: 'FEMALE', label: t.female },
                { id: 'OTHER', label: t.otherSex },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSex(option.id as any)}
                  className={`py-3.5 px-3 rounded-2xl text-xs sm:text-sm font-bold border-2 transition-all ${
                    sex === option.id
                      ? 'bg-teal-50 border-teal-600 text-teal-900 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Mobile Phone with Keypad */}
        <div className="space-y-3">
          <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
            {t.phoneLabel}
          </label>
          <div className="relative flex items-center mb-2">
            <span className="absolute left-3.5 text-xs text-slate-500 font-mono font-bold">
              +91
            </span>
            <input
              type="tel"
              value={phone}
              readOnly
              placeholder={t.phonePlaceholder}
              className="w-full pl-14 pr-4 py-3.5 rounded-2xl bg-white border border-slate-300 text-slate-900 font-mono text-lg font-bold tracking-widest shadow-xs"
            />
          </div>

          {/* Clean Kiosk Keypad */}
          <div className="grid grid-cols-3 gap-2 max-w-sm mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  if (k === 'C') setPhone('');
                  else if (k === '⌫') handleKeypadBackspace();
                  else handleKeypadPress(k);
                }}
                className="py-3 rounded-2xl bg-white hover:bg-slate-100 active:scale-95 text-slate-900 font-mono font-bold text-base border border-slate-200 shadow-xs transition-all"
              >
                {k}
              </button>
            ))}
          </div>
        </div>
      </form>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => handleSubmit()}
          className="w-full py-4 sm:py-5 px-6 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-heading font-bold text-base sm:text-lg shadow-lg shadow-teal-700/20 flex items-center justify-center gap-2.5 transition-all"
        >
          <span>{t.continueBtn}</span>
          <ArrowRight size={22} />
        </button>
      </div>

    </div>
  );
};

export default PatientRegistration;
