import React, { useState, useEffect } from 'react';
import { playRadarPingSound } from '../utils/audio';

export const FuturisticHudBar: React.FC = () => {
  const [currentTime, setCurrentTime] = useState('');
  const [pulseActive, setPulseActive] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handlePing = () => {
    setPulseActive(true);
    playRadarPingSound();
    setTimeout(() => setPulseActive(false), 800);
  };

  return (
    <div 
      onClick={handlePing}
      className="w-full mb-3 px-3 py-1.5 rounded-lg bg-[#0e1614]/80 border border-[#00d6a4]/20 backdrop-blur-md flex items-center justify-between text-[10px] font-mono text-[#a0b5ae] cursor-pointer select-none transition-all hover:border-[#00d6a4]/50 hover:bg-[#111a18]"
      title="Click to ping Karur Telemetry Radar"
    >
      {/* Network & Live ECG wave */}
      <div className="flex items-center gap-2">
        <span className="flex h-2 w-2 relative">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00d6a4] opacity-75 ${pulseActive ? 'scale-150' : ''}`}></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00d6a4]"></span>
        </span>
        <span className="font-semibold text-[#00d6a4] tracking-wider uppercase">
          KARUR-HEALTH-NET // LIVE
        </span>

        {/* Mini ECG waveform bars */}
        <div className="flex items-center gap-0.5 h-3 px-1 border-l border-[#00d6a4]/20">
          <span className="w-0.5 h-1.5 bg-[#00d6a4] rounded-full animate-ecg" style={{ animationDelay: '0s' }}></span>
          <span className="w-0.5 h-3 bg-[#00d6a4] rounded-full animate-ecg" style={{ animationDelay: '0.2s' }}></span>
          <span className="w-0.5 h-2 bg-[#00d6a4] rounded-full animate-ecg" style={{ animationDelay: '0.4s' }}></span>
          <span className="w-0.5 h-2.5 bg-[#00d6a4] rounded-full animate-ecg" style={{ animationDelay: '0.1s' }}></span>
        </div>
      </div>

      {/* Latency and Clock */}
      <div className="flex items-center gap-2 text-[10px]">
        <span className="text-[#85edd9] hidden sm:inline">12ms · 18 NODES</span>
        <span className="text-[#00d6a4] font-bold bg-[#00d6a4]/10 px-1.5 py-0.5 rounded border border-[#00d6a4]/30">
          {currentTime || '11:42:09'}
        </span>
      </div>
    </div>
  );
};
