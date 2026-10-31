import React, { useState, useEffect } from 'react';
import { Language, UserRole, PatientProfile, QueueItem, VitalsData, TriageTier, PatientStep } from './types';
import { clinicalStore } from './services/clinicalStore';

// Patient Kiosk Infrastructure & Screens (Screens 1 to 16)
import { KioskFrame } from './components/patient/KioskFrame';
import { WelcomeLanguage } from './components/patient/WelcomeLanguage';
import { PrivacyConsent } from './components/patient/PrivacyConsent';
import { VisitProxy } from './components/patient/VisitProxy';
import { PatientRegistration } from './components/patient/PatientRegistration';
import { UniversalSafety } from './components/patient/UniversalSafety';
import { ComplaintSelection } from './components/patient/ComplaintSelection';
import { PainScale } from './components/patient/PainScale';
import { VoiceStory } from './components/patient/VoiceStory';
import { DocumentUpload } from './components/patient/DocumentUpload';
import { EmergencyHandoff } from './components/patient/EmergencyHandoff';
import { ReadBackReview } from './components/patient/ReadBackReview';
import { PatientQueueStatus } from './components/patient/PatientQueueStatus';
import { PatientWallet } from './components/patient/PatientWallet';
import { ElderlyIntake } from './components/patient/ElderlyIntake';
import { ChildIntake } from './components/patient/ChildIntake';
import { PatientHomeCompanion } from './components/patient/PatientHomeCompanion';

// Staff Workspaces (Screens 17 to 24)
import { StaffSignIn } from './components/staff/StaffSignIn';
import { StaffWorkspaceLayout, StaffTab } from './components/staff/StaffWorkspaceLayout';
import { FrontDeskKiosk } from './components/staff/FrontDeskKiosk';
import { NurseQueueBoard } from './components/staff/NurseQueueBoard';
import { NurseVitalsModal } from './components/staff/NurseVitalsModal';
import { DoctorCockpit } from './components/staff/DoctorCockpit';
import { DoctorSoapWorkspace } from './components/staff/DoctorSoapWorkspace';
import { AdminDashboard } from './components/staff/AdminDashboard';
import { ItComplianceWorkspace } from './components/staff/ItComplianceWorkspace';

export type AppMode = 'PATIENT_APP' | 'STAFF_PORTAL';

