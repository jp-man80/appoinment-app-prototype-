import React, { createContext, useContext, useState, useEffect } from 'react';
import { Hospital, Doctor, QueueToken, Language, TabType, User, QueueToast } from '../types';
import { INITIAL_HOSPITALS, INITIAL_USER_TOKEN, TRANSLATIONS, DEFAULT_USERS } from '../data/mockData';
import { announceToken, playHospitalChime, playEmergencyAlertSound } from '../utils/audio';
import { 
  seedHospitalsIfEmpty, 
  subscribeToHospitals, 
  subscribeToUserTokens,
  updateHospitalToken, 
  saveQueueToken, 
  updateQueueTokenStatus, 
  saveUserProfile, 
  syncEmergencyState 
} from '../services/firestoreService';
import { backendApi } from '../services/backendApi';

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  currentTab: TabType;
  setCurrentTab: (tab: TabType) => void;
  // Auth state
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
  switchUser: (userId: string) => void;
  hospitals: Hospital[];
  selectedHospital: Hospital | null;
  setSelectedHospital: (h: Hospital | null) => void;
  selectedDoctor: Doctor | null;
  setSelectedDoctor: (d: Doctor | null) => void;
  activeToken: QueueToken | null;
  setActiveToken: (token: QueueToken | null) => void;
  tokenHistory: QueueToken[];
  // OPD Doctor Admin Desk State
  gmcServingToken: number;
  advanceGmcToken: () => void;
  emergencyBroadcastActive: boolean;
  toggleEmergencyBroadcast: () => void;
  // Auto Simulation & Live Toasts
  autoQueueSimulation: boolean;
  toggleAutoQueueSimulation: () => void;
  queueToast: QueueToast | null;
  dismissQueueToast: () => void;
  // Radar Map, Health Records & Database Console
  showRadarMap: boolean;
  setShowRadarMap: (val: boolean) => void;
  showRecordsModal: boolean;
  setShowRecordsModal: (val: boolean) => void;
  showDatabaseConsole: boolean;
  setShowDatabaseConsole: (val: boolean) => void;
  // Ambulance tracking
  ambulanceDispatched: boolean;
  ambulanceEtaMins: number;
  dispatchAmbulance: () => void;
  resetAmbulance: () => void;
  // Booking helper
  startBookingForDoctor: (h: Hospital, d: Doctor) => void;
  completeNewBooking: (patientName: string, age: number, gender: 'Female' | 'Male' | 'Other', symptoms: string, date: string, timeSlot: string) => QueueToken;
  cancelActiveToken: () => void;
  // T dictionary
  t: typeof TRANSLATIONS.en;
  // View mode
  isMobileFrame: boolean;
  setIsMobileFrame: (val: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const stored = localStorage.getItem('queueless_language');
      if (stored === 'en' || stored === 'ta') {
        return stored;
      }
    } catch {
      // ignore in environments where storage is blocked
    }
    return 'en';
  });

  // Auth state with persistence
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const savedUser = localStorage.getItem('queueless_user');
      if (savedUser) {
        return JSON.parse(savedUser);
      }
    } catch {
      // ignore
    }
    return DEFAULT_USERS[0];
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const savedAuth = localStorage.getItem('queueless_auth');
      if (savedAuth !== null) {
        return savedAuth === 'true';
      }
    } catch {
      // ignore
    }
    return true; // Default logged in as Priya Ramesh for instant demo experience
  });

  const [currentTab, setCurrentTab] = useState<TabType>('login');
  const [hospitals, setHospitals] = useState<Hospital[]>(INITIAL_HOSPITALS);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(INITIAL_HOSPITALS[0]);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(INITIAL_HOSPITALS[0].doctors[0]);
  
  const [activeToken, setActiveToken] = useState<QueueToken | null>(INITIAL_USER_TOKEN);
  const [tokenHistory, setTokenHistory] = useState<QueueToken[]>([]);
  
  const [gmcServingToken, setGmcServingToken] = useState<number>(41);
  const [emergencyBroadcastActive, setEmergencyBroadcastActive] = useState<boolean>(false);
  
  const [ambulanceDispatched, setAmbulanceDispatched] = useState<boolean>(false);
  const [ambulanceEtaMins, setAmbulanceEtaMins] = useState<number>(4);
  const [isMobileFrame, setIsMobileFrame] = useState<boolean>(true);

  // Auto simulation & live queue toast states
  const [queueToast, setQueueToast] = useState<QueueToast | null>(null);
  const [autoQueueSimulation, setAutoQueueSimulation] = useState<boolean>(true);
  const [showRadarMap, setShowRadarMap] = useState<boolean>(false);
  const [showRecordsModal, setShowRecordsModal] = useState<boolean>(false);
  const [showDatabaseConsole, setShowDatabaseConsole] = useState<boolean>(false);

  const dismissQueueToast = () => setQueueToast(null);
  const toggleAutoQueueSimulation = () => setAutoQueueSimulation(prev => !prev);

  // Sync document language attribute and localStorage
  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('queueless_language', lang);
    } catch (e) {
      console.warn('Could not persist language to localStorage', e);
    }
  };

  const login = (user: User) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    try {
      localStorage.setItem('queueless_user', JSON.stringify(user));
      localStorage.setItem('queueless_auth', 'true');
    } catch (e) {
      console.warn('Could not save login state', e);
    }
    // Save profile to Firestore
    saveUserProfile(user);

    if (user.role === 'doctor') {
      setCurrentTab('doctor-desk');
    } else {
      setCurrentTab('home');
    }
    playHospitalChime();
  };

  const logout = () => {
    setIsAuthenticated(false);
    try {
      localStorage.setItem('queueless_auth', 'false');
    } catch (e) {
      console.warn('Could not save logout state', e);
    }
    setCurrentTab('login');
  };

  const switchUser = (userId: string) => {
    const found = DEFAULT_USERS.find(u => u.id === userId);
    if (found) {
      login(found);
    }
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Listen to storage events for cross-tab synchronization
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'queueless_language' && (e.newValue === 'en' || e.newValue === 'ta')) {
        setLanguageState(e.newValue);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Firestore Real-Time Hospital & Live Queue Synchronization
  useEffect(() => {
    // Seed initial hospitals if Firestore collection is fresh
    seedHospitalsIfEmpty().then((seedList) => {
      if (seedList && seedList.length > 0) {
        setHospitals(seedList);
        const gmc = seedList.find(h => h.id === 'gmc-karur');
        if (gmc && gmc.currentToken) {
          setGmcServingToken(gmc.currentToken);
        }
      }
    });

    // Subscribe to live multi-user hospital telemetry changes
    const unsub = subscribeToHospitals((updatedList) => {
      if (updatedList && updatedList.length > 0) {
        setHospitals(updatedList);
        const gmc = updatedList.find(h => h.id === 'gmc-karur');
        if (gmc && gmc.currentToken) {
          setGmcServingToken(gmc.currentToken);
        }
      }
    });

    return () => unsub();
  }, []);

  // Real-time synchronization of user's active tokens from Firestore
  useEffect(() => {
    if (!currentUser) return;
    const unsubTokens = subscribeToUserTokens(currentUser.name, (tokens) => {
      if (tokens && tokens.length > 0) {
        const waitingOrServing = tokens.find(t => t.status === 'waiting' || t.status === 'serving') || tokens[0];
        setActiveToken(waitingOrServing);
        setTokenHistory(tokens.filter(t => t.id !== waitingOrServing.id));
      }
    });
    return () => unsubTokens();
  }, [currentUser]);

  // Sync token state whenever GMC serving token changes
  useEffect(() => {
    if (activeToken && activeToken.hospitalId === 'gmc-karur') {
      const remainingAhead = Math.max(0, activeToken.tokenNumber - gmcServingToken);
      const estWait = remainingAhead * 4;
      
      setActiveToken(prev => prev ? {
        ...prev,
        aheadInQueue: remainingAhead,
        estimatedWaitMinutes: estWait,
        status: remainingAhead === 0 ? 'serving' : 'waiting'
      } : null);
    }
  }, [gmcServingToken]);

  // Ambulance ETA countdown simulation
  useEffect(() => {
    if (!ambulanceDispatched) return;
    const interval = setInterval(() => {
      setAmbulanceEtaMins(prev => {
        if (prev <= 1) return 1;
        return prev - 1;
      });
    }, 25000);
    return () => clearInterval(interval);
  }, [ambulanceDispatched]);

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ta' : 'en');
  };

  const advanceGmcToken = () => {
    const next = gmcServingToken + 1;
    setGmcServingToken(next);
    
    // Update GMC hospital current token
    setHospitals(prev => prev.map(h => {
      if (h.id === 'gmc-karur') {
        return { ...h, currentToken: next };
      }
      return h;
    }));

    // Persist to Firestore database directly & via Express backend
    updateHospitalToken('gmc-karur', next, Math.max(0, 43 - next) * 4);
    backendApi.advanceToken('gmc-karur', next, Math.max(0, 43 - next) * 4).catch(console.warn);

    // Trigger toast notification based on user's active token
    const userTokenNum = activeToken?.tokenNumber || 43;
    if (next === userTokenNum) {
      setQueueToast({
        id: `toast-${Date.now()}`,
        type: 'turn',
        tokenNumber: next,
        message: `IT'S YOUR TURN! Token #${next}, proceed to OPD Room 3.`,
        messageTa: `உங்கள் முறை வந்துவிட்டது! டோக்கன் #${next}, அறை 3க்கு செல்லவும்.`
      });
      announceToken(next, 'OPD Room 3', language);
    } else if (next + 1 === userTokenNum) {
      setQueueToast({
        id: `toast-${Date.now()}`,
        type: 'urgent',
        tokenNumber: next,
        message: `Token #${next} called! You are NEXT in line (Token #${userTokenNum}).`,
        messageTa: `டோக்கன் #${next} அழைக்கப்பட்டது! அடுத்தது உங்கள் முறை.`
      });
      playHospitalChime();
    } else {
      setQueueToast({
        id: `toast-${Date.now()}`,
        type: 'info',
        tokenNumber: next,
        message: `Now serving Token #${next} at OPD Room 3.`,
        messageTa: `புறநோயாளி அறை 3ல் டோக்கன் #${next} அழைக்கப்படுகிறது.`
      });
      announceToken(next, 'OPD Room 3', language);
    }
  };

  // Auto queue rush simulation (advances tokens automatically every 28s)
  useEffect(() => {
    if (!autoQueueSimulation) return;
    const interval = setInterval(() => {
      if (gmcServingToken < 45) {
        advanceGmcToken();
      }
    }, 28000);
    return () => clearInterval(interval);
  }, [autoQueueSimulation, gmcServingToken]);

  const toggleEmergencyBroadcast = () => {
    setEmergencyBroadcastActive(prev => {
      const nextVal = !prev;
      if (nextVal) {
        playEmergencyAlertSound();
      }
      syncEmergencyState(nextVal, ambulanceEtaMins);
      backendApi.syncEmergency(nextVal, ambulanceEtaMins).catch(console.warn);
      return nextVal;
    });
  };

  const dispatchAmbulance = () => {
    setAmbulanceDispatched(true);
    setAmbulanceEtaMins(4);
    playEmergencyAlertSound();
    syncEmergencyState(true, 4);
    backendApi.syncEmergency(true, 4).catch(console.warn);
  };

  const resetAmbulance = () => {
    setAmbulanceDispatched(false);
    setAmbulanceEtaMins(4);
    syncEmergencyState(false, 4);
    backendApi.syncEmergency(false, 4).catch(console.warn);
  };

  const startBookingForDoctor = (hospital: Hospital, doctor: Doctor) => {
    setSelectedHospital(hospital);
    setSelectedDoctor(doctor);
    setCurrentTab('booking');
  };

  const completeNewBooking = (
    patientName: string,
    age: number,
    gender: 'Female' | 'Male' | 'Other',
    symptoms: string,
    date: string,
    timeSlot: string
  ): QueueToken => {
    const hospital = selectedHospital || INITIAL_HOSPITALS[0];
    const doctor = selectedDoctor || hospital.doctors[0];
    const newTokenNum = hospital.currentToken + 3; // 3 patients ahead

    const newToken: QueueToken = {
      id: `token-${Date.now()}`,
      tokenNumber: newTokenNum,
      hospitalId: hospital.id,
      hospitalName: hospital.name,
      doctorName: doctor.name,
      department: doctor.department,
      roomNumber: doctor.roomNumber,
      date,
      timeSlot,
      patientName,
      patientAge: age,
      patientGender: gender,
      symptoms,
      status: 'waiting',
      bookedAt: 'Just now',
      estimatedWaitMinutes: 12,
      aheadInQueue: 3
    };

    setActiveToken(newToken);
    saveQueueToken(newToken); // Persist to Firestore directly
    backendApi.bookQueueToken(newToken).catch(console.warn); // Persist via Express backend
    playHospitalChime();
    return newToken;
  };

  const cancelActiveToken = () => {
    if (activeToken) {
      updateQueueTokenStatus(activeToken.id, 'cancelled'); // Update in Firestore directly
      backendApi.updateTokenStatus(activeToken.id, 'cancelled').catch(console.warn); // Update via backend
      setTokenHistory(prev => [{ ...activeToken, status: 'cancelled' }, ...prev]);
      setActiveToken(null);
    }
  };

  const t = TRANSLATIONS[language];

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        currentTab,
        setCurrentTab,
        currentUser,
        isAuthenticated,
        login,
        logout,
        switchUser,
        hospitals,
        selectedHospital,
        setSelectedHospital,
        selectedDoctor,
        setSelectedDoctor,
        activeToken,
        setActiveToken,
        tokenHistory,
        gmcServingToken,
        advanceGmcToken,
        emergencyBroadcastActive,
        toggleEmergencyBroadcast,
        autoQueueSimulation,
        toggleAutoQueueSimulation,
        queueToast,
        dismissQueueToast,
        showRadarMap,
        setShowRadarMap,
        showRecordsModal,
        setShowRecordsModal,
        showDatabaseConsole,
        setShowDatabaseConsole,
        ambulanceDispatched,
        ambulanceEtaMins,
        dispatchAmbulance,
        resetAmbulance,
        startBookingForDoctor,
        completeNewBooking,
        cancelActiveToken,
        t,
        isMobileFrame,
        setIsMobileFrame
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
