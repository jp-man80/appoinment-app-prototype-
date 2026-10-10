import React from 'react';
import { useApp } from '../context/AppContext';
import { playEmergencyAlertSound, playCyberClickSound } from '../utils/audio';

export const EmergencyView: React.FC = () => {
  const { 
    ambulanceDispatched, 
    ambulanceEtaMins, 
    dispatchAmbulance, 
    setCurrentTab, 
    language,
    hospitals
  } = useApp();

  const handleDispatch = () => {
    dispatchAmbulance();
    playEmergencyAlertSound();
  };

  return (
    <div className="flex flex-col space-y-4 pb-6">
      {/* Emergency Mode Header Card */}
      <div className="bg-gradient-to-br from-[#3d0d0d] via-[#5c1313] to-[#200505] text-white p-4.5 rounded-2xl flex flex-col space-y-3.5 border border-[#ff4d4d]/60 shadow-[0_0_30px_rgba(255,77,77,0.4)] relative overflow-hidden">
        <div className="cyber-scanline" style={{ background: 'linear-gradient(90deg, transparent, #ff4d4d, #ffb4ab, #ff4d4d, transparent)', boxShadow: '0 0 12px #ff4d4d' }} />

        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest bg-[#ff4d4d]/30 text-[#ffb4ab] border border-[#ff4d4d] px-3 py-1 rounded-full flex items-center gap-1.5 shadow-[0_0_12px_rgba(255,77,77,0.5)]">
            <span className="w-2 h-2 rounded-full bg-[#ff4d4d] animate-ping" />
            <span>🚨 {language === 'ta' ? 'அவசர சிகிச்சை முறை செயலில்' : 'CRITICAL EMERGENCY HUD // ACTIVE'}</span>
          </span>
          <button
            onClick={() => { playCyberClickSound(); setCurrentTab('home'); }}
            className="text-white font-mono font-bold text-[11px] underline hover:text-[#ffb4ab]"
          >
            {language === 'ta' ? 'வெளியேறு' : 'ABORT SOS'}
          </button>
        </div>

        <div>
          <h1 className="text-[22px] font-black tracking-tight">
            {language === 'ta' ? 'உடனடி மருத்துவ உதவி' : 'Rapid Trauma & Ambulance Dispatch'}
          </h1>
          <p className="text-[12px] font-mono text-white/80 mt-0.5">
            {language === 'ta' ? 'கரூர் மாவட்ட அவசர கட்டுப்பாட்டு நெட்வொர்க் தயார் நிலையில் உள்ளது.' : 'Karur District 24x7 Trauma Network is calibrated and ready.'}
          </p>
        </div>

        {/* 108 Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <a
            href="tel:108"
            className="h-[52px] bg-[#ff4d4d] text-white rounded-xl font-mono font-black text-[15px] flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,77,77,0.6)] hover:bg-[#ff6666] active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[24px]">call</span>
            <span>{language === 'ta' ? '108 அழைக்க' : 'CALL 108 NOW'}</span>
          </a>

          <button
            onClick={handleDispatch}
            className="h-[52px] bg-[#111a18] hover:bg-[#16221f] text-white border border-[#ff4d4d]/60 rounded-xl font-mono font-bold text-[13px] flex items-center justify-center gap-2 active:scale-95 transition-all shadow-sm"
          >
            <span className="material-symbols-outlined text-[24px] text-[#ff4d4d]">ambulance</span>
            <span>{ambulanceDispatched ? (language === 'ta' ? 'நேரலை GPS' : 'GPS TRACKING') : (language === 'ta' ? 'ஆம்புலன்ஸ் வரவழைக்க' : 'DISPATCH VAN')}</span>
          </button>
        </div>
      </div>

      {/* Live Ambulance ETA & GPS Tracker Simulation */}
      {ambulanceDispatched && (
        <div className="glass-cyber p-4 rounded-2xl border border-[#ff4d4d]/50 flex flex-col space-y-3 relative overflow-hidden shadow-[0_0_25px_rgba(255,77,77,0.2)]">
          <div className="flex justify-between items-center font-mono">
            <div>
              <span className="text-[12px] text-[#ff4d4d] font-bold block flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#ff4d4d] animate-ping" />
                <span>UNIT #TN-47-E-911 DISPATCHED</span>
              </span>
              <span className="text-[10px] text-[#a0b5ae]">
                PILOT: Murugan S. · FREQ: 108.4 MHz · VELOCITY: 54 KM/H
              </span>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-[#526b64] block">ESTIMATED ARRIVAL</span>
              <span className="text-[20px] font-black text-[#ff4d4d] animate-pulse">
                {ambulanceEtaMins} MINS
              </span>
            </div>
          </div>

          {/* Tactical Map Visual */}
          <div
            className="w-full h-44 bg-cover bg-center rounded-xl relative flex items-center justify-center overflow-hidden border border-[#ff4d4d]/40 shadow-inner"
            style={{
              backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCJq-VGRGVzl9hM7_9uaXNpsoTccWuW62SNf1xJjf5EQgG1Vamn7SZbUh-dOY3t-RkR7rXvSqRKBAbQjnlPkDxsUA336ehhoO9yxJub4v4OWcnHAFHqN2S8zuNytUkcxLMDThbtXUEvR_Va1dnxLGl4GjZLTfcmQNxX9cLKkF3nZMQZOieKU0F4In-XvacKK9LUYl0k0QwN2LvQ5Pir24-Y44vqlMQ8hK3SUbvn2ID7xQ1BcmxNqCGFLQ')`
            }}
          >
            {/* Blinking pin overlay */}
            <div className="absolute bg-[#ff4d4d] text-white px-3 py-1.5 rounded-full text-[11px] font-mono font-extrabold shadow-[0_0_20px_rgba(255,77,77,0.8)] animate-bounce flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">ambulance</span>
              <span>{language === 'ta' ? 'ஆம்புலன்ஸ் வருகிறது (1.4 கி.மீ)' : 'VAN EN ROUTE // 1.4 KM'}</span>
            </div>

            <div className="absolute bottom-2 left-2 bg-black/80 backdrop-blur-md text-[#00d6a4] font-mono text-[9px] px-2 py-0.5 rounded border border-[#00d6a4]/30">
              VECTOR: 10.9574° N, 78.0827° E (KARUR BUS STAND)
            </div>
          </div>
        </div>
      )}

      {/* Nearest Hospitals with Live ICU Beds Telemetry */}
      <div className="flex flex-col space-y-2.5">
        <div className="flex items-center justify-between font-mono">
          <h3 className="text-[14px] font-bold text-[#edf5f2]">
            {language === 'ta' ? 'அருகிலுள்ள அவசர & ICU மருத்துவமனைகள்' : 'NEAREST TRAUMA & ICU TELEMETRY'}
          </h3>
          <span className="text-[10px] text-[#00d6a4]">LIVE BED SENSORS</span>
        </div>

        {hospitals.map((hosp) => (
          <div
            key={hosp.id}
            className="glass-cyber p-3.5 rounded-xl border border-[#00d6a4]/25 flex items-center justify-between gap-3 hover:border-[#00d6a4]/60 transition-all"
          >
            <div className="min-w-0 font-mono">
              <h4 className="text-[14px] font-bold text-[#edf5f2] truncate">
                {language === 'ta' ? hosp.nameTa : hosp.name}
              </h4>
              <p className="text-[12px] text-[#00d6a4] font-semibold mt-0.5">
                {hosp.icuBedsAvailable} ICU Beds Ready · {hosp.ventilatorsAvailable} Ventilators
              </p>
              <span className="text-[10px] text-[#526b64]">
                {hosp.distanceKm} km · 24x7 Trauma Protocol
              </span>
            </div>

            <a
              href={`tel:${hosp.phone}`}
              className="w-11 h-11 bg-gradient-to-br from-[#00d6a4] to-[#008373] text-[#00201b] rounded-xl flex items-center justify-center shadow-[0_0_12px_rgba(0,214,164,0.4)] hover:scale-105 active:scale-95 transition-all shrink-0"
              title="Call Hospital Emergency"
            >
              <span className="material-symbols-outlined text-[20px]">call</span>
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};
