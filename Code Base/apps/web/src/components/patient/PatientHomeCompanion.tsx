/**
 * ==============================================================================
 * District Hospital, Kendrapara — AcuMed Patient Daily Health Companion
 * File: src/components/patient/PatientHomeCompanion.tsx
 *
 * Implements the approved UI/UX reference design from the hospital design prompt:
 * - 1. Color Palette: Background #F5F7FB, Cards #FFFFFF, Primary #2878C7, Soft Accents
 * - 2. Typography: Inter / clean sans-serif with readable, patient-friendly weights
 * - 3. Header: AcuMed logo (cross + ECG), Kendrapara District Hospital,
 *      notification icon with unread red dot, and profile avatar with green online dot.
 * - 4. Patient Welcome Card: "Hello, Anil Pradhan 👋", "Take care of your health today.",
 *      Token #24 | General Medicine | OPD Today pills, and minimal outlined heart with ECG.
 * - 5. Hospital Visit Card: Royal blue gradient, Token #24, General Medicine, Waiting badge,
 *      Queue Position: 3rd | Est. Wait: ~10 min, View Details action, hospital architecture graphic.
 * - 6. Today's Medicines: Morning (Taken), Afternoon (Upcoming), Night (Upcoming) cards with
 *      audio instructions playback and "View Prescription →" link.
 * - 7. My Medical Wallet: 4-card grid (Prescriptions, Lab Reports, Visit History, Health Records)
 *      with distinctive soft pastel backgrounds, opening functional sub-modals.
 * - 8. My Health Overview: Blood Pressure (128/82 mmHg, blue sparkline), Blood Sugar (142 mg/dL,
 *      amber sparkline), Oxygen Saturation (98%, cyan sparkline).
 * - 9. Bottom Navigation Bar: Home (active pill), elevated '+' Hospital Visit button, Records.
 * ==============================================================================
 */

import React, { useState, useEffect } from 'react';
import { Language, PatientProfile } from '../../types';
import { clinicalStore } from '../../services/clinicalStore';
import { DocumentParseResponse } from '../../lib/apiClient';

// Dashboard Modular Components
import { Header } from './dashboard/Header';
import { PatientWelcomeCard } from './dashboard/PatientWelcomeCard';
import { HospitalVisitCard } from './dashboard/HospitalVisitCard';
import { TodayMedicinesCard, MedicineItem } from './dashboard/TodayMedicinesCard';
import { MedicalWalletGrid, WalletTabType } from './dashboard/MedicalWalletGrid';
import { HealthOverviewCard } from './dashboard/HealthOverviewCard';
import { BottomNavigation, NavigationTab } from './dashboard/BottomNavigation';

// Functional Modals for Complete Interactivity
import { HospitalVisitModal } from './dashboard/modals/HospitalVisitModal';
import { QueueDetailsModal } from './dashboard/modals/QueueDetailsModal';
import { PrescriptionsModal } from './dashboard/modals/PrescriptionsModal';
import { LabReportsModal } from './dashboard/modals/LabReportsModal';
import { VisitHistoryModal } from './dashboard/modals/VisitHistoryModal';
import { HealthRecordsModal } from './dashboard/modals/HealthRecordsModal';
import { NotificationModal } from './dashboard/modals/NotificationModal';
import { PatientProfileModal } from './dashboard/modals/PatientProfileModal';
import { LogReadingModal } from './dashboard/modals/LogReadingModal';
import { ScanDocumentModal } from './dashboard/modals/ScanDocumentModal';
import { InsuranceModal } from './dashboard/modals/InsuranceModal';

interface PatientHomeCompanionProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  patient: Partial<PatientProfile>;
  onStartHospitalVisit: (isEmergency?: boolean) => void;
  onOpenWallet: () => void;
  onSignOut?: () => void;
}

