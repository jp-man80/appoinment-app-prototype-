import React from 'react';
import { useApp } from '../context/AppContext';
import { playEmergencyAlertSound, playCyberClickSound } from '../utils/audio';

export const EmergencyBanner: React.FC = () => {
  const { setCurrentTab, t } = useApp();

  const handleSos = () => {
    playCyberClickSound();
    playEmergencyAlertSound();
    setCurrentTab('emergency');
  };

  return (
    <div className="w-full bg-gradient-to-r from-[#3d0d0d] via-[#5c1313] to-[#3d0d0d] text-white px-3.5 py-2.5 rounded-xl flex items-center justify-between border border-[#ff4d4d]/60 shadow-[0_0_20px_rgba(255,77,77,0.3)] mb-4 relative overflow-hidden">
      {/* Warning beacon scanline */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#ff4d4d]/10 to-transparent animate-pulse pointer-events-none" />

      <div className="flex items-center gap-2.5 min-w-0 relative z-10">
        <div className="w-8 h-8 rounded-lg bg-[#ff4d4d]/20 border border-[#ff4d4d] flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(255,77,77,0.5)]">
          <span 
            className="material-symbols-outlined text-[20px] text-[#ff4d4d] animate-pulse"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            emergency
          </span>
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest text-[#ffb4ab] truncate flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#ff4d4d] animate-ping" />
            <span>{t.emergencyTitle}</span>
          </span>
          <span className="text-[13px] font-bold leading-tight text-white truncate">
            {t.emergencySub}
          </span>
        </div>
      </div>

      <button
        onClick={handleSos}
        className="shrink-0 bg-[#ff4d4d] text-white px-3.5 py-1.5 rounded-lg text-[12px] font-mono font-extrabold shadow-[0_0_15px_rgba(255,77,77,0.6)] hover:bg-[#ff6666] active:scale-95 transition-all flex items-center gap-1 ml-2 z-10"
      >
        <span>{t.sos}</span>
        <span className="material-symbols-outlined text-[16px]">chevron_right</span>
      </button>
    </div>
  );
};
