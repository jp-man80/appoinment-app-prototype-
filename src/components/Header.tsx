import React from 'react';
import { useApp } from '../context/AppContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { playCyberClickSound } from '../utils/audio';

export const Header: React.FC = () => {
  const { 
    currentTab, 
    setCurrentTab, 
    emergencyBroadcastActive, 
    currentUser, 
    isAuthenticated,
    setShowDatabaseConsole 
  } = useApp();

  const handleNav = (tab: any) => {
    playCyberClickSound();
    setCurrentTab(tab);
  };

  return (
    <header className="sticky top-0 w-full z-40 bg-[#0a0f0e]/85 backdrop-blur-xl border-b border-[#00d6a4]/20 shadow-[0_4px_20px_rgba(0,0,0,0.6)]">
      <div className="h-16 px-4 flex items-center justify-between">
        {/* Logo and Brand */}
        <div className="flex items-center gap-2">
          <div 
            onClick={() => handleNav('home')}
            className="flex items-center gap-2 cursor-pointer select-none group"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#00d6a4] to-[#00685b] flex items-center justify-center text-[#00201b] shadow-[0_0_15px_rgba(0,214,164,0.4)] group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-[19px] font-bold">local_hospital</span>
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-[20px] tracking-tight text-[#00d6a4] text-glow-teal leading-none">
                QueueLess
              </span>
              <span className="text-[9px] font-mono text-[#526b64] tracking-widest uppercase">
                BIO-QUEUE // v3.8
              </span>
            </div>
          </div>

          {/* Bilingual Language Switcher Component */}
          <div className="ml-1">
            <LanguageSwitcher variant="pill" />
          </div>
        </div>

        {/* Right Action Icons: Live DB console, Doctor OPD Simulator & Profile */}
        <div className="flex items-center gap-1.5">
          {/* Live Firestore DB Inspector trigger */}
          <button
            onClick={() => { playCyberClickSound(); setShowDatabaseConsole(true); }}
            className="px-2 py-1.5 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all border bg-[#111a18] text-[#00d6a4] border-[#00d6a4]/40 hover:border-[#00d6a4] hover:bg-[#173832]"
            title="Inspect Live Firestore Database"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#00d6a4] animate-ping" />
            <span className="tracking-tight">LIVE DB</span>
          </button>

          <button
            onClick={() => handleNav('doctor-desk')}
            className={`px-2 py-1.5 rounded-lg text-[11px] font-mono font-semibold flex items-center gap-1 transition-all border ${
              currentTab === 'doctor-desk'
                ? 'bg-[#00d6a4] text-[#00201b] border-[#00d6a4] shadow-[0_0_12px_rgba(0,214,164,0.4)]'
                : 'bg-[#111a18] text-[#00d6a4] border-[#00d6a4]/30 hover:border-[#00d6a4]/70 hover:bg-[#16221f]'
            }`}
            title="Doctor OPD Simulator (Call Tokens)"
          >
            <span className="material-symbols-outlined text-[14px]">stethoscope</span>
            <span className="tracking-tight">OPD DESK</span>
          </button>

          {/* User Profile Avatar or Sign In button */}
          {isAuthenticated && currentUser ? (
            <button
              onClick={() => handleNav('profile')}
              className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-[12px] transition-all border ${
                currentTab === 'profile'
                  ? 'border-[#00d6a4] bg-[#00d6a4] text-[#00201b] shadow-[0_0_15px_rgba(0,214,164,0.5)]'
                  : 'border-[#00d6a4]/40 bg-[#111a18] text-[#00d6a4] hover:border-[#00d6a4]'
              }`}
              title={`${currentUser.name} Profile`}
            >
              {currentUser.avatarText || 'PR'}
            </button>
          ) : (
            <button
              onClick={() => handleNav('login')}
              className="h-8 px-2.5 bg-[#00d6a4] text-[#00201b] rounded-lg text-[12px] font-bold shadow-[0_0_10px_rgba(0,214,164,0.3)] hover:bg-[#83f6e0] transition-all flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[14px]">login</span>
              <span>Login</span>
            </button>
          )}
        </div>
      </div>

      {/* Broadcast alert bar if emergency broadcast active */}
      {emergencyBroadcastActive && (
        <div className="bg-[#ff4d4d] text-white text-[12px] px-4 py-1.5 flex items-center justify-between animate-pulse shadow-[0_0_20px_rgba(255,77,77,0.5)]">
          <span className="flex items-center gap-1.5 font-bold font-mono">
            <span className="material-symbols-outlined text-[16px]">warning</span>
            <span>🚨 HIGH ALERT // ICU BEDS RESERVED NETWORK-WIDE</span>
          </span>
          <button
            onClick={() => handleNav('emergency')}
            className="underline font-bold text-[11px] bg-white/20 px-2 py-0.5 rounded"
          >
            View Vector
          </button>
        </div>
      )}
    </header>
  );
};
