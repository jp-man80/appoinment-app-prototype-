import React from 'react';
import { useApp } from '../context/AppContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { playCyberClickSound } from '../utils/audio';

export const ProfileView: React.FC = () => {
  const { 
    language, 
    setCurrentTab, 
    isMobileFrame, 
    setIsMobileFrame,
    currentUser,
    isAuthenticated,
    logout,
    setShowRecordsModal,
    setShowDatabaseConsole,
    t
  } = useApp();

  const handleNav = (tab: any) => {
    playCyberClickSound();
    setCurrentTab(tab);
  };

  const handleLogout = () => {
    playCyberClickSound();
    logout();
  };

  return (
    <div className="flex flex-col space-y-4 pb-6">
      {/* User Header Profile Card */}
      {isAuthenticated && currentUser ? (
        <div className="glass-cyber p-4.5 rounded-2xl flex items-center gap-3.5 relative overflow-hidden border border-[#00d6a4]/30 shadow-[0_0_20px_rgba(0,214,164,0.15)] font-mono">
          <div className="cyber-scanline" />

          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00d6a4] to-[#00685b] text-[#00201b] flex items-center justify-center text-[20px] font-black shadow-[0_0_15px_rgba(0,214,164,0.4)]">
            {currentUser.avatarText || 'PR'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-bold text-[#edf5f2] truncate">
                {language === 'ta' ? currentUser.nameTa : currentUser.name}
              </h2>
              <span className="text-[10px] font-bold bg-[#173832] text-[#00d6a4] px-2 py-0.5 rounded border border-[#00d6a4]/30 uppercase">
                {currentUser.role}
              </span>
            </div>
            <p className="text-[11px] text-[#a0b5ae] truncate mt-0.5">
              +91 {currentUser.phone} · {currentUser.city}
            </p>
            {currentUser.abhaId && (
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="text-[10px] bg-[#0e1614] text-[#85edd9] font-bold px-2 py-0.5 rounded border border-[#00d6a4]/30">
                  ABHA: {currentUser.abhaId}
                </span>
              </div>
            )}
            {currentUser.doctorLicenseNumber && (
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="text-[10px] bg-[#0e1614] text-[#85edd9] font-bold px-2 py-0.5 rounded border border-[#00d6a4]/30">
                  LICENSE: {currentUser.doctorLicenseNumber}
                </span>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Not Logged In State Card */
        <div className="glass-cyber p-5 rounded-2xl flex flex-col items-center text-center space-y-3 border border-[#00d6a4]/30">
          <div className="w-12 h-12 rounded-xl bg-[#0e1614] border border-[#00d6a4]/30 text-[#00d6a4] flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-[28px]">account_circle</span>
          </div>
          <div>
            <h3 className="text-[16px] font-bold text-[#edf5f2]">
              {language === 'ta' ? 'உள்நுழையவில்லை' : 'NO ACTIVE BIOMETRIC SESSION'}
            </h3>
            <p className="text-[12px] text-[#a0b5ae] mt-0.5 font-mono">
              {language === 'ta' ? 'டோக்கன் நிலை மற்றும் முந்தைய மருத்துவ பதிவுகளை அணுக உள்நுழைக' : 'Sign in to access your live tokens, prescriptions, and ABHA ID'}
            </p>
          </div>
          <button
            onClick={() => handleNav('login')}
            className="h-[44px] px-6 bg-gradient-to-r from-[#00d6a4] to-[#008373] text-[#00201b] rounded-xl font-mono font-bold text-[13px] shadow-[0_0_15px_rgba(0,214,164,0.3)] hover:scale-105 transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">login</span>
            <span>{language === 'ta' ? 'உள்நுழைக / பதிவு செய்க' : 'INITIALIZE SIGN IN'}</span>
          </button>
        </div>
      )}

      {/* Feature Cards / Interactive Records & Pharmacy */}
      <div className="grid grid-cols-2 gap-2.5 font-mono">
        <button
          onClick={() => { playCyberClickSound(); setShowRecordsModal(true); }}
          className="glass-cyber-interactive p-3.5 rounded-xl flex flex-col space-y-2 border border-[#00d6a4]/30 hover:border-[#00d6a4] text-left transition-all"
        >
          <span className="material-symbols-outlined text-[#00d6a4] text-[26px]">pill</span>
          <div>
            <h4 className="text-[13px] font-bold text-[#edf5f2]">
              Digital Pharmacy
            </h4>
            <span className="text-[9px] text-[#526b64] block">Rx Dosage & Refill</span>
          </div>
          <span className="text-[9px] bg-[#173832] text-[#85edd9] px-2 py-0.5 rounded w-max font-bold border border-[#00d6a4]/30">
            VIEW DOSAGE →
          </span>
        </button>

        <button
          onClick={() => { playCyberClickSound(); setShowRecordsModal(true); }}
          className="glass-cyber-interactive p-3.5 rounded-xl flex flex-col space-y-2 border border-[#00d6a4]/30 hover:border-[#00d6a4] text-left transition-all"
        >
          <span className="material-symbols-outlined text-[#00d6a4] text-[26px]">receipt_long</span>
          <div>
            <h4 className="text-[13px] font-bold text-[#edf5f2]">
              Health Records
            </h4>
            <span className="text-[9px] text-[#526b64] block">Labs & ABHA Card</span>
          </div>
          <span className="text-[9px] bg-[#173832] text-[#85edd9] px-2 py-0.5 rounded w-max font-bold border border-[#00d6a4]/30">
            OPEN LABS →
          </span>
        </button>
      </div>

      {/* Administration & Testing Tools */}
      <div className="glass-cyber p-4 rounded-2xl flex flex-col space-y-3 border border-[#00d6a4]/25 font-mono">
        <h3 className="text-[13px] font-bold text-[#edf5f2]">
          TELEMETRY & CREDENTIAL SETTINGS
        </h3>

        {/* Switch Account / Login view button */}
        <button
          onClick={() => handleNav('login')}
          className="w-full p-3 bg-[#0e1614] hover:bg-[#16221f] rounded-xl flex items-center justify-between transition-all border border-[#00d6a4]/20 hover:border-[#00d6a4]/50"
        >
          <div className="flex items-center gap-2.5 text-left">
            <span className="material-symbols-outlined text-[#00d6a4]">switch_account</span>
            <div>
              <span className="text-[12px] font-bold text-[#edf5f2] block">
                {language === 'ta' ? 'கணக்கு மாற்றுக / உள்நுழைவு பக்கம்' : 'SWITCH ACCOUNT // LOGIN TERMINAL'}
              </span>
              <span className="text-[10px] text-[#526b64]">
                {language === 'ta' ? 'OTP அல்லது ABHA மூலம் உள்நுழைக' : 'Sign in via Mobile OTP or ABHA Health ID'}
              </span>
            </div>
          </div>
          <span className="material-symbols-outlined text-[18px] text-[#00d6a4]">chevron_right</span>
        </button>

        {/* Doctor Desk Shortcut */}
        <button
          onClick={() => handleNav('doctor-desk')}
          className="w-full p-3 bg-[#0e1614] hover:bg-[#16221f] rounded-xl flex items-center justify-between transition-all border border-[#00d6a4]/20 hover:border-[#00d6a4]/50"
        >
          <div className="flex items-center gap-2.5 text-left">
            <span className="material-symbols-outlined text-[#00d6a4]">stethoscope</span>
            <div>
              <span className="text-[12px] font-bold text-[#edf5f2] block">DOCTOR OPD DESK CONSOLE</span>
              <span className="text-[10px] text-[#526b64]">Simulate calling patient tokens & alerts</span>
            </div>
          </div>
          <span className="material-symbols-outlined text-[18px] text-[#00d6a4]">chevron_right</span>
        </button>

        {/* Live Firestore Database Console Explorer Shortcut */}
        <button
          onClick={() => { playCyberClickSound(); setShowDatabaseConsole(true); }}
          className="w-full p-3 bg-[#111a18] hover:bg-[#173832] rounded-xl flex items-center justify-between transition-all border border-[#00d6a4]/40 hover:border-[#00d6a4]"
        >
          <div className="flex items-center gap-2.5 text-left">
            <span className="material-symbols-outlined text-[#00d6a4]">database</span>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] font-bold text-[#00d6a4] block">LIVE FIRESTORE DATABASE</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#00d6a4] animate-ping" />
              </div>
              <span className="text-[10px] text-[#85edd9]">Inspect collections, run tests & view raw cloud documents</span>
            </div>
          </div>
          <span className="material-symbols-outlined text-[18px] text-[#00d6a4]">chevron_right</span>
        </button>

        {/* Language switcher */}
        <div className="flex items-center justify-between p-3 bg-[#0e1614] rounded-xl border border-[#00d6a4]/20">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[#00d6a4]">translate</span>
            <div>
              <span className="text-[12px] font-bold text-[#edf5f2] block">APP LANGUAGE / மொழி</span>
              <span className="text-[10px] text-[#526b64]">Persisted across all interfaces</span>
            </div>
          </div>
          <LanguageSwitcher variant="segmented" />
        </div>

        {/* Viewport Frame Toggle */}
        <div className="flex items-center justify-between p-3 bg-[#0e1614] rounded-xl border border-[#00d6a4]/20">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[#00d6a4]">smartphone</span>
            <div>
              <span className="text-[12px] font-bold text-[#edf5f2] block">HUD FRAME MODE</span>
              <span className="text-[10px] text-[#526b64]">Toggle 390px shell or wide viewport</span>
            </div>
          </div>
          <button
            onClick={() => { playCyberClickSound(); setIsMobileFrame(!isMobileFrame); }}
            className="px-3 py-1 bg-[#173832] text-[#00d6a4] border border-[#00d6a4]/40 hover:bg-[#00d6a4] hover:text-[#00201b] rounded-lg text-[11px] font-bold font-mono transition-all"
          >
            {isMobileFrame ? '390PX SHELL' : 'WIDE HUD'}
          </button>
        </div>
      </div>

      {/* Logout button */}
      {isAuthenticated && (
        <button
          onClick={handleLogout}
          className="w-full h-[48px] bg-[#3d0d0d] text-[#ff4d4d] border border-[#ff4d4d]/40 rounded-xl font-mono font-bold text-[13px] hover:bg-[#5c1313] transition-all flex items-center justify-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
          <span>TERMINATE SESSION ({t.logout})</span>
        </button>
      )}
    </div>
  );
};
