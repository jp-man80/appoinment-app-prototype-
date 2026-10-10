import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { announceToken, playCyberClickSound, playBioScanSound } from '../utils/audio';

export const VisitsView: React.FC = () => {
  const { 
    activeToken, 
    cancelActiveToken, 
    gmcServingToken, 
    setCurrentTab, 
    language, 
    t 
  } = useApp();

  const [showQR, setShowQR] = useState(false);

  const handleListenAnnouncement = () => {
    if (activeToken) {
      announceToken(gmcServingToken, activeToken.roomNumber, language);
    }
  };

  const handleToggleQR = () => {
    playBioScanSound();
    setShowQR(!showQR);
  };

  return (
    <div className="flex flex-col space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[20px] font-extrabold text-[#edf5f2] tracking-tight">
            {language === 'ta' ? 'எனது டோக்கன்கள்' : 'My Visits & Live Tokens'}
          </h1>
          <span className="text-[11px] font-mono text-[#00d6a4]">
            HOLOGRAPHIC QUEUE TELEMETRY
          </span>
        </div>
        
        <span className="text-[11px] font-mono font-bold bg-[#173832] text-[#85edd9] px-2.5 py-1 rounded-lg border border-[#00d6a4]/30">
          {activeToken ? (language === 'ta' ? '1 செயலில் உள்ள டோக்கன்' : '1 ACTIVE STREAM') : (language === 'ta' ? 'டோக்கன் இல்லை' : 'OFFLINE')}
        </span>
      </div>

      {activeToken ? (
        <div className="flex flex-col space-y-4">
          {/* Almost your turn banner - Glowing Cyber Pill Card */}
          <div className="bg-gradient-to-r from-[#00685b] via-[#008373] to-[#005046] text-white p-4 rounded-2xl flex items-center justify-between border border-[#00d6a4]/40 shadow-[0_0_20px_rgba(0,214,164,0.25)] relative overflow-hidden">
            <div className="absolute inset-0 bg-cyber-grid opacity-30 pointer-events-none" />

            <div className="flex items-center gap-3 min-w-0 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-[#00201b] border border-[#00d6a4] flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(0,214,164,0.5)]">
                <span className="material-symbols-outlined text-[24px] animate-spin text-[#00d6a4]">
                  hourglass_top
                </span>
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-mono uppercase font-extrabold tracking-widest text-[#85edd9] block">
                  {t.almostTurn}
                </span>
                <p className="text-[13px] font-bold truncate text-white">
                  Token #{activeToken.tokenNumber} • {activeToken.hospitalName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 relative z-10">
              <span className="text-[15px] font-mono font-extrabold bg-[#00201b]/80 border border-[#00d6a4]/50 px-2.5 py-1 rounded-lg text-[#00d6a4]">
                ~{activeToken.estimatedWaitMinutes}m
              </span>
              <button
                onClick={handleListenAnnouncement}
                className="w-9 h-9 rounded-xl bg-[#00d6a4] text-[#00201b] flex items-center justify-center shadow-[0_0_12px_rgba(0,214,164,0.5)] hover:scale-105 active:scale-95 transition-transform"
                title="Hear Audio Announcement in Tamil / English"
              >
                <span className="material-symbols-outlined text-[18px]">volume_up</span>
              </button>
            </div>
          </div>

          {/* Holographic Live Queue Card */}
          <div className="glass-cyber p-4.5 rounded-2xl flex flex-col space-y-4 relative overflow-hidden">
            {/* Animated Laser Scanline across card */}
            <div className="cyber-scanline" />

            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-mono font-bold tracking-widest text-[#00d6a4] uppercase block">
                  {language === 'ta' ? 'செயலில் உள்ள ஆலோசனை' : 'LIVE CONSULTATION TELEMETRY'}
                </span>
                <h3 className="text-[17px] font-extrabold text-[#edf5f2] mt-0.5">
                  {activeToken.doctorName}
                </h3>
                <p className="text-[12px] text-[#a0b5ae] font-mono">
                  {activeToken.hospitalName} · {activeToken.roomNumber}
                </p>
              </div>

              <div className="flex flex-col items-end">
                <span className="bg-[#00d6a4] text-[#00201b] text-[13px] font-mono font-black px-3 py-1 rounded-lg shadow-[0_0_15px_rgba(0,214,164,0.4)]">
                  TOKEN #{activeToken.tokenNumber}
                </span>
                <span className="text-[9px] font-mono text-[#526b64] mt-1">SECURE HASH</span>
              </div>
            </div>

            {/* Circular HUD Radar / Queue Status */}
            <div className="bg-[#0e1614] p-4 rounded-xl border border-[#00d6a4]/25 flex flex-col space-y-3 font-mono">
              <div className="flex justify-between items-center text-[12px]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#00d6a4] animate-ping" />
                  <span className="text-[#a0b5ae] font-semibold">{t.currentlyServing}:</span>
                  <strong className="text-[18px] font-extrabold text-[#00d6a4] ml-1">#{gmcServingToken}</strong>
                </div>

                <div className="text-right">
                  <span className="text-[11px] text-[#85edd9] bg-[#173832] px-2 py-0.5 rounded border border-[#00d6a4]/30">
                    {activeToken.aheadInQueue === 0 ? 'TURN NOW' : `${activeToken.aheadInQueue} AHEAD`}
                  </span>
                </div>
              </div>

              {/* Progress track */}
              <div className="w-full bg-[#1a2925] h-3 rounded-full overflow-hidden p-0.5 border border-[#00d6a4]/20">
                <div 
                  className="bg-gradient-to-r from-[#00685b] to-[#00d6a4] h-full rounded-full transition-all duration-700 ease-out shadow-[0_0_10px_rgba(0,214,164,0.5)]"
                  style={{
                    width: activeToken.aheadInQueue === 0 
                      ? '100%' 
                      : `${Math.min(95, Math.max(20, (1 - (activeToken.aheadInQueue / 5)) * 100))}%`
                  }}
                />
              </div>

              <div className="flex justify-between text-[10px] text-[#526b64]">
                <span>OPD BASE (#40)</span>
                <span className="text-[#00d6a4]">OPD ROOM 3 PIPELINE</span>
                <span>YOU (#{activeToken.tokenNumber})</span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                onClick={handleToggleQR}
                className="h-[46px] bg-[#111a18] text-[#edf5f2] border border-[#00d6a4]/30 hover:border-[#00d6a4] rounded-xl font-mono font-bold text-[12px] transition-all flex items-center justify-center gap-1.5 shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px] text-[#00d6a4]">qr_code_2</span>
                <span>{showQR ? (language === 'ta' ? 'QR மூடு' : 'HIDE HUD PASS') : (language === 'ta' ? 'டிஜிட்டல் QR' : 'HOLOGRAPHIC PASS')}</span>
              </button>

              <button
                onClick={() => { playCyberClickSound(); handleListenAnnouncement(); }}
                className="h-[46px] bg-[#173832] text-[#85edd9] border border-[#00d6a4]/40 hover:bg-[#00d6a4] hover:text-[#00201b] rounded-xl font-mono font-bold text-[12px] transition-all flex items-center justify-center gap-1.5 shadow-[0_0_10px_rgba(0,214,164,0.15)]"
              >
                <span className="material-symbols-outlined text-[18px]">volume_up</span>
                <span>{language === 'ta' ? 'அழைப்பு ஒலி' : 'OPD AUDIO CHIME'}</span>
              </button>
            </div>

            {/* Holographic QR Code Pass */}
            {showQR && (
              <div className="bg-[#0e1614] p-4 rounded-xl flex flex-col items-center text-center space-y-3 border border-[#00d6a4]/40 relative overflow-hidden shadow-[0_0_25px_rgba(0,214,164,0.2)]">
                {/* Laser scan line over QR */}
                <div className="cyber-scanline" />

                <div className="w-40 h-40 bg-[#060a09] p-3 rounded-2xl flex items-center justify-center border border-[#00d6a4]/60 shadow-[0_0_20px_rgba(0,214,164,0.25)]">
                  <svg className="w-full h-full text-[#00d6a4]" viewBox="0 0 100 100" fill="currentColor">
                    <rect x="5" y="5" width="25" height="25" fill="#00d6a4" rx="2" />
                    <rect x="10" y="10" width="15" height="15" fill="#060a09" />
                    <rect x="14" y="14" width="7" height="7" fill="#00d6a4" />
                    <rect x="70" y="5" width="25" height="25" fill="#00d6a4" rx="2" />
                    <rect x="75" y="10" width="15" height="15" fill="#060a09" />
                    <rect x="79" y="14" width="7" height="7" fill="#00d6a4" />
                    <rect x="5" y="70" width="25" height="25" fill="#00d6a4" rx="2" />
                    <rect x="10" y="75" width="15" height="15" fill="#060a09" />
                    <rect x="14" y="79" width="7" height="7" fill="#00d6a4" />
                    <rect x="40" y="20" width="8" height="8" fill="#00d6a4" />
                    <rect x="55" y="25" width="8" height="12" fill="#00d6a4" />
                    <rect x="45" y="45" width="14" height="14" fill="#00d6a4" />
                    <rect x="35" y="65" width="12" height="10" fill="#00d6a4" />
                    <rect x="68" y="55" width="15" height="8" fill="#00d6a4" />
                    <rect x="72" y="72" width="18" height="18" fill="#00d6a4" />
                  </svg>
                </div>

                <div className="font-mono text-[11px] text-[#85edd9] space-y-0.5">
                  <span className="font-bold block text-white">GOVT. MEDICAL COLLEGE KARUR // OPD 3</span>
                  <span className="text-[#526b64]">CRYPTOGRAPHIC HASH: TXN-KR-88219-OPD3</span>
                </div>
              </div>
            )}

            {/* Cancel & Reschedule */}
            <div className="flex gap-2.5 pt-1 border-t border-[#00d6a4]/20">
              <button
                onClick={() => alert(language === 'ta' ? 'அடுத்த நேர ஒதுக்கீடு கோரப்பட்டுள்ளது.' : 'Reschedule request sent for next slot.')}
                className="flex-1 h-[42px] bg-[#111a18] text-[#a0b5ae] hover:text-[#edf5f2] rounded-xl font-mono text-[12px] border border-[#00d6a4]/20 hover:border-[#00d6a4]/50 transition-all"
              >
                {t.reschedule}
              </button>
              <button
                onClick={cancelActiveToken}
                className="flex-1 h-[42px] bg-[#3d0d0d] text-[#ff4d4d] border border-[#ff4d4d]/40 rounded-xl font-mono text-[12px] hover:bg-[#5c1313] transition-all"
              >
                {t.cancel}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State */
        <div className="glass-cyber p-8 rounded-2xl flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#111a18] border border-[#00d6a4]/30 text-[#00d6a4] flex items-center justify-center shadow-[0_0_15px_rgba(0,214,164,0.2)]">
            <span className="material-symbols-outlined text-[36px]">confirmation_number</span>
          </div>
          <div className="space-y-1">
            <h3 className="text-[18px] font-bold text-[#edf5f2]">
              {language === 'ta' ? 'செயலில் டோக்கன் ஏதுமில்லை' : 'No Active OPD Streams'}
            </h3>
            <p className="text-[13px] text-[#a0b5ae]">
              {language === 'ta' ? 'வரிசையில் நிற்காமல் டோக்கன் பெற ஒரு மருத்துவமனையை தேர்வு செய்யவும்.' : 'Book a token at nearby Karur hospitals to track your live queue position.'}
            </p>
          </div>
          <button
            onClick={() => setCurrentTab('home')}
            className="h-[46px] px-6 bg-gradient-to-r from-[#00d6a4] to-[#008373] text-[#00201b] rounded-xl font-mono font-bold text-[13px] shadow-[0_0_15px_rgba(0,214,164,0.3)] hover:scale-105 transition-all"
          >
            {language === 'ta' ? 'மருத்துவமனைகளை காண்க' : 'INITIALIZE BOOKING'}
          </button>
        </div>
      )}
    </div>
  );
};
