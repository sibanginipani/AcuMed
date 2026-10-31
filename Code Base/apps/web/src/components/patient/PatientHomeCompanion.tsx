/**
 * ==============================================================================
 * District Hospital, Kendrapara — Patient Healthcare Dashboard
 * File: src/components/patient/PatientHomeCompanion.tsx
 *
 * Implements the approved UI/UX reference design from the hospital design prompt:
 * - 1. Page Background: #F5F7FB, Card Background: #FFFFFF, Border: #E5EBF3
 * - 2. Typography: Inter / clean sans-serif with readable, patient-friendly weights
 * - 3. Header: Medical app logo (cross + ECG), Home, Kendrapara District Hospital,
 *      notification icon with unread red dot, and profile avatar with green online dot.
 * - 4. Patient Welcome Card: "Hello, Anil Pradhan 👋", "Take care of your health today",
 *      Token #24 • General Medicine, 6-day adherence streak, and minimal outlined heart
 *      illustration with ECG waveform passing through it.
 * - 5. Cardiac Health & Vital Status Card: "View Details →", 94% Normal with horizontal
 *      progress bar (NO circular ring), teal ECG wave, Normal Sinus Rhythm & Aorta Stable,
 *      vertical analytics bar chart and SpO₂ 98%.
 * - 6. Quick Health Metric Cards: 3 horizontal cards (Heart, Lungs, Glucose) with subtle accents.
 * - 7. Patient Vitals & Telemetry: 4 vital cards in responsive grid (BP, HR, GRBS, SpO₂)
 *      with Live Sync status indicator.
 * - 8. Oxygen Saturation Summary Card: O₂ badge, 98% Optimal, smooth flowing wave, arrow.
 * - 9. Bottom Navigation Bar: Fixed, rounded container with Home active pill highlight,
 *      floating circular '+' action button, Hospital Visit label, and Records button.
 * ==============================================================================
 */

import React, { useState } from 'react';
import { Language, PatientProfile } from '../../types';
import { Header } from './dashboard/Header';
import { PatientWelcomeCard } from './dashboard/PatientWelcomeCard';
import { CardiacHealthCard } from './dashboard/CardiacHealthCard';
import { QuickHealthMetric } from './dashboard/QuickHealthMetric';
import { PatientVitalsSection } from './dashboard/PatientVitalsSection';
import { OxygenSaturationCard } from './dashboard/OxygenSaturationCard';
import { BottomNavigation, NavigationTab } from './dashboard/BottomNavigation';

// Modals for functional interactivity
import { NotificationModal } from './dashboard/modals/NotificationModal';
import { PatientProfileModal } from './dashboard/modals/PatientProfileModal';
import { CardiacDetailsModal } from './dashboard/modals/CardiacDetailsModal';
import { HospitalVisitModal } from './dashboard/modals/HospitalVisitModal';
import { LogReadingModal } from './dashboard/modals/LogReadingModal';

interface PatientHomeCompanionProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  patient: Partial<PatientProfile>;
  onStartHospitalVisit: (isEmergency?: boolean) => void;
  onOpenWallet: () => void;
}

