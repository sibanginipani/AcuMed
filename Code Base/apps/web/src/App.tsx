import React, { useState, useEffect } from 'react';
import { Language, UserRole, PatientProfile, QueueItem, VitalsData, TriageTier, PatientStep } from './types';
import { clinicalStore } from './services/clinicalStore';

// Supabase Authentication & Role-Based Route Guards
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ProtectedRoute } from './components/common/ProtectedRoute';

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
import { PatientSignIn } from './components/patient/PatientSignIn';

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

function MainApp() {
  const { isAuthenticated, staffProfile, signOut: authSignOut } = useAuth();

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

  // Session State (Derived from Supabase Auth with demo fallback)
  const [localStaffSession, setLocalStaffSession] = useState<boolean>(false);
  const [localRole, setLocalRole] = useState<UserRole>('DOCTOR');
  const [localStaffName, setLocalStaffName] = useState<string>('Dr. Debi Prasad Jena, MD');

  const isStaffSession = isAuthenticated || localStaffSession;
  const currentRole: UserRole = staffProfile?.role || (localStaffSession ? localRole : 'PATIENT');
  const staffName: string = staffProfile?.fullName || localStaffName;

  const [currentLanguage, setCurrentLanguage] = useState<Language>('en');
  const [isElderlyMode] = useState<boolean>(false);
  const [patientStep, setPatientStep] = useState<PatientStep>('SIGN_IN');

  // Staff State
  const [staffTab, setStaffTab] = useState<StaffTab>('OVERVIEW');
  const [selectedNursePatient, setSelectedNursePatient] = useState<QueueItem | null>(null);
  const [isVitalsModalOpen, setIsVitalsModalOpen] = useState(false);
  const [activeTokenNumber, setActiveTokenNumber] = useState(24);

  // Reactive Queue Version to force re-render across component tree on clinicalStore changes
  const [queueVersion, setQueueVersion] = useState<number>(0);

  // Active Patient State (Anil Pradhan - starts without active OPD visit until patient checks in)
  const [activePatient, setActivePatient] = useState<Partial<PatientProfile>>({
    id: 'MED-GM-024',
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
  const [emergencyRule, setEmergencyRule] = useState<string>('RF_ACS_01: Acute Coronary Signs');
  const [complaintTitle, setComplaintTitle] = useState<string>('Chest discomfort');
  const [complaintDuration, setComplaintDuration] = useState<'TODAY' | 'DAYS' | 'WEEKS'>('DAYS');
  const [voiceTranscript, setVoiceTranscript] = useState<string>('Patient described pressure across chest, sweating, and shortness of breath.');
  const [voiceEnglishTranslation, setVoiceEnglishTranslation] = useState<string>('I have had chest pain and pressure radiating to my throat for 2 days.');
  const [isEmergencyVisit, setIsEmergencyVisit] = useState<boolean>(false);

  // Helper: Default authorized tab by role
  const getDefaultTabForRole = (r: UserRole): StaffTab => {
    switch (r) {
      case 'DOCTOR':
        return 'OVERVIEW';
      case 'NURSE':
      case 'SENIOR_NURSE':
        return 'CARE_QUEUE';
      case 'VOLUNTEER':
        return 'REGISTRATION';
      case 'ADMIN':
        return 'HOSPITAL_INSIGHTS';
      case 'IT_COMPLIANCE':
        return 'ACCESS_AUDIT';
      default:
        return 'OVERVIEW';
    }
  };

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

  // Listen to cross-tab clinical synchronization events & update queueVersion
  useEffect(() => {
    const unsubscribe = clinicalStore.subscribe((event) => {
      setQueueVersion((v) => v + 1);
      if (event.type === 'PATIENT_CALLED' && event.payload?.tokenNumber === activePatient.tokenNumber) {
        const ch = event.payload.roomNumber || event.payload.chamber || 'OPD Chamber';
        alert(`🔔 Announcement: Token #${activePatient.tokenNumber}, please proceed to ${ch}!`);
      }
    });

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'acumed_live_queue_v1' || e.key === 'acumed_current_calling_token_v1') {
        setQueueVersion((v) => v + 1);
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      unsubscribe();
      window.removeEventListener('storage', handleStorage);
    };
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

  const handleOpenPatientInNewTab = () => {
    window.open('/', '_blank');
  };

  // Navigation Handlers for Patient Kiosk
  const handleRedFlagTriggered = (ruleId: string, ruleName: string) => {
    const fullRule = `${ruleId}: ${ruleName}`;
    setEmergencyRule(fullRule);
    setIsEmergencyVisit(true);
    const item = clinicalStore.submitPatientIntake(activePatient, chiefComplaint, 10, fullRule);
    if (item?.tokenNumber) {
      setActivePatient((p) => ({ ...p, tokenNumber: item.tokenNumber }));
      setActiveTokenNumber(item.tokenNumber);
    }
    setPatientStep('EMERGENCY');
  };

  const handleOpenVitalsModal = (patient: QueueItem) => {
    setSelectedNursePatient(patient);
    setIsVitalsModalOpen(true);
  };

  const handleSaveVitals = (
    tokenNumber: number,
    vitals: VitalsData,
    newTier?: TriageTier,
    assignedChamber?: string,
    doctorName?: string
  ) => {
    clinicalStore.saveNurseVitals(tokenNumber, vitals, newTier, assignedChamber, doctorName);
  };

  const handleSelectPatientForDoctor = (tokenNumber: number) => {
    setActiveTokenNumber(tokenNumber);
    setStaffTab('OVERVIEW');
  };

  // Staff Authentication Handlers
  const handleOpenStaffPortal = () => {
    handleSwitchToStaff();
  };

  const handleStaffSignInSuccess = (role: UserRole, signedInStaffName: string) => {
    setLocalStaffSession(true);
    setLocalRole(role);
    setLocalStaffName(signedInStaffName);
    setStaffTab(getDefaultTabForRole(role));
  };

  const handleSignOutStaff = async () => {
    await authSignOut();
    setLocalStaffSession(false);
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
              /staff • Supabase Realtime Active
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
              <ProtectedRoute
                allowedRoles={['DOCTOR', 'ADMIN']}
                currentRole={currentRole}
                tabName="Doctor Clinical Cockpit"
                onNavigateAuthorized={(r) => setStaffTab(getDefaultTabForRole(r))}
                onSignOut={handleSignOutStaff}
              >
                <DoctorCockpit
                  activeTokenNumber={activeTokenNumber}
                  onSelectToken={(t) => setActiveTokenNumber(t)}
                  onOpenSoapEditor={() => setStaffTab('CLINICAL_NOTES')}
                  onOrderStatEcg={() => alert('Stat 12-lead ECG dispatched.')}
                />
              </ProtectedRoute>
            )}

            {staffTab === 'CARE_QUEUE' && (
              <ProtectedRoute
                allowedRoles={['DOCTOR', 'NURSE', 'SENIOR_NURSE', 'ADMIN']}
                currentRole={currentRole}
                tabName="Nurse Triage Queue Board"
                onNavigateAuthorized={(r) => setStaffTab(getDefaultTabForRole(r))}
                onSignOut={handleSignOutStaff}
              >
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
              </ProtectedRoute>
            )}

            {staffTab === 'CLINICAL_NOTES' && (
              <ProtectedRoute
                allowedRoles={['DOCTOR']}
                currentRole={currentRole}
                tabName="Doctor SOAP Studio & Provenance"
                onNavigateAuthorized={(r) => setStaffTab(getDefaultTabForRole(r))}
                onSignOut={handleSignOutStaff}
              >
                <DoctorSoapWorkspace
                  activeTokenNumber={activeTokenNumber}
                  onBackToCockpit={() => setStaffTab('OVERVIEW')}
                />
              </ProtectedRoute>
            )}

            {staffTab === 'REGISTRATION' && (
              <ProtectedRoute
                allowedRoles={['VOLUNTEER', 'ADMIN', 'DOCTOR', 'NURSE', 'SENIOR_NURSE']}
                currentRole={currentRole}
                tabName="Front Desk & Registration Kiosk"
                onNavigateAuthorized={(r) => setStaffTab(getDefaultTabForRole(r))}
                onSignOut={handleSignOutStaff}
              >
                <FrontDeskKiosk
                  onStartIntake={(p) => {
                    setActivePatient(p);
                    setAppMode('PATIENT_APP');
                    setLocalStaffSession(false);
                    setPatientStep('SAFETY');
                  }}
                />
              </ProtectedRoute>
            )}

            {staffTab === 'HOSPITAL_INSIGHTS' && (
              <ProtectedRoute
                allowedRoles={['ADMIN']}
                currentRole={currentRole}
                tabName="Hospital Administration & Analytics"
                onNavigateAuthorized={(r) => setStaffTab(getDefaultTabForRole(r))}
                onSignOut={handleSignOutStaff}
              >
                <AdminDashboard />
              </ProtectedRoute>
            )}

            {staffTab === 'ACCESS_AUDIT' && (
              <ProtectedRoute
                allowedRoles={['IT_COMPLIANCE', 'ADMIN']}
                currentRole={currentRole}
                tabName="IT & DPDP Cryptographic Audit Trail"
                onNavigateAuthorized={(r) => setStaffTab(getDefaultTabForRole(r))}
                onSignOut={handleSignOutStaff}
              >
                <ItComplianceWorkspace />
              </ProtectedRoute>
            )}
          </StaffWorkspaceLayout>
        )}
      </div>
    );
  }

  // 2. Patient Mobile & Kiosk Application View (Screens 1 to 15)
  return (
    <div className="min-h-screen bg-[#F5F7FB] flex flex-col justify-between items-center select-none font-sans">
      <main className="flex-1 w-full flex flex-col items-center justify-start">
        {patientStep === 'SIGN_IN' ? (
          <PatientSignIn
            currentLanguage={currentLanguage}
            onLanguageChange={setCurrentLanguage}
            onSignInSuccess={(patientData) => {
              const isAnil = patientData.fullName?.toLowerCase().includes('anil');
              const sanitized: Partial<PatientProfile> = {
                ...patientData,
                sex: isAnil ? 'MALE' : (patientData.sex || 'MALE'),
              };
              setActivePatient(sanitized);
              if (sanitized.tokenNumber) {
                setActiveTokenNumber(sanitized.tokenNumber);
              }
              if (patientData.preferredLanguage) {
                setCurrentLanguage(patientData.preferredLanguage);
              }
              setPatientStep('HOME');
            }}
            onOpenStaffPortal={handleOpenStaffPortal}
          />
        ) : patientStep === 'HOME' ? (
          <PatientHomeCompanion
            language={currentLanguage}
            onLanguageChange={setCurrentLanguage}
            patient={activePatient}
            onStartHospitalVisit={(isEmergency) => {
              setIsEmergencyVisit(!!isEmergency);
              if (isEmergency) {
                setPatientStep('SAFETY');
              } else {
                setPatientStep('WELCOME');
              }
            }}
            onOpenWallet={() => setPatientStep('WALLET')}
            onSignOut={() => setPatientStep('SIGN_IN')}
          />
        ) : (
          <KioskFrame
            language={currentLanguage}
            onLanguageChange={setCurrentLanguage}
            onBack={getPatientBackHandler()}
            onExitHome={() => setPatientStep('HOME')}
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
                  alert('For in-person assistance, District Hospital Kendrapara helpdesk staff is available at Counter 1.');
                  setPatientStep('HOME');
                }}
                onBack={() => setPatientStep('WELCOME')}
              />
            )}

            {patientStep === 'PROXY' && (
              <VisitProxy
                language={currentLanguage}
                onSelect={(isProxy, proxyRelation) => {
                  setActivePatient((p) => ({
                    ...p,
                    isProxy,
                    proxyRelation,
                    isChild: proxyRelation === 'CHILD',
                    isElderly: proxyRelation === 'PARENT',
                  }));
                  setPatientStep('REGISTRATION');
                }}
                onBack={() => setPatientStep('CONSENT')}
              />
            )}

            {patientStep === 'REGISTRATION' && (
              <PatientRegistration
                language={currentLanguage}
                initialProfile={activePatient}
                onComplete={(profile) => {
                  const isAnil = profile.fullName?.toLowerCase().includes('anil');
                  setActivePatient((p) => ({
                    ...p,
                    ...profile,
                    sex: isAnil ? 'MALE' : (profile.sex || p.sex || 'MALE'),
                  }));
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
                initialCategory={chiefComplaint}
                onSelectComplaint={(cat, localizedTitle) => {
                  setChiefComplaint(cat);
                  setComplaintTitle(localizedTitle);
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
                initialDuration={complaintDuration}
                initialTranscript={voiceTranscript}
                initialTranslation={voiceEnglishTranslation}
                onVoiceRecorded={(_facts, transcript, duration, englishTranslation) => {
                  setComplaintDuration(duration);
                  setVoiceTranscript(transcript);
                  if (englishTranslation) setVoiceEnglishTranslation(englishTranslation);
                  setPatientStep('DOCUMENT');
                }}
                onBack={() => setPatientStep('PAIN_SCALE')}
              />
            )}

            {patientStep === 'DOCUMENT' && (
              <DocumentUpload
                language={currentLanguage}
                encounterId={activePatient?.id}
                onDocumentProcessed={() => {
                  setPatientStep('READ_BACK');
                }}
                onSkip={() => setPatientStep('READ_BACK')}
                onBack={() => setPatientStep('VOICE')}
              />
            )}

            {patientStep === 'EMERGENCY' && (
              <EmergencyHandoff
                language={currentLanguage}
                tokenNumber={activePatient.tokenNumber || activeTokenNumber}
                ruleDescription={emergencyRule}
                onStaffArrived={handleOpenStaffPortal}
              />
            )}

            {patientStep === 'READ_BACK' && (
              <ReadBackReview
                language={currentLanguage}
                patient={activePatient}
                chiefComplaint={chiefComplaint}
                complaintTitle={complaintTitle}
                duration={complaintDuration}
                voiceTranscript={voiceTranscript}
                voiceEnglishTranslation={voiceEnglishTranslation}
                painScore={painScore}
                isEmergency={isEmergencyVisit}
                onConfirm={() => {
                  const newQueueItem = clinicalStore.submitPatientIntake(activePatient, chiefComplaint, painScore);
                  const newToken = newQueueItem?.tokenNumber || (Math.floor(Math.random() * 50) + 1);
                  setActivePatient((p) => ({ ...p, tokenNumber: newToken }));
                  setActiveTokenNumber(newToken);
                  setPatientStep('QUEUE');
                }}
                onEditSection={(section) => {
                  if (section === 'REGISTRATION') setPatientStep('REGISTRATION');
                  else if (section === 'COMPLAINT') setPatientStep('COMPLAINT');
                  else if (section === 'PAIN') setPatientStep('PAIN_SCALE');
                  else if (section === 'VOICE') setPatientStep('VOICE');
                }}
              />
            )}

            {patientStep === 'QUEUE' && (() => {
              const patientToken = activePatient.tokenNumber || activeTokenNumber || 24;
              const currentQItem = clinicalStore.getQueue().find(q => q.tokenNumber === patientToken);
              const callingToken = clinicalStore.getCurrentCallingToken();
              return (
                <PatientQueueStatus
                  key={`queue-status-${patientToken}-${queueVersion}`}
                  language={currentLanguage}
                  tokenNumber={patientToken}
                  patientName={activePatient.fullName || currentQItem?.name || 'Anil Pradhan'}
                  tier={currentQItem?.tier || (isEmergencyVisit || painScore >= 8 ? 'RED' : painScore >= 5 ? 'YELLOW' : 'GREEN')}
                  estimatedWaitMinutes={currentQItem?.tier === 'RED' ? 2 : currentQItem?.tier === 'ORANGE' ? 5 : currentQItem?.tier === 'YELLOW' ? 12 : 25}
                  currentCallingToken={callingToken || activeTokenNumber}
                  assignedChamber={currentQItem?.assignedChamber || 'Chamber 3 (Dr. Jena)'}
                  assignedDoctorName={currentQItem?.assignedDoctorName || 'Dr. Debi Prasad Jena, MD'}
                  onConditionDeteriorated={() => {
                    clinicalStore.publishAlert({
                      tier: 'RED',
                      tokenNumber: patientToken,
                      message: `Patient deteriorated at Kiosk: ${complaintTitle || chiefComplaint}`,
                      timestamp: new Date().toLocaleTimeString(),
                    });
                    alert('Emergency deterioration alert transmitted directly to Nurse Station.');
                  }}
                  onGoHome={() => setPatientStep('HOME')}
                  onOpenWallet={() => setPatientStep('WALLET')}
                />
              );
            })()}

            {patientStep === 'WALLET' && (
              <PatientWallet
                language={currentLanguage}
                patient={activePatient}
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

export function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

export default App;
