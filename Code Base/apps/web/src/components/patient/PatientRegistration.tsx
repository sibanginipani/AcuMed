import React, { useState } from 'react';
import { Language, PatientProfile } from '../../types';
import { ArrowLeft, Mic, User, Calendar, Phone, Check } from 'lucide-react';

interface PatientRegistrationProps {
  language: Language;
  onComplete: (profile: Partial<PatientProfile>) => void;
  onBack: () => void;
}

/**
 * Patient Registration Screen (Screen 4)
 * 
 * Touchscreen Kiosk Optimization:
 * Many rural patients or elderly individuals struggle with tiny on-screen QWERTY keyboards.
 * This screen provides:
 * 1. Large, finger-friendly touch targets.
 * 2. Voice-assisted name dictation button.
 * 3. Year of birth quick chips (e.g., 1968, 1975, 1990, 2005) or direct age slider.
 * 4. Dedicated numeric keypad for the 10-digit mobile number.
 */
export const PatientRegistration: React.FC<PatientRegistrationProps> = ({
  language,
  onComplete,
  onBack,
}) => {
  const [fullName, setFullName] = useState('Ramesh Patel');
  const [age, setAge] = useState<number>(58);
  const [sex, setSex] = useState<'MALE' | 'FEMALE' | 'OTHER'>('MALE');
  const [phone, setPhone] = useState('9876543210');
  const [isDictatingName, setIsDictatingName] = useState(false);

  const handleDictateName = () => {
    setIsDictatingName(true);
    // Voice recognition simulation or Web Speech API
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
    <div className="flex flex-col h-full max-w-md mx-auto p-6 justify-between select-none overflow-y-auto">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <span className="text-xs font-mono text-neutral-500">Step 4 of 10</span>
        </div>

        <h2 className="text-xl font-heading font-bold text-white tracking-tight">
          ରୋଗୀ ପଞ୍ଜୀକରଣ (Patient Registration)
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          ଆପଣଙ୍କ ନାମ, ବୟସ ଓ ମୋବାଇଲ୍ ନମ୍ବର ଦିଅନ୍ତୁ • Basic Patient Profile
        </p>
      </div>

      {/* Form Fields */}
      <form onSubmit={handleSubmit} className="my-auto space-y-4 py-3">
        {/* Full Name Field with Voice Dictation */}
        <div>
          <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
            ପୂରା ନାମ / Full Name
          </label>
          <div className="relative flex items-center">
            <User size={16} className="absolute left-3.5 text-neutral-500" />
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Ramesh Patel"
              className="w-full pl-10 pr-12 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-white text-sm focus:outline-none focus:border-teal-500 transition-colors"
              required
            />
            <button
              type="button"
              onClick={handleDictateName}
              title="Dictate your name"
              className={`absolute right-2 p-2 rounded-lg transition-colors ${
                isDictatingName
                  ? 'bg-red-500/20 text-red-400 animate-pulse'
                  : 'bg-teal-500/10 text-teal-300 hover:bg-teal-500/20'
              }`}
            >
              <Mic size={16} />
            </button>
          </div>
        </div>

        {/* Age Selector & Quick Slider */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              ବୟସ / Age
            </label>
            <span className="text-sm font-bold text-teal-400 font-mono">
              {age} Years ({58 >= 60 ? 'Senior' : 'Adult'})
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={100}
            value={age}
            onChange={(e) => setAge(parseInt(e.target.value, 10))}
            className="w-full accent-teal-400 bg-neutral-800 h-2 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-neutral-500 mt-1 font-mono">
            <span>1 yr</span>
            <span>18 yrs</span>
            <span>45 yrs</span>
            <span>60+ yrs (Senior)</span>
            <span>100 yrs</span>
          </div>
        </div>

        {/* Sex Selection */}
        <div>
          <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
            ଲିଙ୍ଗ / Sex
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'MALE', label: 'ପୁରୁଷ (Male)' },
              { id: 'FEMALE', label: 'ମହିଳା (Female)' },
              { id: 'OTHER', label: 'ଅନ୍ୟାନ୍ୟ (Other)' },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setSex(option.id as any)}
                className={`py-2.5 px-2 rounded-xl text-xs font-semibold border transition-all ${
                  sex === option.id
                    ? 'bg-teal-500/20 border-teal-400 text-teal-300 shadow-[0_0_12px_rgba(20,184,166,0.2)]'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Phone Number */}
        <div>
          <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
            ମୋବାଇଲ୍ ନମ୍ବର / Mobile Phone (SMS OPD Token)
          </label>
          <div className="relative flex items-center mb-2">
            <span className="absolute left-3.5 text-xs text-neutral-400 font-mono">
              +91
            </span>
            <input
              type="tel"
              value={phone}
              readOnly
              placeholder="Enter 10-digit number"
              className="w-full pl-14 pr-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-white font-mono text-base tracking-widest focus:outline-none focus:border-teal-500"
            />
          </div>

          {/* Quick On-Screen Keypad for Kiosk */}
          <div className="grid grid-cols-3 gap-1.5 max-w-xs mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  if (k === 'C') setPhone('');
                  else if (k === '⌫') handleKeypadBackspace();
                  else handleKeypadPress(k);
                }}
                className="py-2.5 rounded-lg bg-neutral-800/80 hover:bg-neutral-700 text-white font-mono font-bold text-sm border border-white/5 active:scale-95 transition-transform"
              >
                {k}
              </button>
            ))}
          </div>
        </div>
      </form>

      {/* Submit Button */}
      <div className="pt-3 pb-2">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-neutral-950 font-heading font-bold text-base shadow-[0_8px_25px_rgba(20,184,166,0.35)] transition-all duration-200 active:scale-[0.98]"
        >
          ପରବର୍ତ୍ତୀ ସୋପାନ / Proceed to Safety Screen &rarr;
        </button>
      </div>
    </div>
  );
};

export default PatientRegistration;