export const PatientHomeCompanion: React.FC<PatientHomeCompanionProps> = ({
  language,
  onLanguageChange,
  patient,
  onStartHospitalVisit,
  onOpenWallet,
}) => {
  // Navigation & Interactive Modal States
  const [activeTab, setActiveTab] = useState<NavigationTab>('HOME');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCardiacDetailsOpen, setIsCardiacDetailsOpen] = useState(false);
  const [isVisitModalOpen, setIsVisitModalOpen] = useState(false);
  const [isLogReadingOpen, setIsLogReadingOpen] = useState(false);

  // Selected quick health metric focus
  const [selectedMetric, setSelectedMetric] = useState<'HEART' | 'LUNGS' | 'METABOLIC'>('HEART');

  // Real-time Patient Vitals State (Initialised to reference values)
  const [bpSystolic, setBpSystolic] = useState(128);
  const [bpDiastolic, setBpDiastolic] = useState(82);
  const [heartRate, setHeartRate] = useState(74);
  const [glucose, setGlucose] = useState(142);
  const [spo2] = useState(98);
  const recoveryIndex = 94;

  // Handle Bottom Navigation selection
  const handleNavSelect = (tab: NavigationTab) => {
    setActiveTab(tab);
    if (tab === 'RECORDS') {
      onOpenWallet();
    } else if (tab === 'HOSPITAL_VISIT') {
      setIsVisitModalOpen(true);
    }
  };

  // Handle Hospital Visit option from Modal or FAB
  const handleHospitalVisitOption = (isEmergency: boolean) => {
    setIsVisitModalOpen(false);
    onStartHospitalVisit(isEmergency);
  };

  // Handle saving newly logged readings
  const handleSaveReadings = (readings: { sys: number; dia: number; pulse: number; sugar: number }) => {
    setBpSystolic(readings.sys);
    setBpDiastolic(readings.dia);
    setHeartRate(readings.pulse);
    setGlucose(readings.sugar);
  };

  return (
    <div className="w-full max-w-xl mx-auto min-h-screen bg-[#F5F7FB] flex flex-col justify-between relative font-sans select-none sm:border-x sm:border-[#E5EBF3] sm:shadow-xs">
      
      {/* ==================================================================== */}
      {/* 1. HEADER SECTION (Section 4)                                       */}
      {/* ==================================================================== */}
      <Header
        hospitalName="District Hospital, Kendrapara"
        unreadNotificationsCount={2}
        onNotificationClick={() => setIsNotificationOpen(true)}
        onProfileClick={() => setIsProfileOpen(true)}
        currentLanguage={language}
        onLanguageChange={onLanguageChange}
      />

      {/* ==================================================================== */}
      {/* 2. SCROLLABLE DASHBOARD CONTENT                                     */}
      {/* ==================================================================== */}
      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-28">
        
        {/* Section 5: Patient Welcome Card */}
        <PatientWelcomeCard
          patientName={patient.fullName || 'Anil Pradhan'}
          tokenNumber={patient.tokenNumber || 24}
          department="General Medicine"
          adherenceDays={6}
          onBadgeClick={() => setIsVisitModalOpen(true)}
        />

        {/* Section 6: Cardiac Health & Vital Status */}
        <CardiacHealthCard
          recoveryIndex={recoveryIndex}
          statusLabel="Normal"
          sinusRhythmStatus="Normal Sinus Rhythm"
          aortaStatus="Aorta Stable"
          spo2Value={spo2}
          onViewDetails={() => setIsCardiacDetailsOpen(true)}
        />

        {/* Section 7: Quick Health Metric Cards */}
        <QuickHealthMetric
          heartBpm={heartRate}
          spo2={spo2}
          glucoseMgDl={glucose}
          selectedMetric={selectedMetric}
          onSelectMetric={(id) => {
            setSelectedMetric(id);
            if (id === 'HEART') setIsCardiacDetailsOpen(true);
            else setIsLogReadingOpen(true);
          }}
        />

        {/* Section 8: Patient Vitals & Telemetry */}
        <PatientVitalsSection
          bpSystolic={bpSystolic}
          bpDiastolic={bpDiastolic}
          heartRate={heartRate}
          glucose={glucose}
          spo2={spo2}
          isLiveSyncActive={true}
          onOpenLogReading={() => setIsLogReadingOpen(true)}
        />

        {/* Section 9: Oxygen Saturation Summary Card */}
        <OxygenSaturationCard
          spo2Value={spo2}
          status="Optimal"
          onClick={() => setIsLogReadingOpen(true)}
        />

      </main>

      {/* ==================================================================== */}
      {/* 3. FIXED BOTTOM NAVIGATION BAR (Section 10)                          */}
      {/* ==================================================================== */}
      <BottomNavigation
        activeTab={activeTab}
        onSelectTab={handleNavSelect}
        onPlusAction={() => setIsVisitModalOpen(true)}
      />

      {/* ==================================================================== */}
      {/* 4. FUNCTIONAL INTERACTIVE MODALS & DRAWERS (Section 15)              */}
      {/* ==================================================================== */}
      
      {/* Notification Drawer */}
      <NotificationModal
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
      />

      {/* Patient Profile Drawer */}
      <PatientProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        patient={patient}
      />

      {/* Cardiac Health Details Modal */}
      <CardiacDetailsModal
        isOpen={isCardiacDetailsOpen}
        onClose={() => setIsCardiacDetailsOpen(false)}
        recoveryRate={recoveryIndex}
        heartRate={heartRate}
      />

      {/* Hospital Visit / Triage Modal */}
      <HospitalVisitModal
        isOpen={isVisitModalOpen}
        onClose={() => setIsVisitModalOpen(false)}
        onSelectOption={handleHospitalVisitOption}
      />

      {/* Log Vital Reading Modal */}
      <LogReadingModal
        isOpen={isLogReadingOpen}
        onClose={() => setIsLogReadingOpen(false)}
        currentBpSys={bpSystolic}
        currentBpDia={bpDiastolic}
        currentPulse={heartRate}
        currentSugar={glucose}
        onSave={handleSaveReadings}
      />

    </div>
  );
};
