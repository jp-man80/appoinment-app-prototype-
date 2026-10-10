import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { EmergencyBanner } from './components/EmergencyBanner';
import { BottomNav } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { HospitalDetailView } from './components/HospitalDetailView';
import { BookingWizard } from './components/BookingWizard';
import { VisitsView } from './components/VisitsView';
import { AIHelpView } from './components/AIHelpView';
import { EmergencyView } from './components/EmergencyView';
import { DoctorDeskView } from './components/DoctorDeskView';
import { ProfileView } from './components/ProfileView';
import { LoginView } from './components/LoginView';
import { QueueNotificationToast } from './components/QueueNotificationToast';
import { DigitalHealthRecordsModal } from './components/DigitalHealthRecordsModal';
import { FirestoreConsoleModal } from './components/FirestoreConsoleModal';

const AppContent: React.FC = () => {
  const { 
    currentTab, 
    isMobileFrame, 
    showRecordsModal, 
    setShowRecordsModal,
    showDatabaseConsole,
    setShowDatabaseConsole 
  } = useApp();

  const isAuthScreen = currentTab === 'login';

  return (
    <div className="min-h-screen bg-[#060a09] bg-cyber-grid flex justify-center items-start text-[#edf5f2] selection:bg-[#00d6a4] selection:text-[#00201b]">
      {/* Real-time Queue Notification Toast HUD */}
      <QueueNotificationToast />

      {/* Digital Health Records Modal */}
      {showRecordsModal && (
        <DigitalHealthRecordsModal onClose={() => setShowRecordsModal(false)} />
      )}

      {/* Live Firestore Database Explorer & Console Modal */}
      {showDatabaseConsole && (
        <FirestoreConsoleModal onClose={() => setShowDatabaseConsole(false)} />
      )}

      {/* Device wrapper */}
      <div 
        className={`w-full ${
          isMobileFrame ? 'max-w-[412px] min-h-screen shadow-[0_0_50px_rgba(0,0,0,0.9)]' : 'max-w-2xl min-h-screen'
        } bg-[#0a0f0e] relative flex flex-col border-x border-[#00d6a4]/20`}
      >
        {/* Sticky App Header (hidden on dedicated auth screen) */}
        {!isAuthScreen && <Header />}

        {/* Scrollable Main View Area */}
        <main className={`flex-1 w-full px-4 pt-3 ${isAuthScreen ? 'pb-8' : 'pb-24'} overflow-y-auto`}>
          {/* Triage banner on appropriate screens */}
          {!isAuthScreen && (currentTab === 'home' || currentTab === 'visits' || currentTab === 'ai-help') && (
            <EmergencyBanner />
          )}

          {/* View Routing */}
          {currentTab === 'login' && <LoginView />}
          {currentTab === 'home' && <HomeView />}
          {currentTab === 'hospital-detail' && <HospitalDetailView />}
          {currentTab === 'booking' && <BookingWizard />}
          {currentTab === 'visits' && <VisitsView />}
          {currentTab === 'ai-help' && <AIHelpView />}
          {currentTab === 'emergency' && <EmergencyView />}
          {currentTab === 'doctor-desk' && <DoctorDeskView />}
          {currentTab === 'profile' && <ProfileView />}
        </main>

        {/* Fixed Bottom Navigation (hidden on dedicated auth screen) */}
        {!isAuthScreen && <BottomNav />}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