export const PatientHomeCompanion: React.FC<PatientHomeCompanionProps> = ({
  language,
  onLanguageChange,
  patient,
  onStartHospitalVisit,
  onOpenWallet,
  onSignOut,
}) => {
  // Navigation & Modal Visibility States
  const [activeTab, setActiveTab] = useState<NavigationTab>('HOME');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isVisitGatewayOpen, setIsVisitGatewayOpen] = useState(false);
  const [isQueueDetailsOpen, setIsQueueDetailsOpen] = useState(false);
  const [isPrescriptionsOpen, setIsPrescriptionsOpen] = useState(false);
  const [isLabReportsOpen, setIsLabReportsOpen] = useState(false);
  const [isVisitHistoryOpen, setIsVisitHistoryOpen] = useState(false);
  const [isHealthRecordsOpen, setIsHealthRecordsOpen] = useState(false);
  const [isLogReadingOpen, setIsLogReadingOpen] = useState(false);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [isInsuranceModalOpen, setIsInsuranceModalOpen] = useState(false);

  // Notification and profile dot status with localStorage persistence
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState<number>(() => {
    try {
      return localStorage.getItem('acumed_notifications_read') === 'true' ? 0 : 1;
    } catch {
      return 1;
    }
  });

  const [hasProfileNotification, setHasProfileNotification] = useState<boolean>(() => {
    try {
      return localStorage.getItem('acumed_profile_visited') === 'true' ? false : true;
    } catch {
      return true;
    }
  });

  const handleNotificationClick = () => {
    setIsNotificationOpen(true);
    setUnreadNotificationsCount(0);
    try {
      localStorage.setItem('acumed_notifications_read', 'true');
    } catch {
      // ignore
    }
  };

  const handleProfileClick = () => {
    setIsProfileOpen(true);
    setHasProfileNotification(false);
    try {
      localStorage.setItem('acumed_profile_visited', 'true');
    } catch {
      // ignore
    }
  };

  // Live Patient Health Vitals (Defaulting to reference values)
  const [bpSystolic, setBpSystolic] = useState(128);
  const [bpDiastolic, setBpDiastolic] = useState(82);
  const [bloodSugar, setBloodSugar] = useState(142);
  const [spo2, setSpo2] = useState(98);
  const [pulse, setPulse] = useState(74);

  // Active Visit Queue Information
  const tokenNumber = patient.tokenNumber;
  const department = patient.department || 'General Medicine';
  const [visitStatus, setVisitStatus] = useState<'Waiting' | 'Nurse Station' | 'In Consultation' | 'Completed'>('Waiting');
  const [queuePosition, setQueuePosition] = useState(tokenNumber ? '3rd' : '');
  const [estimatedWait, setEstimatedWait] = useState(tokenNumber ? '~10 min' : '');
  const [assignedChamber, setAssignedChamber] = useState<string>('Chamber 3 (Dr. Jena)');
  const [assignedDoctorName, setAssignedDoctorName] = useState<string>('Dr. Debi Prasad Jena, MD');

  // Synchronize with clinicalStore on mount and listen to live events
  useEffect(() => {
    if (!tokenNumber) {
      setQueuePosition('');
      setEstimatedWait('');
      return;
    }

    const syncFromStore = () => {
      try {
        const queue = clinicalStore.getQueue();
        const activeQueueItem = queue.find((q) => q.tokenNumber === tokenNumber);
        const callingToken = clinicalStore.getCurrentCallingToken();

        if (activeQueueItem) {
          if (activeQueueItem.assignedChamber) {
            setAssignedChamber(activeQueueItem.assignedChamber);
          }
          if (activeQueueItem.assignedDoctorName) {
            setAssignedDoctorName(activeQueueItem.assignedDoctorName);
          }
          const pos = queue.filter((q) => (q as any).status !== 'COMPLETED').findIndex((q) => q.tokenNumber === tokenNumber);
          if (pos >= 0) {
            const ord = pos === 0 ? '1st' : pos === 1 ? '2nd' : pos === 2 ? '3rd' : `${pos + 1}th`;
            setQueuePosition(ord);
          }

          if (activeQueueItem.vitals) {
            if (activeQueueItem.vitals.systolicBp) setBpSystolic(activeQueueItem.vitals.systolicBp);
            if (activeQueueItem.vitals.diastolicBp) setBpDiastolic(activeQueueItem.vitals.diastolicBp);
            if (activeQueueItem.vitals.spo2) setSpo2(activeQueueItem.vitals.spo2);
            if (activeQueueItem.vitals.heartRate) setPulse(activeQueueItem.vitals.heartRate);
            if (activeQueueItem.vitals.bloodGlucoseMgDl) setBloodSugar(activeQueueItem.vitals.bloodGlucoseMgDl);
          }
          if (callingToken === tokenNumber) {
            setVisitStatus('In Consultation');
            setQueuePosition('Now');
            setEstimatedWait('In OPD');
          } else if (activeQueueItem.waitMinutes) {
            // Realistic OPD wait time capping (avoid stale multi-hour timestamps)
            const clampedWait = activeQueueItem.waitMinutes > 60 ? 15 : Math.max(5, activeQueueItem.waitMinutes);
            setEstimatedWait(`~${clampedWait} min`);
          }
        }
      } catch {
        // Fallback to initial values
      }
    };

    syncFromStore();
    const unsubscribe = clinicalStore.subscribe((event) => {
      if (
        event.type === 'VITALS_LOGGED' ||
        event.type === 'PATIENT_CALLED' ||
        event.type === 'PRESCRIPTION_SIGNED' ||
        event.type === 'QUEUE_UPDATED'
      ) {
        syncFromStore();
      }
    });

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'acumed_live_queue_v1' || e.key === 'acumed_current_calling_token_v1') {
        syncFromStore();
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      unsubscribe();
      window.removeEventListener('storage', handleStorage);
    };
  }, [tokenNumber]);

  // Handle bottom navigation tabs
  const handleNavSelect = (tab: NavigationTab) => {
    setActiveTab(tab);
    if (tab === 'RECORDS') {
      setIsHealthRecordsOpen(true);
    } else if (tab === 'HOSPITAL_VISIT') {
      setIsVisitGatewayOpen(true);
    } else if (tab === 'HOME') {
      setIsHealthRecordsOpen(false);
      setIsVisitGatewayOpen(false);
    }
  };

  // Handle wallet grid selections
  const handleWalletSelect = (tab: WalletTabType) => {
    switch (tab) {
      case 'PRESCRIPTIONS':
        setIsPrescriptionsOpen(true);
        break;
      case 'LAB_REPORTS':
        setIsLabReportsOpen(true);
        break;
      case 'VISIT_HISTORY':
        setIsVisitHistoryOpen(true);
        break;
      case 'HEALTH_RECORDS':
        setIsHealthRecordsOpen(true);
        break;
      case 'INSURANCE':
        setIsInsuranceModalOpen(true);
        break;
    }
  };

  // Handle Hospital Visit Gateway Selection
  const handleGatewaySelection = (isEmergency: boolean) => {
    setIsVisitGatewayOpen(false);
    onStartHospitalVisit(isEmergency);
  };

  // Save updated vitals from Log Reading modal
  const handleSaveReadings = (readings: { sys: number; dia: number; pulse: number; sugar: number; spo2?: number }) => {
    setBpSystolic(readings.sys);
    setBpDiastolic(readings.dia);
    setPulse(readings.pulse);
    setBloodSugar(readings.sugar);
    if (readings.spo2) setSpo2(readings.spo2);
  };

  // Live companion medicines list (initialized or loaded from cache)
  const [medicinesList, setMedicinesList] = useState<MedicineItem[]>(() => {
    try {
      const cached = localStorage.getItem('acumed_companion_medicines_v1');
      if (cached) return JSON.parse(cached);
    } catch {
      // fallback
    }
    return [];
  });

  const DEFAULT_KENDRAPARA_OCR_DOC: DocumentParseResponse = {
    document_id: 'DOC-KENDRAPARA-01',
    filename: 'District_Hospital_Kendrapara_OPD_Slip_Anil_Pradhan.jpg',
    mime_type: 'image/jpeg',
    document_type: 'PRESCRIPTION',
    provider_used: 'sarvam-doc-ai',
    is_fallback: false,
    patient_name_detected: 'Anil Pradhan',
    document_date: '12 Apr 2026',
    doctor_clinic: 'District Hospital Kendrapara - OPD Medicine (Dr. D. P. Jena)',
    summary: 'Handwritten OPD prescription slip detailing anti-diabetic (Metformin 500mg BD), vitamin supplementation (Vit D3 & B12 60k IU), and anti-hypertensive (Telmisartan 40mg OD) maintenance therapy.',
    extracted_text: `District Hospital Kendrapara - Outpatient Department (OPD)
Department: General Medicine | Counter 3
Consultant: Dr. Debi Prasad Jena, MD (OMC-48192-A)
Patient: Anil Pradhan | Age: 58 Yrs | Sex: Male
Date: 12 Apr 2026

Clinical Diagnosis: Type 2 Diabetes Mellitus, Essential HTN, Hyperlipidemia

Rx (Prescription):
1. Tab Glycomet 500mg (Metformin HCl) - 1 tab BD after meals x 30 days
2. Tab Calcirol 60K (Vit D3 & B12 60,000 IU) - 1 cap weekly after lunch x 15 days
3. Tab Telma 40mg (Telmisartan) - 1 tab OD at night x 30 days

Investigations Ordered:
• Serum Creatinine: 1.5 mg/dL (High - monitor renal profile)`,
    medications: [
      {
        brand_name: 'Tab Glycomet 500',
        generic_name: 'Metformin Hydrochloride',
        dosage: '500 mg',
        frequency: 'BD (Morning with breakfast)',
        duration: '30 days',
        instructions: 'Take 1 tablet in morning with breakfast for sugar control',
        confidence: 0.96,
        needs_review: false,
      },
      {
        brand_name: 'Tab Calcirol 60K',
        generic_name: 'Vit D3 & B12',
        dosage: '60,000 IU',
        frequency: 'Once weekly (Afternoon after lunch)',
        duration: '15 days',
        instructions: 'Take 1 capsule after lunch with water',
        confidence: 0.94,
        needs_review: false,
      },
      {
        brand_name: 'Tab Telma 40',
        generic_name: 'Telmisartan',
        dosage: '40 mg',
        frequency: 'OD (Night after dinner)',
        duration: '30 days',
        instructions: 'Take 1 tablet at night after dinner for blood pressure',
        confidence: 0.95,
        needs_review: false,
      },
    ],
    lab_results: [
      {
        test_name: 'Serum Creatinine',
        loinc_code: '2160-0',
        value_numeric: 1.5,
        value_text: '1.5 mg/dL',
        unit: 'mg/dL',
        reference_range: '0.7 - 1.2 mg/dL',
        is_abnormal: true,
        abnormal_flag: 'HIGH',
        confidence: 0.95,
        needs_review: false,
      },
    ],
    created_facts_count: 4,
    clinical_facts_created: [],
  };

  const [scannedDoc, setScannedDoc] = useState<DocumentParseResponse>(() => {
    try {
      const cached = localStorage.getItem('acumed_scanned_ocr_doc_v1');
      if (cached) return JSON.parse(cached);
    } catch {}
    return DEFAULT_KENDRAPARA_OCR_DOC;
  });

  const handleSaveParsedDoc = (doc: DocumentParseResponse) => {
    setScannedDoc(doc);
    try {
      localStorage.setItem('acumed_scanned_ocr_doc_v1', JSON.stringify(doc));
    } catch {}
  };

  // Handle importing medications extracted via Gemini Document AI OCR
  const handleImportMedications = (importedMeds: MedicineItem[]) => {
    setMedicinesList((prev) => {
      // Key by name + timing slot so multiple doses (e.g. BD morning + night) and multiple meds in same slot are preserved
      const importedKeys = new Set(importedMeds.map((m) => `${m.name.toLowerCase()}-${m.timing}`));
      const remainingPrev = prev.filter((p) => !importedKeys.has(`${p.name.toLowerCase()}-${p.timing}`));
      const combined = [...importedMeds, ...remainingPrev];
      try {
        localStorage.setItem('acumed_companion_medicines_v1', JSON.stringify(combined));
      } catch {
        // ignore
      }
      return combined;
    });

    // Mirror to clinicalStore so Doctor Cockpit & Wallet records instantly reflect scanned prescription
    try {
      const rxItems = importedMeds.map((m) => ({
        id: m.id,
        name: `${m.name} ${m.dosage}`,
        dose: m.dosage,
        timing: (m.timing.toLowerCase() === 'night' ? 'night' : m.timing.toLowerCase() === 'afternoon' ? 'afternoon' : 'morning') as any,
        instruction: m.instructions[language] || m.instructions.en,
      }));
      if (tokenNumber) {
        clinicalStore.signDoctorPrescription(
          tokenNumber,
          'District Hospital Kendrapara (Prescription OCR)',
          rxItems,
          'Imported from physical prescription slip via Gemini Document AI'
        );
      }
    } catch (err) {
      console.error('Failed to sync scanned prescription with clinicalStore:', err);
    }
  };

  return (
    <div className="w-full max-w-[430px] mx-auto min-h-screen sm:min-h-[880px] sm:my-6 sm:rounded-[44px] sm:shadow-[0_25px_60px_-15px_rgba(16,29,58,0.18)] sm:border sm:border-slate-200/90 overflow-hidden ring-1 ring-black/5 bg-[#F5F7FB] flex flex-col justify-between relative font-sans select-none">
      {/* ==================================================================== */}
      {/* 1. COMPACT MODERN HEADER                                             */}
      {/* ==================================================================== */}
      <Header
        hospitalName={
          language === 'or'
            ? 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ, କେନ୍ଦ୍ରାପଡ଼ା'
            : language === 'hi'
            ? 'जिला अस्पताल, केंद्रपाड़ा'
            : 'District Hospital, Kendrapara'
        }
        unreadNotificationsCount={unreadNotificationsCount}
        hasProfileNotification={hasProfileNotification}
        onNotificationClick={handleNotificationClick}
        onProfileClick={handleProfileClick}
        currentLanguage={language}
        onLanguageChange={onLanguageChange}
      />

      {/* ==================================================================== */}
      {/* 2. SCROLLABLE DASHBOARD FEED (MATCHING EXACT REFERENCE COMPOSITION)  */}
      {/* ==================================================================== */}
      <main className="flex-1 overflow-y-auto px-3.5 sm:px-4 py-3 space-y-3.5 sm:space-y-4 pb-28">
        {/* Section 4.2: Patient Welcome Card */}
        <PatientWelcomeCard
          patientName={patient.fullName || 'Anil Pradhan'}
          language={language}
        />

        {/* Section 4.3: Hospital Visit Card */}
        <HospitalVisitCard
          tokenNumber={tokenNumber}
          department={department}
          queuePosition={queuePosition}
          estimatedWait={estimatedWait}
          statusLabel={visitStatus}
          assignedChamber={assignedChamber}
          assignedDoctorName={assignedDoctorName}
          language={language}
          onViewDetails={() => {
            if (tokenNumber) {
              setIsQueueDetailsOpen(true);
            } else {
              setIsVisitGatewayOpen(true);
            }
          }}
        />

        {/* Section 4.4: Today's Medicines Card */}
        <TodayMedicinesCard
          language={language}
          medicinesList={medicinesList}
          onMedicinesChange={setMedicinesList}
          onViewPrescription={() => setIsPrescriptionsOpen(true)}
          scannedDoc={scannedDoc}
        />

        {/* Section 4.5: My Medical Wallet 4-Card Grid & BSKY Pass */}
        <MedicalWalletGrid
          language={language}
          onSelectTab={handleWalletSelect}
          onViewAll={onOpenWallet}
          onOpenInsurance={() => setIsInsuranceModalOpen(true)}
        />

        {/* Section 4.6: My Health Overview Card */}
        <HealthOverviewCard
          bloodPressure={`${bpSystolic}/${bpDiastolic}`}
          bpSystolic={bpSystolic}
          bpDiastolic={bpDiastolic}
          pulse={pulse}
          bloodSugar={bloodSugar}
          oxygenSaturation={spo2}
          lastUpdated="10:30 AM Today"
          language={language}
          onLogClick={() => setIsLogReadingOpen(true)}
          onCardClick={() => setIsLogReadingOpen(true)}
        />
      </main>

      {/* ==================================================================== */}
      {/* 3. FIXED BOTTOM NAVIGATION BAR WITH ELEVATED '+' ACTION BUTTON       */}
      {/* ==================================================================== */}
      <BottomNavigation
        activeTab={activeTab}
        language={language}
        onSelectTab={handleNavSelect}
        onPlusAction={() => handleNavSelect('HOSPITAL_VISIT')}
      />

      {/* ==================================================================== */}
      {/* 4. FUNCTIONAL SUB-MODALS & VIEWS                                     */}
      {/* ==================================================================== */}
      {/* Hospital Visit Gateway Action Sheet (Section 4.7) */}
      <HospitalVisitModal
        isOpen={isVisitGatewayOpen}
        onClose={() => {
          setIsVisitGatewayOpen(false);
          setActiveTab('HOME');
        }}
        onSelectOption={(opt) => {
          setIsVisitGatewayOpen(false);
          setActiveTab('HOME');
          handleGatewaySelection(opt);
        }}
        onScanDocument={() => {
          setIsVisitGatewayOpen(false);
          setActiveTab('HOME');
          setIsScanModalOpen(true);
        }}
        onViewActiveQueue={() => {
          setIsVisitGatewayOpen(false);
          setActiveTab('HOME');
          setIsQueueDetailsOpen(true);
        }}
        activeToken={tokenNumber}
        department={department}
        queuePosition={queuePosition}
        estimatedWait={estimatedWait}
        statusLabel={visitStatus}
        language={language}
      />

      {/* Active Queue Details Modal */}
      <QueueDetailsModal
        isOpen={isQueueDetailsOpen}
        onClose={() => setIsQueueDetailsOpen(false)}
        tokenNumber={tokenNumber}
        department={department}
        assignedChamber={assignedChamber}
        assignedDoctorName={assignedDoctorName}
        language={language}
      />

      {/* Prescriptions Modal (Section 5.1) */}
      <PrescriptionsModal
        isOpen={isPrescriptionsOpen}
        onClose={() => setIsPrescriptionsOpen(false)}
        language={language}
        onScanClick={() => {
          setIsPrescriptionsOpen(false);
          setIsScanModalOpen(true);
        }}
        scannedDoc={scannedDoc}
        customMedicines={medicinesList}
      />

      {/* Document & Prescription AI OCR Scanner Modal */}
      <ScanDocumentModal
        isOpen={isScanModalOpen}
        onClose={() => setIsScanModalOpen(false)}
        language={language}
        encounterId={patient.encounterId || patient.id}
        onImportMedications={handleImportMedications}
        onDocumentParsed={handleSaveParsedDoc}
      />

      {/* Lab Reports Modal (Section 5.2) */}
      <LabReportsModal
        isOpen={isLabReportsOpen}
        onClose={() => setIsLabReportsOpen(false)}
        language={language}
      />

      {/* Visit History Modal (Section 5.3) */}
      <VisitHistoryModal
        isOpen={isVisitHistoryOpen}
        onClose={() => setIsVisitHistoryOpen(false)}
        language={language}
        onOpenPrescriptions={() => setIsPrescriptionsOpen(true)}
        activeToken={tokenNumber}
      />

      {/* Health Records Modal (Section 5.4) */}
      <HealthRecordsModal
        isOpen={isHealthRecordsOpen}
        onClose={() => {
          setIsHealthRecordsOpen(false);
          setActiveTab('HOME');
        }}
        patient={patient}
        language={language}
        scannedDoc={scannedDoc}
      />

      {/* Log Health Readings Modal */}
      <LogReadingModal
        isOpen={isLogReadingOpen}
        onClose={() => setIsLogReadingOpen(false)}
        currentBpSys={bpSystolic}
        currentBpDia={bpDiastolic}
        currentPulse={pulse}
        currentSugar={bloodSugar}
        currentSpo2={spo2}
        onSave={handleSaveReadings}
        language={language}
      />

      {/* Hospital Notifications Modal */}
      <NotificationModal
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
        language={language}
        tokenNumber={tokenNumber}
      />

      {/* Patient Profile Modal */}
      <PatientProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        patient={patient}
        onSignOut={onSignOut}
        language={language}
      />

      {/* BSKY & Ayushman Bharat Insurance & Pre-Auth Modal */}
      <InsuranceModal
        isOpen={isInsuranceModalOpen}
        onClose={() => setIsInsuranceModalOpen(false)}
        language={language}
        patient={patient}
        tokenNumber={tokenNumber}
      />
    </div>
  );
};