export function App() {
  // Dual-App Mode: Patient Mobile/Kiosk App vs Hospital Staff Portal
  const [appMode, setAppMode] = useState<AppMode>(() => {
    if (typeof window !== 'undefined') {
      const p = window.location.pathname.toLowerCase();
      const q = new URLSearchParams(window.location.search);
      if (p.includes('/staff') || q.get('app') === 'staff') {
        return 'STAFF_PORTAL';
      }
    }
    return 'PATIENT_APP';
  });

  // Global Session State
  const [isStaffSession, setIsStaffSession] = useState<boolean>(false);
  const [isShowingStaffSignIn, setIsShowingStaffSignIn] = useState<boolean>(false);
  const [currentRole, setCurrentRole] = useState<UserRole>('PATIENT');
  const [currentLanguage, setCurrentLanguage] = useState<Language>('en');
  const [isElderlyMode, setIsElderlyMode] = useState<boolean>(false);
  const [patientStep, setPatientStep] = useState<PatientStep>('HOME');

  // Staff State
  const [staffTab, setStaffTab] = useState<StaffTab>('OVERVIEW');
  const [staffName, setStaffName] = useState<string>('Dr. Debi Prasad Jena, MD');
  const [selectedNursePatient, setSelectedNursePatient] = useState<QueueItem | null>(null);
  const [isVitalsModalOpen, setIsVitalsModalOpen] = useState(false);
  const [activeTokenNumber, setActiveTokenNumber] = useState(24);

  // Active Patient State (Token GM-024 Anil Pradhan)
  const [activePatient, setActivePatient] = useState<Partial<PatientProfile>>({
    id: 'MED-GM-024',
    tokenNumber: 24,
    fullName: 'Anil Pradhan',
    age: 58,
    sex: 'MALE',
    phone: '9876543210',
    preferredLanguage: 'en',
    isProxy: false,
    isChild: false,
    isElderly: false,
  });

  const [chiefComplaint, setChiefComplaint] = useState<string>('Chest discomfort');
  const [painScore, setPainScore] = useState<number>(8);
  const [, setSelectedBodyRegions] = useState<string[]>(['CHEST_LEFT', 'ARM_LEFT']);
  const [emergencyRule, setEmergencyRule] = useState<string>('RF_ACS_01: Acute Coronary Signs');

  // Listen for browser navigation changes (/ vs /staff)
  useEffect(() => {
    const handlePopState = () => {
      const p = window.location.pathname.toLowerCase();
      const q = new URLSearchParams(window.location.search);
      if (p.includes('/staff') || q.get('app') === 'staff') {
        setAppMode('STAFF_PORTAL');
      } else {
        setAppMode('PATIENT_APP');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Listen to cross-tab clinical synchronization events
  useEffect(() => {
    const unsubscribe = clinicalStore.subscribe((event) => {
      if (event.type === 'PATIENT_CALLED' && event.payload.tokenNumber === activePatient.tokenNumber) {
        alert(`🔔 Announcement: Token #${activePatient.tokenNumber}, please proceed to ${event.payload.roomNumber}!`);
      }
    });
    return unsubscribe;
  }, [activePatient.tokenNumber]);

  const handleSwitchToStaff = () => {
    setAppMode('STAFF_PORTAL');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/staff');
    }
  };

  const handleSwitchToPatient = () => {
    setAppMode('PATIENT_APP');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/');
    }
  };

  const handleOpenStaffInNewTab = () => {
    window.open('/staff', '_blank');
  };

  const handleOpenPatientInNewTab = () => {
    window.open('/', '_blank');
  };

  // Navigation Handlers for Patient Kiosk
  const handleRedFlagTriggered = (ruleId: string, ruleName: string) => {
    const fullRule = `${ruleId}: ${ruleName}`;
    setEmergencyRule(fullRule);
    clinicalStore.submitPatientIntake(activePatient, chiefComplaint, painScore, fullRule);
    setPatientStep('EMERGENCY');
  };

  const handleOpenVitalsModal = (patient: QueueItem) => {
    setSelectedNursePatient(patient);
    setIsVitalsModalOpen(true);
  };

  const handleSaveVitals = (tokenNumber: number, vitals: VitalsData, newTier?: TriageTier) => {
    clinicalStore.saveNurseVitals(tokenNumber, vitals, newTier);
  };

  const handleSelectPatientForDoctor = (tokenNumber: number) => {
    setActiveTokenNumber(tokenNumber);
    setStaffTab('OVERVIEW');
  };

  // Staff Authentication Handlers
  const handleOpenStaffPortal = () => {
    handleSwitchToStaff();
    setIsShowingStaffSignIn(true);
  };

  const handleStaffSignInSuccess = (role: UserRole, signedInStaffName: string) => {
    setIsStaffSession(true);
    setIsShowingStaffSignIn(false);
    setCurrentRole(role);
    setStaffName(signedInStaffName);

    if (role === 'DOCTOR') setStaffTab('OVERVIEW');
    else if (role === 'NURSE' || role === 'SENIOR_NURSE') setStaffTab('CARE_QUEUE');
    else if (role === 'VOLUNTEER') setStaffTab('REGISTRATION');
    else if (role === 'ADMIN') setStaffTab('HOSPITAL_INSIGHTS');
    else if (role === 'IT_COMPLIANCE') setStaffTab('ACCESS_AUDIT');
  };

  const handleSignOutStaff = () => {
    setIsStaffSession(false);
    setIsShowingStaffSignIn(false);
    setCurrentRole('PATIENT');
  };

  // Get OnBack handler for active patient step
  const getPatientBackHandler = (): (() => void) | undefined => {
    switch (patientStep) {
      case 'WELCOME':
        return () => setPatientStep('HOME');
      case 'CONSENT':
        return () => setPatientStep('WELCOME');
      case 'PROXY':
        return () => setPatientStep('CONSENT');
      case 'REGISTRATION':
        return () => setPatientStep('PROXY');
      case 'SAFETY':
        return () => setPatientStep('REGISTRATION');
      case 'COMPLAINT':
        return () => setPatientStep('SAFETY');
      case 'PAIN_SCALE':
        return () => setPatientStep('COMPLAINT');
      case 'VOICE':
        return () => setPatientStep('PAIN_SCALE');
      case 'DOCUMENT':
        return () => setPatientStep('VOICE');
      case 'READ_BACK':
        return () => setPatientStep('DOCUMENT');
      case 'QUEUE':
        return () => setPatientStep('HOME');
      case 'WALLET':
        return () => setPatientStep('HOME');
      case 'EMERGENCY':
        return () => setPatientStep('SAFETY');
      case 'ELDERLY':
        return () => setPatientStep('PROXY');
      case 'CHILD':
        return () => setPatientStep('PROXY');
      case 'HOME':
      default:
        return undefined;
    }
  };

  // 1. Hospital Staff Portal View (/staff)
  if (appMode === 'STAFF_PORTAL') {
    const breadcrumbMap: Record<StaffTab, string> = {
      OVERVIEW: 'AcuMed / Doctor • D-003',
      CARE_QUEUE: 'AcuMed / Triage nurse • N-007',
      CLINICAL_NOTES: 'AcuMed / Doctor • D-003',
      REGISTRATION: 'AcuMed / Front desk • Volunteer V-014',
      HOSPITAL_INSIGHTS: 'AcuMed / Hospital admin • A-002',
      ACCESS_AUDIT: 'AcuMed / IT / Compliance • IT-004',
    };

    return (
      <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
        {/* Top Staff Portal Header with Cross-App Navigation */}
        <div className="bg-[#203B38] text-white px-4 py-2 text-xs flex items-center justify-between border-b border-teal-800 shadow-sm z-30">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-heading font-black tracking-wide text-sm">
              AcuMed Hospital Staff Portal
            </span>
            <span className="px-2 py-0.5 rounded-full bg-teal-800/80 text-[10px] text-teal-200 font-mono hidden md:inline">
              /staff • Real-Time BroadcastSync Active
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSwitchToPatient}
              className="text-teal-200 hover:text-white underline font-semibold transition-colors flex items-center gap-1"
            >
              <span>📱 Switch to Patient App</span>
            </button>
            <button
              type="button"
              onClick={handleOpenPatientInNewTab}
              className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold transition-all flex items-center gap-1 border border-white/10"
            >
              <span>Open Patient App in New Tab ↗</span>
            </button>
          </div>
        </div>

        {/* Staff Sign-in or Authenticated Desktop Workspace */}
        {!isStaffSession ? (
          <div className="flex-1 flex items-center justify-center p-4">
            <StaffSignIn
              onSignInSuccess={handleStaffSignInSuccess}
              onCancel={handleSwitchToPatient}
            />
          </div>
        ) : (
          <StaffWorkspaceLayout
            currentTab={staffTab}
            onSelectTab={setStaffTab}
            staffRole={currentRole}
            staffName={staffName}
            onLockSession={handleSignOutStaff}
            breadcrumb={breadcrumbMap[staffTab]}
          >
            {staffTab === 'OVERVIEW' && (
              <DoctorCockpit
                activeTokenNumber={activeTokenNumber}
                onOpenSoapEditor={() => setStaffTab('CLINICAL_NOTES')}
                onOrderStatEcg={() => alert('Stat 12-lead ECG dispatched.')}
              />
            )}

            {staffTab === 'CARE_QUEUE' && (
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
            )}

            {staffTab === 'CLINICAL_NOTES' && (
              <DoctorSoapWorkspace
                onBackToCockpit={() => setStaffTab('OVERVIEW')}
              />
            )}

            {staffTab === 'REGISTRATION' && (
              <FrontDeskKiosk
                onStartIntake={(p) => {
                  setActivePatient(p);
                  setAppMode('PATIENT_APP');
                  setIsStaffSession(false);
                  setCurrentRole('PATIENT');
                  setPatientStep('SAFETY');
                }}
              />
            )}

            {staffTab === 'HOSPITAL_INSIGHTS' && (
              <AdminDashboard />
            )}

            {staffTab === 'ACCESS_AUDIT' && (
              <ItComplianceWorkspace />
            )}
          </StaffWorkspaceLayout>
        )}
      </div>
    );
  }

  // 2. Patient Mobile & Kiosk Application View (Screens 1 to 15)
  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col justify-between items-center select-none font-sans">
      {/* Top Patient Header with Staff Portal Switcher */}
      <header className="w-full bg-[#203B38] text-white px-4 py-2.5 text-xs flex items-center justify-between border-b border-teal-800 shadow-sm z-30">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-heading font-black tracking-wide text-sm">
            AcuMed Patient App
          </span>
          <span className="px-2 py-0.5 rounded-full bg-teal-800/80 text-[10px] text-teal-200 font-medium hidden sm:inline">
            Responsive Web App
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSwitchToStaff}
            className="text-teal-200 hover:text-white underline font-semibold transition-colors flex items-center gap-1"
          >
            <span>🖥️ Staff Portal</span>
          </button>
          <button
            type="button"
            onClick={handleOpenStaffInNewTab}
            className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold transition-all flex items-center gap-1 border border-white/10"
          >
            <span>Open Staff Portal in New Tab ↗</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full flex flex-col items-center justify-start">
      {patientStep === 'HOME' ? (
        <PatientHomeCompanion
          language={currentLanguage}
          onLanguageChange={setCurrentLanguage}
          patient={activePatient}
          onStartHospitalVisit={(isEmergency) => {
            if (isEmergency) {
              setPatientStep('SAFETY');
            } else {
              setPatientStep('WELCOME');
            }
          }}
          onOpenWallet={() => setPatientStep('WALLET')}
        />
      ) : (
        <KioskFrame
          language={currentLanguage}
          onLanguageChange={setCurrentLanguage}
          onBack={getPatientBackHandler()}
          showBack={true}
          onOpenStaffPortal={handleOpenStaffPortal}
        >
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
              alert('Redirecting to Assisted Front Desk Helpdesk...');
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
              setChiefComplaint(`${cat} (${dur})`);
              setPatientStep('PAIN_SCALE');
            }}
            onBack={() => setPatientStep('SAFETY')}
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
            onBack={() => setPatientStep('COMPLAINT')}
          />
        )}

        {patientStep === 'VOICE' && (
          <VoiceStory
            language={currentLanguage}
            onVoiceRecorded={(facts, transcript) => {
              console.log('Voice recorded:', facts, transcript);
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
            tokenNumber={activePatient.tokenNumber || 24}
            ruleDescription={emergencyRule}
            onStaffArrived={handleOpenStaffPortal}
          />
        )}

        {patientStep === 'READ_BACK' && (
          <ReadBackReview
            language={currentLanguage}
            patient={activePatient}
            chiefComplaint={chiefComplaint}
            painScore={painScore}
            onConfirm={() => {
              // Clinical Store Submission: publishes patient intake to the shared clinical bus
              clinicalStore.submitPatientIntake(activePatient, chiefComplaint, painScore);
              setPatientStep('QUEUE');
            }}
            onEdit={() => setPatientStep('REGISTRATION')}
          />
        )}

        {patientStep === 'QUEUE' && (
          <PatientQueueStatus
            language={currentLanguage}
            tokenNumber={activePatient.tokenNumber || 24}
            tier={painScore >= 8 ? 'RED' : painScore >= 5 ? 'YELLOW' : 'GREEN'}
            estimatedWaitMinutes={painScore >= 8 ? 2 : painScore >= 5 ? 12 : 25}
            currentCallingToken={activeTokenNumber}
            onConditionDeteriorated={() => {
              clinicalStore.publishAlert({
                tier: 'RED',
                tokenNumber: activePatient.tokenNumber || 24,
                message: `Patient deteriorated at Kiosk: ${chiefComplaint}`,
                timestamp: new Date().toLocaleTimeString(),
              });
              alert('Emergency deterioration alert transmitted directly to Nurse Station.');
            }}
            onOpenWallet={() => setPatientStep('WALLET')}
          />
        )}

        {patientStep === 'WALLET' && (
          <PatientWallet
            language={currentLanguage}
            onBack={() => setPatientStep('HOME')}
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
      </KioskFrame>
      )}
      </main>
    </div>
  );
}

export default App;
