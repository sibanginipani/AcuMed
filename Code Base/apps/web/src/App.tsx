import React, { useState } from 'react';
import { Language, UserRole, PatientProfile, QueueItem, VitalsData, ClinicalFact, TriageTier, PatientStep } from './types';
import { MOCK_QUEUE_ITEMS, MOCK_CLINICAL_FACTS } from './data/mockData';

// Common Components
import { Header } from './components/common/Header';

// Patient Kiosk Screens (Screens 1 to 16)
import { WelcomeLanguage } from './components/patient/WelcomeLanguage';
import { PrivacyConsent } from './components/patient/PrivacyConsent';
import { VisitProxy } from './components/patient/VisitProxy';
import { PatientRegistration } from './components/patient/PatientRegistration';
import { UniversalSafety } from './components/patient/UniversalSafety';
import { ComplaintSelection } from './components/patient/ComplaintSelection';
import { BodyRegionMap } from './components/patient/BodyRegionMap';
import { PainScale } from './components/patient/PainScale';
import { VoiceStory } from './components/patient/VoiceStory';
import { DocumentUpload } from './components/patient/DocumentUpload';
import { EmergencyHandoff } from './components/patient/EmergencyHandoff';
import { ReadBackReview } from './components/patient/ReadBackReview';
import { PatientQueueStatus } from './components/patient/PatientQueueStatus';
import { PatientWallet } from './components/patient/PatientWallet';
import { ElderlyIntake } from './components/patient/ElderlyIntake';
import { ChildIntake } from './components/patient/ChildIntake';
import { CivicStepper } from './components/patient/CivicStepper';

// Staff Workspace Screens (Screens 17 to 24)
import { StaffSignIn } from './components/staff/StaffSignIn';
import { FrontDeskKiosk } from './components/staff/FrontDeskKiosk';
import { NurseQueueBoard } from './components/staff/NurseQueueBoard';
import { NurseVitalsModal } from './components/staff/NurseVitalsModal';
import { DoctorCockpit } from './components/staff/DoctorCockpit';
import { DoctorSoapWorkspace } from './components/staff/DoctorSoapWorkspace';
import { AdminDashboard } from './components/staff/AdminDashboard';
import { ItComplianceWorkspace } from './components/staff/ItComplianceWorkspace';

/**
 * Root Application Shell & Unified Triage Orchestrator
 * 
 * Strict Role Separation:
 * 1. PATIENT MODE: Only access to Patient Kiosk steps. Cannot see doctor, nurse, admin, or IT boards.
 * 2. STAFF MODE: Accessible ONLY after authenticated sign-in via Staff Portal PIN gate.
 * 
 * Pure Localization:
 * If Odia is chosen, only Odia is rendered. No cross-language English subtitles or mixing.
 * 
 * Clean Civic Design Standard:
 * Light medical aesthetic, generous whitespace, large touch targets, accessible typography.
 */
