import React, { useState, useMemo, useEffect } from 'react';
import { User, Users, CheckCircle2, Circle, Clock, MicOff, ArrowRight, Printer, RotateCcw, MapPin, ChevronDown } from 'lucide-react';
import { Language } from '../../types';
import { getDistrictOptions, getBlocksForDistrict } from '../../data/odishaDistricts';

interface FrontDeskKioskProps {
  onStartIntake?: (patient: any) => void;
}

export const FrontDeskKiosk: React.FC<FrontDeskKioskProps> = ({
  onStartIntake,
}) => {
  const [isProxy, setIsProxy] = useState<boolean>(false);
  const [fullName, setFullName] = useState<string>('Anil Pradhan');
  const [birthYear, setBirthYear] = useState<string>('1968');
  const [deskPin, setDeskPin] = useState<string>('4726');
  const [selectedLang, setSelectedLang] = useState<Language>('en');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Kendrapara');
  const [selectedBlock, setSelectedBlock] = useState<string>('Kendrapara Sadar');

  const districtOptions = useMemo(() => getDistrictOptions(selectedLang), [selectedLang]);
  const availableBlocks = useMemo(() => getBlocksForDistrict(selectedDistrict, selectedLang), [selectedDistrict, selectedLang]);

  const handleDistrictChange = (newDistrict: string) => {
    setSelectedDistrict(newDistrict);
    const blocks = getBlocksForDistrict(newDistrict, selectedLang);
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onStartIntake) {
      onStartIntake({
        fullName,
        birthYear: Number(birthYear) || 1968,
        deskPin,
        preferredLanguage: selectedLang,
        isProxy,
        district: selectedDistrict,
        block: selectedBlock,
      });
    } else {
      alert(`Visit created! Token GM-025 printed for ${fullName}.`);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#203B38] tracking-tight">
          Let’s get the visit ready.
        </h1>
        <p className="text-sm text-[#657671] mt-1 font-medium">
          Assisted registration • Kiosk K-03 • General medicine
        </p>
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Registration Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
          <div className="p-6 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-4">
            {/* Self vs Proxy Choice */}
            <div>
              <label className="block text-xs font-bold text-[#657671] uppercase tracking-wider mb-2">
                Patient details
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setIsProxy(false)}
                  className={`p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    !isProxy
                      ? 'bg-[#E7F0E9] border-[#28665C] ring-1 ring-[#28665C] text-[#203B38]'
                      : 'bg-[#F6F7F3] border-[#DCE5DE] text-[#657671] hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <User size={18} className={!isProxy ? 'text-[#28665C]' : 'text-[#657671]'} />
                    <span className="text-sm font-bold">Self</span>
                  </div>
                  {!isProxy ? <CheckCircle2 size={18} className="text-[#28665C]" /> : <Circle size={18} className="text-slate-300" />}
                </button>

                <button
                  type="button"
                  onClick={() => setIsProxy(true)}
                  className={`p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    isProxy
                      ? 'bg-[#E7F0E9] border-[#28665C] ring-1 ring-[#28665C] text-[#203B38]'
                      : 'bg-[#F6F7F3] border-[#DCE5DE] text-[#657671] hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Users size={18} className={isProxy ? 'text-[#28665C]' : 'text-[#657671]'} />
                    <span className="text-sm font-bold">Proxy</span>
                  </div>
                  {isProxy ? <CheckCircle2 size={18} className="text-[#28665C]" /> : <Circle size={18} className="text-slate-300" />}
                </button>
              </div>
            </div>

            {/* Patient Name */}
            <div>
              <label className="block text-xs font-bold text-[#657671] uppercase tracking-wider mb-1.5">
                Patient name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-12 px-4 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] font-semibold text-sm text-[#203B38] focus:border-[#28665C] focus:bg-white focus:outline-none"
                required
              />
            </div>

            {/* Birth Year & PIN */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#657671] uppercase tracking-wider mb-1.5">
                  Year of birth
                </label>
                <input
                  type="text"
                  value={birthYear}
                  onChange={(e) => setBirthYear(e.target.value)}
                  maxLength={4}
                  className="w-full h-12 px-4 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] font-mono font-bold text-sm text-[#203B38] focus:border-[#28665C] focus:bg-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#657671] uppercase tracking-wider mb-1.5">
                  Desk-issued PIN
                </label>
                <input
                  type="text"
                  value={deskPin}
                  onChange={(e) => setDeskPin(e.target.value)}
                  maxLength={4}
                  className="w-full h-12 px-4 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] font-mono font-bold text-sm text-[#203B38] focus:border-[#28665C] focus:bg-white focus:outline-none"
                  required
                />
              </div>
            </div>

            {/* Geographic District & Block (Odisha 30 Districts Cascading) */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#657671] uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <MapPin size={12} className="text-[#28665C]" />
                  <span>District (Odisha)</span>
                </label>
                <div className="relative">
                  <select
                    value={selectedDistrict}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                    className="w-full h-12 px-3 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] font-semibold text-xs sm:text-sm text-[#203B38] focus:border-[#28665C] focus:bg-white focus:outline-none appearance-none pr-8 cursor-pointer"
                  >
                    {districtOptions.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#657671]">
                    <ChevronDown size={14} />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#657671] uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <MapPin size={12} className="text-[#28665C]" />
                  <span>Block / Village</span>
                </label>
                <div className="relative">
                  <select
                    value={selectedBlock}
                    onChange={(e) => setSelectedBlock(e.target.value)}
                    className="w-full h-12 px-3 rounded-xl bg-[#F6F7F3] border border-[#DCE5DE] font-semibold text-xs sm:text-sm text-[#203B38] focus:border-[#28665C] focus:bg-white focus:outline-none appearance-none pr-8 cursor-pointer"
                  >
                    {availableBlocks.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#657671]">
                    <ChevronDown size={14} />
                  </div>
                </div>
              </div>
            </div>

            {/* Preferred Language Buttons */}
            <div>
              <label className="block text-xs font-bold text-[#657671] uppercase tracking-wider mb-2">
                Preferred language
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'or', label: 'ଓଡ଼ିଆ' },
                  { id: 'hi', label: 'हिन्दी' },
                  { id: 'en', label: 'English' },
                ].map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setSelectedLang(l.id as Language)}
                    className={`h-11 rounded-xl text-xs font-bold border transition-all ${
                      selectedLang === l.id
                        ? 'bg-[#E7F0E9] border-[#28665C] text-[#28665C]'
                        : 'bg-[#F6F7F3] border-[#DCE5DE] text-[#657671] hover:bg-slate-50'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ABHA Sandbox Note */}
            <div className="p-3 bg-[#E7F0E9] rounded-xl text-xs text-[#28665C] font-medium">
              ABHA optional • Add later in ABDM sandbox. Never needed to start care.
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-14 rounded-2xl bg-[#28665C] hover:bg-[#20524a] active:scale-[0.99] text-white font-bold text-base shadow-sm flex items-center justify-center gap-2.5 transition-all"
          >
            <Printer size={18} />
            <span>Create visit & print token slip</span>
          </button>
        </form>

        {/* Right Column (5 cols): Assisted Context & Inactivity Card */}
        <div className="lg:col-span-5 space-y-5">
          {/* Assisted Notice */}
          <div className="p-5 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-[#203B38]">
              Assisted, not answered for.
            </h3>
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#28665C]">Volunteer V-014</p>
              <p className="text-xs text-[#657671]">Entry assistance recorded with this visit</p>
            </div>
            <p className="text-xs text-[#657671] leading-relaxed">
              Patient or guardian confirms answers and consent. Microphone stays off until consent.
            </p>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7F0E9] text-[#28665C] text-[11px] font-bold">
              <MicOff size={13} />
              <span>No audio recorded</span>
            </span>
          </div>

          {/* Inactivity Countdown Card */}
          <div className="p-5 rounded-3xl bg-[#FFF8F3] border border-[#FDBA74] space-y-3">
            <div className="flex items-center gap-2 text-[#80500C]">
              <Clock size={18} />
              <h4 className="text-sm font-bold">
                Still here? 15 seconds.
              </h4>
            </div>
            <p className="text-xs text-[#80500C] leading-relaxed">
              105 seconds inactive. At 120 seconds this patient session and local details will be cleared.
            </p>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => alert('Session renewed for 120 seconds.')}
                className="w-full h-11 rounded-xl bg-[#28665C] hover:bg-[#20524a] text-white font-bold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <span>Continue session</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFullName('');
                  setBirthYear('');
                  setDeskPin('');
                }}
                className="w-full h-10 rounded-xl bg-white hover:bg-slate-50 border border-[#DCE5DE] text-[#203B38] font-bold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <RotateCcw size={14} className="text-[#657671]" />
                <span>End & clear now</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FrontDeskKiosk;
