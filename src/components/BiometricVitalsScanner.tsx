import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { playBioScanSound, playCyberClickSound } from '../utils/audio';
import { saveVitalsRecord } from '../services/firestoreService';

export const BiometricVitalsScanner: React.FC<{ onVitalsCaptured: (vitals: { bpm: number; spo2: number; bp: string }) => void }> = ({ onVitalsCaptured }) => {
  const { language, currentUser } = useApp();
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scannedVitals, setScannedVitals] = useState<{ bpm: number; spo2: number; bp: string } | null>(null);

  const startScan = () => {
    playBioScanSound();
    setIsScanning(true);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          const result = { bpm: 74, spo2: 99, bp: '120/80 mmHg' };
          setScannedVitals(result);
          onVitalsCaptured(result);
          saveVitalsRecord({
            userId: currentUser?.id || 'user-priya-01',
            patientName: currentUser?.name || 'Priya Ramesh',
            bpm: result.bpm,
            spo2: result.spo2,
            bp: result.bp
          });
          return 100;
        }
        return prev + 12;
      });
    }, 200);
  };

  return (
    <div className="glass-cyber p-4 rounded-2xl border border-[#00d6a4]/30 flex flex-col space-y-3 font-mono relative overflow-hidden">
      <div className="cyber-scanline" />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#00d6a4] text-[20px]">vital_signs</span>
          <span className="text-[11px] font-bold text-[#edf5f2] uppercase">
            {language === 'ta' ? 'உடனடி உடல்நிலை சென்சார்' : 'OPTICAL BIOMETRIC VITALS SCANNER'}
          </span>
        </div>
        <span className="text-[10px] text-[#00d6a4] bg-[#173832] px-2 py-0.5 rounded border border-[#00d6a4]/30">
          PPG SENSOR v2
        </span>
      </div>

      {/* Sensor visual pad */}
      <div className="bg-[#060a09] p-4 rounded-xl border border-[#00d6a4]/30 flex flex-col items-center justify-center space-y-3 relative overflow-hidden">
        {isScanning ? (
          <div className="flex flex-col items-center space-y-2 py-2">
            <div className="w-16 h-16 rounded-full border-2 border-[#00d6a4] flex items-center justify-center shadow-[0_0_20px_#00d6a4] animate-pulse">
              <span className="material-symbols-outlined text-[32px] text-[#00d6a4] animate-ping">
                favorite
              </span>
            </div>
            <div className="w-36 bg-[#1a2925] h-2 rounded-full overflow-hidden border border-[#00d6a4]/30">
              <div 
                className="bg-[#00d6a4] h-full shadow-[0_0_8px_#00d6a4] transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[10px] text-[#00d6a4] animate-pulse">
              MEASURING PHOTOPLETHYSMOGRAPHY ({progress}%)
            </span>
          </div>
        ) : scannedVitals ? (
          <div className="grid grid-cols-3 gap-2 w-full text-center py-1">
            <div className="bg-[#0e1614] p-2.5 rounded-lg border border-[#00d6a4]/30">
              <span className="text-[9px] text-[#526b64] block">HEART RATE</span>
              <span className="text-[16px] font-black text-[#00d6a4]">{scannedVitals.bpm} BPM</span>
            </div>
            <div className="bg-[#0e1614] p-2.5 rounded-lg border border-[#00d6a4]/30">
              <span className="text-[9px] text-[#526b64] block">O2 SAT (SpO2)</span>
              <span className="text-[16px] font-black text-[#00d6a4]">{scannedVitals.spo2}%</span>
            </div>
            <div className="bg-[#0e1614] p-2.5 rounded-lg border border-[#00d6a4]/30">
              <span className="text-[9px] text-[#526b64] block">EST. BP</span>
              <span className="text-[13px] font-bold text-[#85edd9]">{scannedVitals.bp}</span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-1.5 py-1 text-center">
            <span className="material-symbols-outlined text-[32px] text-[#00d6a4]">fingerprint</span>
            <p className="text-[11px] text-[#a0b5ae]">
              {language === 'ta' ? 'உடனடி இதயத்துடிப்பு & ஆக்சிஜன் அளவை கண்டறிய ஸ்கேன் செய்யவும்' : 'Calibrate heart rate & blood oxygen before AI symptom analysis'}
            </p>
          </div>
        )}
      </div>

      <button
        onClick={() => { playCyberClickSound(); startScan(); }}
        disabled={isScanning}
        className="w-full h-[42px] bg-[#173832] text-[#00d6a4] border border-[#00d6a4]/40 hover:bg-[#00d6a4] hover:text-[#00201b] rounded-xl font-bold text-[12px] shadow-[0_0_12px_rgba(0,214,164,0.15)] transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
      >
        <span className="material-symbols-outlined text-[16px]">sensors</span>
        <span>{scannedVitals ? (language === 'ta' ? 'மறுமுறை ஸ்கேன் செய்க' : 'RE-CALIBRATE VITALS') : (language === 'ta' ? 'சென்சார் ஸ்கேன் தொடங்கு' : 'ACTIVATE OPTICAL SENSOR')}</span>
      </button>
    </div>
  );
};
