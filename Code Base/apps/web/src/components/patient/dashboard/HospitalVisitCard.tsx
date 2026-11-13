import React, { useState, useEffect } from 'react';
import { Building2, Clock, ChevronRight } from 'lucide-react';
import { Language } from '../../../types';
import { clinicalStore } from '../../../services/clinicalStore';

interface HospitalVisitCardProps {
  tokenNumber?: number | null;
  department?: string;
  queuePosition?: string;
  estimatedWait?: string;
  statusLabel?: 'Waiting' | 'Nurse Station' | 'In Consultation' | 'Completed';
  language?: Language;
  assignedChamber?: string;
  assignedDoctorName?: string;
  onViewDetails?: () => void;
}

export const HospitalVisitCard: React.FC<HospitalVisitCardProps> = ({
  tokenNumber,
  department = 'General Medicine',
  queuePosition = '3rd',
  estimatedWait = '~10 min',
  statusLabel = 'Waiting',
  language = 'en',
  assignedChamber,
  assignedDoctorName,
  onViewDetails,
}) => {
  const hasActiveVisit = Boolean(tokenNumber);

  // Dynamically resolve chamber and doctor from clinicalStore or props
  const [liveChamber, setLiveChamber] = useState<string>(() => {
    if (!tokenNumber) return assignedChamber || 'Chamber 3 (Dr. Jena)';
    const item = clinicalStore.getQueue().find((q) => q.tokenNumber === tokenNumber);
    return item?.assignedChamber || assignedChamber || 'Chamber 3 (Dr. Jena)';
  });

  const [liveDoctor, setLiveDoctor] = useState<string>(() => {
    if (!tokenNumber) return assignedDoctorName || 'Dr. Debi Prasad Jena, MD';
    const item = clinicalStore.getQueue().find((q) => q.tokenNumber === tokenNumber);
    if (item?.assignedDoctorName) return item.assignedDoctorName;
    const ch = item?.assignedChamber || assignedChamber || 'Chamber 3 (Dr. Jena)';
    if (ch.includes('Chamber 1')) return 'Duty Emergency Physician, MD';
    if (ch.includes('Chamber 2')) return 'Dr. A. K. Mishra, MD';
    return 'Dr. Debi Prasad Jena, MD';
  });

  useEffect(() => {
    if (!tokenNumber) return;
    const syncItem = () => {
      const item = clinicalStore.getQueue().find((q) => q.tokenNumber === tokenNumber);
      if (item) {
        if (item.assignedChamber) {
          setLiveChamber(item.assignedChamber);
          let doc = item.assignedDoctorName;
          if (!doc) {
            if (item.assignedChamber.includes('Chamber 1')) doc = 'Duty Emergency Physician, MD';
            else if (item.assignedChamber.includes('Chamber 2')) doc = 'Dr. A. K. Mishra, MD';
            else doc = 'Dr. Debi Prasad Jena, MD';
          }
          setLiveDoctor(doc);
        }
      }
    };
    syncItem();

    const unsubscribe = clinicalStore.subscribe((event) => {
      if (
        event.type === 'QUEUE_UPDATED' ||
        event.type === 'VITALS_LOGGED' ||
        event.type === 'PATIENT_CALLED'
      ) {
        syncItem();
      }
    });

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'acumed_live_queue_v1') {
        syncItem();
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      unsubscribe();
      window.removeEventListener('storage', handleStorage);
    };
  }, [tokenNumber]);

  useEffect(() => {
    if (assignedChamber) setLiveChamber(assignedChamber);
  }, [assignedChamber]);

  useEffect(() => {
    if (assignedDoctorName) setLiveDoctor(assignedDoctorName);
  }, [assignedDoctorName]);

  const t = {
    en: {
      sectionTitle: hasActiveVisit ? 'Your Hospital Visit' : 'Hospital Visit & OPD',
      token: `Token #${tokenNumber}`,
      dept: department,
      status: statusLabel,
      queuePos: `Queue Position: ${queuePosition}`,
      estWait: `Est. Wait: ${estimatedWait}`,
      viewDetails: 'View Details',
      noVisitBadge: 'No Active Visit',
      noVisitTitle: 'Visiting Hospital Today?',
      noVisitDesc: 'Book an OPD consultation token or check in for priority care.',
      bookTokenBtn: 'Check In / Book Token',
    },
    or: {
      sectionTitle: hasActiveVisit ? 'ଆପଣଙ୍କ ଡାକ୍ତରଖାନା ଭିଜିଟ୍' : 'ଡାକ୍ତରଖାନା ଭିଜିଟ୍ ଓ ଓପିଡି',
      token: `ଟୋକନ୍ #${tokenNumber}`,
      dept: department === 'General Medicine' ? 'ଜେନେରାଲ୍ ମେଡିସିନ୍' : department,
      status: statusLabel === 'Waiting' ? 'ଅପେକ୍ଷା' : statusLabel,
      queuePos: `ଧାଡ଼ି କ୍ରମ: ${queuePosition}`,
      estWait: `ଆନୁମାନିକ ସମୟ: ${estimatedWait}`,
      viewDetails: 'ବିସ୍ତୃତ ଦେଖନ୍ତୁ',
      noVisitBadge: 'କୌଣସି ଭିଜିଟ୍ ନାହିଁ',
      noVisitTitle: 'ଆଜି ଡାକ୍ତରଖାନା ଯିବେ କି?',
      noVisitDesc: 'ଓପିଡି ଟୋକନ୍ ପଞ୍ଜୀକରଣ କରନ୍ତୁ ବା ଜରୁରୀକାଳୀନ ଯାଞ୍ଚ ପାଇଁ ଚେକ୍-ଇନ୍ କରନ୍ତୁ।',
      bookTokenBtn: 'ଚେକ୍-ଇନ୍ / ଟୋକନ୍ ନିଅନ୍ତୁ',
    },
    hi: {
      sectionTitle: hasActiveVisit ? 'आपकी अस्पताल विज़िट' : 'अस्पताल विज़िट व ओपीडी',
      token: `टोकन #${tokenNumber}`,
      dept: department === 'General Medicine' ? 'जनरल मेडिसिन' : department,
      status: statusLabel === 'Waiting' ? 'प्रतीक्षारत' : statusLabel,
      queuePos: `पंक्ति क्रम: ${queuePosition}`,
      estWait: `अनुमानित प्रतीक्षा: ${estimatedWait}`,
      viewDetails: 'विवरण देखें',
      noVisitBadge: 'सक्रिय विज़िट नहीं',
      noVisitTitle: 'क्या आज अस्पताल जाना है?',
      noVisitDesc: 'ओपीडी परामर्श हेतु टोकन प्राप्त करें या तुरंत चेक-इन करें।',
      bookTokenBtn: 'चेक-इन / टोकन लें',
    },
  }[language] || {
    sectionTitle: hasActiveVisit ? 'Your Hospital Visit' : 'Hospital Visit & OPD',
    token: `Token #${tokenNumber}`,
    dept: department,
    status: statusLabel,
    queuePos: `Queue Position: ${queuePosition}`,
    estWait: `Est. Wait: ${estimatedWait}`,
    viewDetails: 'View Details',
    noVisitBadge: 'No Active Visit',
    noVisitTitle: 'Visiting Hospital Today?',
    noVisitDesc: 'Book an OPD consultation token or check in for priority care.',
    bookTokenBtn: 'Check In / Book Token',
  };

  return (
    <div 
      onClick={onViewDetails}
      className="w-full relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#175296] via-[#1F67B5] to-[#2878C7] text-white p-5 shadow-md shadow-blue-900/15 cursor-pointer hover:shadow-lg hover:brightness-105 active:scale-[0.99] transition-all select-none"
    >
      {/* Background Architectural Hospital Illustration Blend */}
      <div
        className="absolute right-0 bottom-0 top-0 w-1/2 pointer-events-none select-none opacity-20 mix-blend-screen flex items-end justify-end overflow-hidden"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 320 220"
          className="w-full h-full object-cover"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Main Hospital Building Structure */}
          <rect x="90" y="40" width="160" height="180" rx="6" fill="#FFFFFF" fillOpacity="0.4" />
          <rect x="30" y="90" width="80" height="130" rx="4" fill="#FFFFFF" fillOpacity="0.3" />
          <rect x="230" y="80" width="80" height="140" rx="4" fill="#FFFFFF" fillOpacity="0.35" />

          {/* Roof Heliport / Penthouse & Cross */}
          <rect x="140" y="20" width="60" height="20" rx="3" fill="#FFFFFF" fillOpacity="0.5" />
          {/* Medical Cross Sign */}
          <rect x="165" y="24" width="10" height="12" fill="#FFFFFF" />
          <rect x="161" y="27" width="18" height="6" fill="#FFFFFF" />

          {/* Window Grid Matrices */}
          <g fill="#FFFFFF" fillOpacity="0.75">
            {/* Main Center Windows */}
            <rect x="105" y="55" width="20" height="16" rx="2" />
            <rect x="135" y="55" width="20" height="16" rx="2" />
            <rect x="185" y="55" width="20" height="16" rx="2" />
            <rect x="215" y="55" width="20" height="16" rx="2" />

            <rect x="105" y="85" width="20" height="16" rx="2" />
            <rect x="135" y="85" width="20" height="16" rx="2" />
            <rect x="185" y="85" width="20" height="16" rx="2" />
            <rect x="215" y="85" width="20" height="16" rx="2" />

            <rect x="105" y="115" width="20" height="16" rx="2" />
            <rect x="135" y="115" width="20" height="16" rx="2" />
            <rect x="185" y="115" width="20" height="16" rx="2" />
            <rect x="215" y="115" width="20" height="16" rx="2" />

            <rect x="105" y="145" width="20" height="16" rx="2" />
            <rect x="135" y="145" width="20" height="16" rx="2" />
            <rect x="185" y="145" width="20" height="16" rx="2" />
            <rect x="215" y="145" width="20" height="16" rx="2" />

            {/* Left Wing Windows */}
            <rect x="42" y="105" width="16" height="14" rx="2" />
            <rect x="68" y="105" width="16" height="14" rx="2" />
            <rect x="42" y="130" width="16" height="14" rx="2" />
            <rect x="68" y="130" width="16" height="14" rx="2" />

            {/* Right Wing Windows */}
            <rect x="245" y="100" width="16" height="14" rx="2" />
            <rect x="275" y="100" width="16" height="14" rx="2" />
            <rect x="245" y="125" width="16" height="14" rx="2" />
            <rect x="275" y="125" width="16" height="14" rx="2" />
          </g>

          {/* Hospital Entrance Glass Doors */}
          <rect x="150" y="180" width="40" height="40" rx="3" fill="#FFFFFF" fillOpacity="0.8" />
          <line x1="170" y1="180" x2="170" y2="220" stroke="#175296" strokeWidth="2" />

          {/* Landscaped Foliage Silhouettes */}
          <circle cx="25" cy="205" r="22" fill="#FFFFFF" fillOpacity="0.25" />
          <circle cx="85" cy="210" r="18" fill="#FFFFFF" fillOpacity="0.25" />
          <circle cx="300" cy="205" r="24" fill="#FFFFFF" fillOpacity="0.25" />
        </svg>
      </div>

      {/* Foreground Interactive Content */}
      <div className="relative z-10 flex flex-col justify-between h-full gap-3">
        {hasActiveVisit ? (
          <>
            {/* Top Header Row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-white/20 backdrop-blur-xs flex items-center justify-center">
                  <Building2 size={16} className="text-white" />
                </div>
                <span className="text-sm font-medium text-white/90 tracking-wide">
                  {t.sectionTitle}
                </span>
              </div>

              {/* Status Badge Pill (Green Waiting) */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#15803D]/85 backdrop-blur-xs border border-emerald-400/30 text-white text-[11px] font-semibold shadow-2xs">
                <Clock size={12} className="text-emerald-200" />
                <span>{t.status}</span>
              </div>
            </div>

            {/* Middle: Prominent Token & Department */}
            <div className="pt-1">
              <h3 className="text-3xl font-extrabold tracking-tight leading-none text-white drop-shadow-2xs">
                {t.token}
              </h3>
              <p className="text-sm font-medium text-white/95 mt-1">
                {t.dept} • {liveChamber}
              </p>
              <p className="text-xs text-blue-100 font-medium mt-0.5">
                Attending: {liveDoctor}
              </p>
            </div>

            {/* Progress Bar (Visual representation of queue progress) */}
            <div className="w-full bg-white/25 rounded-full h-1.5 overflow-hidden my-1">
              <div
                className="bg-[#299764] h-full rounded-full transition-all duration-500 shadow-sm"
                style={{ width: '45%' }}
              />
            </div>

            {/* Bottom Details Row */}
            <div className="flex items-center justify-between text-xs pt-0.5">
              <div className="flex items-center gap-1.5 text-white/90 font-medium">
                <span>{t.queuePos}</span>
                <span className="text-white/40">|</span>
                <span className="text-white/80">{t.estWait}</span>
              </div>

              <div className="inline-flex items-center gap-1 font-semibold text-white group">
                <span>{t.viewDetails}</span>
                <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Top Header Row for No Active Visit */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-white/20 backdrop-blur-xs flex items-center justify-center">
                  <Building2 size={16} className="text-white" />
                </div>
                <span className="text-sm font-medium text-white/90 tracking-wide">
                  {t.sectionTitle}
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-white/90 text-[11px] font-medium border border-white/20">
                <span>{t.noVisitBadge}</span>
              </div>
            </div>

            {/* Middle: Friendly Check-In Call to Action */}
            <div className="pt-1 space-y-1">
              <h3 className="text-2xl font-black tracking-tight leading-tight text-white drop-shadow-2xs">
                {t.noVisitTitle}
              </h3>
              <p className="text-xs sm:text-sm font-medium text-white/85 leading-snug">
                {t.noVisitDesc}
              </p>
            </div>

            {/* Bottom Details Row */}
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-white/70 text-[11px] font-medium">District Hospital, Kendrapara</span>
              <div className="inline-flex items-center gap-1 font-bold text-white bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-xl transition-all group">
                <span>{t.bookTokenBtn}</span>
                <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