function App() {
  // Global Session State
  const [isStaffSession, setIsStaffSession] = useState<boolean>(false);
  const [isShowingStaffSignIn, setIsShowingStaffSignIn] = useState<boolean>(false);
  const [currentRole, setCurrentRole] = useState<UserRole>('PATIENT');
  const [currentLanguage, setCurrentLanguage] = useState<Language>('or');
  const [isElderlyMode, setIsElderlyMode] = useState<boolean>(false);
  const [patientStep, setPatientStep] = useState<PatientStep>('WELCOME');

  // Active Patient State (Token #42 Case Study: Ramesh Patel)
  const [activePatient, setActivePatient] = useState<Partial<PatientProfile>>({
    id: 'MED-9942-019',
    tokenNumber: 42,
    fullName: 'ରମେଶ ପଟେଲ',
    age: 58,
    sex: 'MALE',
    phone: '9876543210',
    preferredLanguage: 'or',
    isProxy: false,
    isChild: false,
    isElderly: false,
  });

  const [chiefComplaint, setChiefComplaint] = useState<string>(
    'ଛାତିରେ ଭୀଷଣ ଯନ୍ତ୍ରଣା (୨ ଦିନ)'
  );
  const [painScore, setPainScore] = useState<number>(8);
  const [selectedBodyRegions, setSelectedBodyRegions] = useState<string[]>(['CHEST_LEFT', 'ARM_LEFT']);
  const [emergencyRule, setEmergencyRule] = useState<string>('RF_ACS_01: Acute Coronary Signs');

  // Staff State
  const [doctorSubView, setDoctorSubView] = useState<'COCKPIT' | 'SOAP'>('COCKPIT');
  const [selectedNursePatient, setSelectedNursePatient] = useState<QueueItem | null>(null);
  const [isVitalsModalOpen, setIsVitalsModalOpen] = useState(false);
  const [activeTokenNumber, setActiveTokenNumber] = useState(42);

  // Quick Screen Jump Bar State (Only accessible in staff / evaluator mode)
  const [showScreenPicker, setShowScreenPicker] = useState(false);

  // Navigation Handlers for Patient Kiosk
  const handleRedFlagTriggered = (ruleId: string, ruleName: string) => {
    setEmergencyRule(`${ruleId}: ${ruleName}`);
    setPatientStep('EMERGENCY');
  };

  const handleOpenVitalsModal = (patient: QueueItem) => {
    setSelectedNursePatient(patient);
    setIsVitalsModalOpen(true);
  };

  const handleSaveVitals = (tokenNumber: number, vitals: VitalsData, newTier?: TriageTier) => {
    console.log(`Saved vitals for token #${tokenNumber}:`, vitals, newTier);
  };

  const handleSelectPatientForDoctor = (tokenNumber: number) => {
    setActiveTokenNumber(tokenNumber);
    setCurrentRole('DOCTOR');
    setDoctorSubView('COCKPIT');
  };

  // Staff Authentication Handlers
  const handleOpenStaffPortal = () => {
    setIsShowingStaffSignIn(true);
  };

  const handleStaffSignInSuccess = (role: UserRole, _staffName: string) => {
    setIsStaffSession(true);
    setIsShowingStaffSignIn(false);
    setCurrentRole(role);
    if (role === 'DOCTOR') setDoctorSubView('COCKPIT');
  };

  const handleSignOutStaff = () => {
    setIsStaffSession(false);
    setIsShowingStaffSignIn(false);
    setCurrentRole('PATIENT');
  };

  // Render active view based on currentRole and internal sub-steps
  const renderMainContent = () => {
    // 1. Staff Sign-In Modal / Screen
    if (isShowingStaffSignIn) {
      return (
        <StaffSignIn
          onSignInSuccess={handleStaffSignInSuccess}
          onCancel={() => setIsShowingStaffSignIn(false)}
        />
      );
    }

    // 2. Patient Kiosk Mode (Strictly isolated from staff dashboards)
    if (!isStaffSession || currentRole === 'PATIENT') {
      return (
        <div className="flex-1 flex flex-col items-center justify-start py-4 sm:py-6 md:py-8 px-3 sm:px-6 md:px-8 bg-slate-100/70 min-h-[calc(100vh-70px)]">
          {/* Civic Kiosk Stepper Navigation Bar */}
          <div className="w-full max-w-4xl lg:max-w-5xl">
            <CivicStepper currentStep={patientStep} language={currentLanguage} />
          </div>

          {/* Main Civic Responsive Card */}
          <div className="w-full max-w-4xl lg:max-w-5xl rounded-3xl bg-white border border-slate-200/90 shadow-xl shadow-slate-200/50 flex flex-col relative overflow-hidden transition-all">
            {/* Top accent border */}
            <div className="h-1.5 w-full bg-gradient-to-r from-teal-600 via-emerald-500 to-teal-500 shrink-0" />

            {/* Inner Step Router */}
            <div className="w-full">
              {patientStep === 'WELCOME' && (
                <WelcomeLanguage
                  currentLanguage={currentLanguage}
                  onSelectLanguage={setCurrentLanguage}
                  onNext={() => setPatientStep(isElderlyMode ? 'ELDERLY' : 'CONSENT')}
                />
              )}

              {patientStep === 'CONSENT' && (
                <PrivacyConsent
                  language={currentLanguage}
                  onAgree={() => setPatientStep('PROXY')}
                  onDecline={() => {
                    alert('Redirecting to Manual Front Desk Helpdesk...');
                    handleOpenStaffPortal();
                  }}
                  onBack={() => setPatientStep('WELCOME')}
                />
              )}

              {patientStep === 'PROXY' && (
                <VisitProxy
                  language={currentLanguage}
                  onSelect={(isProxy, proxyRelation) => {
                    setActivePatient((p) => ({ ...p, isProxy, proxyRelation }));
                    if (proxyRelation === 'CHILD') {
                      setPatientStep('CHILD');
                    } else if (proxyRelation === 'PARENT' || isElderlyMode) {
                      setPatientStep('ELDERLY');
                    } else {
                      setPatientStep('REGISTRATION');
                    }
                  }}
                  onBack={() => setPatientStep('CONSENT')}
                />
              )}

              {patientStep === 'REGISTRATION' && (
                <PatientRegistration
                  language={currentLanguage}
                  onComplete={(profile) => {
                    setActivePatient((p) => ({ ...p, ...profile }));
                    setPatientStep('SAFETY');
                  }}
                  onBack={() => setPatientStep('PROXY')}
                />
              )}

              {patientStep === 'SAFETY' && (
                <UniversalSafety
                  language={currentLanguage}
                  onRedFlagTriggered={handleRedFlagTriggered}
                  onClear={() => setPatientStep('COMPLAINT')}
                  onBack={() => setPatientStep('REGISTRATION')}
                />
              )}

              {patientStep === 'COMPLAINT' && (
                <ComplaintSelection
                  language={currentLanguage}
                  onSelectComplaint={(cat, dur) => {
                    setChiefComplaint(`${cat} (${dur} days)`);
                    setPatientStep('BODY_MAP');
                  }}
                  onBack={() => setPatientStep('SAFETY')}
                />
              )}

              {patientStep === 'BODY_MAP' && (
                <BodyRegionMap
                  language={currentLanguage}
                  onSelectRegions={(regions) => {
                    setSelectedBodyRegions(regions);
                    setPatientStep('PAIN_SCALE');
                  }}
                  onBack={() => setPatientStep('COMPLAINT')}
                />
              )}

              {patientStep === 'PAIN_SCALE' && (
                <PainScale
                  language={currentLanguage}
                  initialScore={painScore}
                  onSelectScore={(score) => {
                    setPainScore(score);
                    setPatientStep('VOICE');
                  }}
                  onBack={() => setPatientStep('BODY_MAP')}
                />
              )}

              {patientStep === 'VOICE' && (
                <VoiceStory
                  language={currentLanguage}
                  onVoiceRecorded={(facts, transcript) => {
                    console.log('Voice intake complete:', facts, transcript);
                    setPatientStep('DOCUMENT');
                  }}
                  onBack={() => setPatientStep('PAIN_SCALE')}
                />
              )}

              {patientStep === 'DOCUMENT' && (
                <DocumentUpload
                  language={currentLanguage}
                  onDocumentProcessed={(fact) => {
                    console.log('Processed prescription:', fact);
                    setPatientStep('READ_BACK');
                  }}
                  onSkip={() => setPatientStep('READ_BACK')}
                  onBack={() => setPatientStep('VOICE')}
                />
              )}

              {patientStep === 'EMERGENCY' && (
                <EmergencyHandoff
                  language={currentLanguage}
                  tokenNumber={activePatient.tokenNumber || 42}
                  ruleDescription={emergencyRule}
                  onStaffArrived={() => {
                    handleOpenStaffPortal();
                  }}
                />
              )}

              {patientStep === 'READ_BACK' && (
                <ReadBackReview
                  language={currentLanguage}
                  patient={activePatient}
                  chiefComplaint={chiefComplaint}
                  painScore={painScore}
                  onConfirm={() => setPatientStep('QUEUE')}
                  onEdit={() => setPatientStep('REGISTRATION')}
                />
              )}

              {patientStep === 'QUEUE' && (
                <PatientQueueStatus
                  language={currentLanguage}
                  tokenNumber={activePatient.tokenNumber || 42}
                  tier="RED"
                  estimatedWaitMinutes={2}
                  currentCallingToken={41}
                  onConditionDeteriorated={() => {
                    alert('Nurse station notified of patient deterioration at Kiosk #01!');
                  }}
                  onOpenWallet={() => setPatientStep('WALLET')}
                />
              )}

              {patientStep === 'WALLET' && (
                <PatientWallet
                  language={currentLanguage}
                  onBack={() => setPatientStep('QUEUE')}
                />
              )}

              {patientStep === 'ELDERLY' && (
                <ElderlyIntake
                  language={currentLanguage}
                  onComplete={() => setPatientStep('SAFETY')}
                  onBack={() => setPatientStep('PROXY')}
                />
              )}

              {patientStep === 'CHILD' && (
                <ChildIntake
                  language={currentLanguage}
                  onComplete={(data) => {
                    console.log('Child intake completed:', data);
                    setPatientStep('SAFETY');
                  }}
                  onBack={() => setPatientStep('PROXY')}
                />
              )}
            </div>
          </div>
        </div>
      );
    }

    // 3. Staff Authenticated Workspaces
    if (currentRole === 'VOLUNTEER') {
      return (
        <FrontDeskKiosk
          onIssueToken={(name, phone, reason) => {
            console.log('Issued token for walkin:', name, phone, reason);
          }}
        />
      );
    }

    if (currentRole === 'NURSE' || currentRole === 'SENIOR_NURSE') {
      return (
        <>
          <NurseQueueBoard
            onOpenVitalsModal={handleOpenVitalsModal}
            onSelectPatientForDoctor={handleSelectPatientForDoctor}
          />
          {selectedNursePatient && (
            <NurseVitalsModal
              patient={selectedNursePatient}
              isOpen={isVitalsModalOpen}
              onClose={() => setIsVitalsModalOpen(false)}
              onSaveVitals={handleSaveVitals}
            />
          )}
        </>
      );
    }

    if (currentRole === 'DOCTOR') {
      if (doctorSubView === 'SOAP') {
        return (
          <DoctorSoapWorkspace
            onBackToCockpit={() => setDoctorSubView('COCKPIT')}
          />
        );
      }
      return (
        <DoctorCockpit
          activeTokenNumber={activeTokenNumber}
          onOpenSoapEditor={() => setDoctorSubView('SOAP')}
          onOrderStatEcg={() => alert('Stat 12-lead ECG dispatch sent to Room 3!')}
        />
      );
    }

    if (currentRole === 'ADMIN') {
      return <AdminDashboard />;
    }

    if (currentRole === 'IT_COMPLIANCE') {
      return <ItComplianceWorkspace />;
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans antialiased selection:bg-teal-100 selection:text-teal-900">
      {/* Universal Responsive Header with Strict Role Isolation */}
      <Header
        currentRole={isStaffSession ? currentRole : 'PATIENT'}
        currentLanguage={currentLanguage}
        onRoleChange={(role) => {
          if (role === 'PATIENT') {
            handleSignOutStaff();
          } else {
            setCurrentRole(role);
          }
        }}
        onLanguageChange={setCurrentLanguage}
        isElderlyMode={isElderlyMode}
        onToggleElderlyMode={() => setIsElderlyMode(!isElderlyMode)}
        activePatientToken={activePatient.tokenNumber || 42}
        onOpenStaffPortal={handleOpenStaffPortal}
        onSignOutStaff={handleSignOutStaff}
      />

      {/* Main Workspace Content Area */}
      <main className="flex-1 flex flex-col">{renderMainContent()}</main>

      {/* Evaluator / Developer Quick Jump Bar (Visible when in Staff session or toggled via discrete footer) */}
      {isStaffSession && (
        <footer className="sticky bottom-0 z-40 bg-white/95 border-t border-slate-200 px-4 py-2.5 backdrop-blur-md shadow-xs">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowScreenPicker(!showScreenPicker)}
                className="px-3 py-1.5 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 font-bold hover:bg-teal-100 flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <span>🧭 24-Screen Quick Jump Navigator</span>
                <span className="text-[10px] font-mono">({showScreenPicker ? 'Hide' : 'Show'})</span>
              </button>
              <span className="text-slate-500 font-mono text-xs hidden sm:inline">
                Active Staff Session: {currentRole} • View: {currentRole === 'DOCTOR' ? doctorSubView : 'Board'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleSignOutStaff}
                className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
              >
                Sign Out to Kiosk
              </button>
              <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                <span>AcuMed Triage OS v2.4</span>
                <span>•</span>
                <span className="text-emerald-700 font-bold">Verified</span>
              </div>
            </div>
          </div>

          {/* Expandable 24-Screen Quick Matrix */}
          {showScreenPicker && (
            <div className="max-w-7xl mx-auto mt-2 pt-2 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-1.5 text-xs font-mono max-h-48 overflow-y-auto">
              {/* Patient Kiosk Screens (1 to 16) */}
              <button
                type="button"
                onClick={() => { setIsStaffSession(false); setCurrentRole('PATIENT'); setPatientStep('WELCOME'); }}
                className="p-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 text-left border border-slate-200 truncate font-semibold"
              >
                1. Welcome Lang
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(false); setCurrentRole('PATIENT'); setPatientStep('CONSENT'); }}
                className="p-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 text-left border border-slate-200 truncate font-semibold"
              >
                2. DPDP Consent
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(false); setCurrentRole('PATIENT'); setPatientStep('PROXY'); }}
                className="p-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 text-left border border-slate-200 truncate font-semibold"
              >
                3. Proxy / Self
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(false); setCurrentRole('PATIENT'); setPatientStep('REGISTRATION'); }}
                className="p-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 text-left border border-slate-200 truncate font-semibold"
              >
                4. Registration
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(false); setCurrentRole('PATIENT'); setPatientStep('SAFETY'); }}
                className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-800 text-left border border-red-200 truncate font-bold"
              >
                5. U1-U8 Safety
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(false); setCurrentRole('PATIENT'); setPatientStep('COMPLAINT'); }}
                className="p-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 text-left border border-slate-200 truncate font-semibold"
              >
                6. Complaints
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(false); setCurrentRole('PATIENT'); setPatientStep('BODY_MAP'); }}
                className="p-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 text-left border border-slate-200 truncate font-semibold"
              >
                7. Body Map
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(false); setCurrentRole('PATIENT'); setPatientStep('PAIN_SCALE'); }}
                className="p-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 text-left border border-slate-200 truncate font-semibold"
              >
                8. Pain Scale
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(false); setCurrentRole('PATIENT'); setPatientStep('VOICE'); }}
                className="p-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 text-left border border-slate-200 truncate font-semibold"
              >
                9. Voice Story
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(false); setCurrentRole('PATIENT'); setPatientStep('DOCUMENT'); }}
                className="p-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 text-left border border-slate-200 truncate font-semibold"
              >
                10. Document OCR
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(false); setCurrentRole('PATIENT'); setPatientStep('EMERGENCY'); }}
                className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-800 text-left border border-red-200 truncate font-bold"
              >
                11. Emerg Handoff
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(false); setCurrentRole('PATIENT'); setPatientStep('READ_BACK'); }}
                className="p-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 text-left border border-slate-200 truncate font-semibold"
              >
                12. Read-Back
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(false); setCurrentRole('PATIENT'); setPatientStep('QUEUE'); }}
                className="p-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 text-left border border-slate-200 truncate font-semibold"
              >
                13. Queue Status
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(false); setCurrentRole('PATIENT'); setPatientStep('WALLET'); }}
                className="p-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 text-left border border-slate-200 truncate font-semibold"
              >
                14. Patient Wallet
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(false); setCurrentRole('PATIENT'); setPatientStep('ELDERLY'); }}
                className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 text-left border border-amber-200 truncate font-semibold"
              >
                15. Elderly Mode
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(false); setCurrentRole('PATIENT'); setPatientStep('CHILD'); }}
                className="p-1.5 rounded-lg bg-cyan-50 hover:bg-cyan-100 text-cyan-900 text-left border border-cyan-200 truncate font-semibold"
              >
                16. Child IMCI
              </button>

              {/* Staff Screens (17 to 24) */}
              <button
                type="button"
                onClick={() => { setIsStaffSession(true); setCurrentRole('VOLUNTEER'); }}
                className="p-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 text-left border border-teal-200 truncate font-bold"
              >
                18. Front Desk
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(true); setCurrentRole('NURSE'); }}
                className="p-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 text-left border border-teal-200 truncate font-bold"
              >
                19. Nurse Board
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(true); setCurrentRole('NURSE'); setIsVitalsModalOpen(true); setSelectedNursePatient(MOCK_QUEUE_ITEMS[0]); }}
                className="p-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 text-left border border-teal-200 truncate font-bold"
              >
                20. Vitals Modal
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(true); setCurrentRole('DOCTOR'); setDoctorSubView('COCKPIT'); }}
                className="p-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 text-left border border-teal-200 truncate font-bold"
              >
                21. Doctor Cockpit
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(true); setCurrentRole('DOCTOR'); setDoctorSubView('SOAP'); }}
                className="p-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 text-left border border-teal-200 truncate font-bold"
              >
                22. SOAP Note
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(true); setCurrentRole('ADMIN'); }}
                className="p-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 text-left border border-teal-200 truncate font-bold"
              >
                23. Admin Console
              </button>
              <button
                type="button"
                onClick={() => { setIsStaffSession(true); setCurrentRole('IT_COMPLIANCE'); }}
                className="p-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 text-left border border-teal-200 truncate font-bold"
              >
                24. IT Audit
              </button>
            </div>
          )}
        </footer>
      )}
    </div>
  );
}

export default App;
