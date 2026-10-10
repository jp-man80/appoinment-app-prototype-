import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { playCyberClickSound } from '../utils/audio';
import { subscribeToHospitalQueue } from '../services/firestoreService';
import { QueueToken } from '../types';

export const DoctorDeskView: React.FC = () => {
  const { 
    gmcServingToken, 
    advanceGmcToken, 
    emergencyBroadcastActive, 
    toggleEmergencyBroadcast,
    setCurrentTab,
    activeToken,
    language
  } = useApp();

  const [firestoreTokens, setFirestoreTokens] = useState<QueueToken[]>([]);

  useEffect(() => {
    const unsub = subscribeToHospitalQueue('gmc-karur', (tokens) => {
      setFirestoreTokens(tokens);
    });
    return () => unsub();
  }, []);

  const baseQueue = [
    { token: 41, name: 'Murugesan V.', age: 62, symptom: 'Post-CABG follow-up' },
    { token: 42, name: 'Senthil Nathan', age: 45, symptom: 'Hypertension review' },
    { token: 43, name: activeToken ? activeToken.patientName : 'Priya Ramesh', age: 28, symptom: 'Cardiac checkup & palpitations (You)' },
    { token: 44, name: 'Kavitha S.', age: 34, symptom: 'Mild chest tightness' },
    { token: 45, name: 'Annamalai R.', age: 58, symptom: 'Diabetes & ECG review' },
  ];

  // Dynamically include real-time tokens from Firestore
  const additional = firestoreTokens
    .filter(t => ![41, 42, 43, 44, 45].includes(t.tokenNumber))
    .map(t => ({
      token: t.tokenNumber,
      name: t.patientName,
      age: t.patientAge || 30,
      symptom: t.symptoms || 'OPD Consultation'
    }));

  const upcomingQueue = [...baseQueue, ...additional].sort((a, b) => a.token - b.token);

  return (
    <div className="flex flex-col space-y-4 pb-6">
      {/* Back button */}
      <button
        onClick={() => { playCyberClickSound(); setCurrentTab('home'); }}
        className="flex items-center gap-1.5 text-[#00d6a4] font-mono text-[12px] font-bold self-start hover:underline py-1"
      >
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        <span>{language === 'ta' ? 'நோயாளி பயன்பாட்டிற்கு திரும்பு' : 'RETURN TO PATIENT HUD'}</span>
      </button>

      {/* OPD Doctor Desk Banner */}
      <div className="bg-gradient-to-r from-[#00685b] via-[#008373] to-[#005046] text-white p-4.5 rounded-2xl flex flex-col space-y-1.5 border border-[#00d6a4]/40 shadow-[0_0_20px_rgba(0,214,164,0.25)] relative overflow-hidden font-mono">
        <div className="cyber-scanline" />

        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase font-bold tracking-wider bg-[#00201b] text-[#00d6a4] border border-[#00d6a4]/50 px-2.5 py-0.5 rounded-md">
            {language === 'ta' ? 'மருத்துவர் நிர்வாக தளம்' : 'CLINICAL CONSOLE // OPD 3'}
          </span>
          <div className="flex items-center gap-1 text-[10px] text-[#85edd9] font-bold bg-[#00201b]/60 px-2 py-0.5 rounded border border-[#00d6a4]/30">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00d6a4] animate-ping" />
            <span>FIRESTORE LIVE</span>
          </div>
        </div>
        <h2 className="text-[18px] font-black text-[#edf5f2]">
          Govt. Medical College Hospital - Karur
        </h2>
        <p className="text-[12px] text-[#85edd9]">
          Logged in: Dr. K. R. Selvaraj (Chief Cardiologist)
        </p>
      </div>

      {/* Live Serving Console Card */}
      <div className="glass-cyber p-4.5 rounded-2xl border border-[#00d6a4]/30 flex flex-col space-y-4 font-mono shadow-[0_0_25px_rgba(0,214,164,0.15)]">
        <div className="flex justify-between items-center bg-[#0e1614] p-4 rounded-xl border border-[#00d6a4]/30">
          <div>
            <span className="text-[11px] text-[#526b64] font-bold block">
              {language === 'ta' ? 'தற்போது அழைக்கப்பட்ட டோக்கன்' : 'CURRENT DISPATCH TOKEN'}
            </span>
            <h3 className="text-[40px] font-black text-[#00d6a4] tracking-tight leading-none mt-1 text-glow-teal">
              #{gmcServingToken}
            </h3>
          </div>

          <button
            onClick={advanceGmcToken}
            className="h-[52px] px-5 bg-gradient-to-r from-[#00d6a4] to-[#008373] text-[#00201b] rounded-xl font-bold text-[14px] shadow-[0_0_15px_rgba(0,214,164,0.4)] hover:shadow-[0_0_22px_rgba(0,214,164,0.6)] active:scale-95 transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[22px]">campaign</span>
            <span>{language === 'ta' ? 'அடுத்த டோக்கன்' : 'CALL NEXT TOKEN'}</span>
          </button>
        </div>

        {/* Live Audio & Speech hint */}
        <p className="text-[12px] text-[#85edd9] bg-[#173832] p-3 rounded-xl flex items-center gap-2.5 border border-[#00d6a4]/30">
          <span className="material-symbols-outlined text-[18px] text-[#00d6a4]">volume_up</span>
          <span>
            {language === 'ta' 
              ? '"அடுத்த டோக்கன்" அழுத்தினால் மணி ஒலித்து தமிழ் மற்றும் ஆங்கிலத்தில் அறிவிக்கப்பட்டு நோயாளி போனில் நேரலை மாறும்!' 
              : 'Rings two-tone hospital chime, broadcasts bilingual voice announcement, and immediately updates live patient telemetry in Firestore!'}
          </span>
        </p>

        {/* Emergency Broadcast Toggle */}
        <div className="border-t border-[#00d6a4]/20 pt-3 flex items-center justify-between">
          <div>
            <h4 className="text-[13px] font-bold text-[#edf5f2]">
              {language === 'ta' ? 'அவசர ஆம்புலன்ஸ் எச்சரிக்கை ஒளிபரப்பு' : 'NETWORK-WIDE EMERGENCY STROBE'}
            </h4>
            <p className="text-[11px] text-[#526b64]">
              {language === 'ta' ? 'கரூர் மருத்துவமனை நெட்வொர்க் முழுவதும் எச்சரிக்கை விடுக்க' : 'Broadcast high-alert siren across all Karur nodes'}
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={emergencyBroadcastActive}
              onChange={toggleEmergencyBroadcast}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-[#1a2925] border border-[#00d6a4]/40 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-[#00d6a4] after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#ff4d4d] peer-checked:border-[#ff4d4d]"></div>
          </label>
        </div>

        {/* Upcoming Patient Queue Table */}
        <div className="border-t border-[#00d6a4]/20 pt-3">
          <h4 className="text-[13px] font-bold text-[#edf5f2] mb-2.5 flex items-center justify-between">
            <span>{language === 'ta' ? 'இன்றைய புறநோயாளி வரிசை' : "TODAY'S LIVE QUEUE STREAM"}</span>
            <span className="text-[11px] font-normal text-[#526b64]">
              {upcomingQueue.length} {language === 'ta' ? 'நோயாளிகள் காத்திருக்கின்றனர்' : 'TELEMETRY NODES'}
            </span>
          </h4>

          <div className="flex flex-col space-y-2">
            {upcomingQueue.map((item) => {
              const isServing = item.token === gmcServingToken;
              const isPast = item.token < gmcServingToken;
              const isUser = item.token === (activeToken?.tokenNumber || 43);

              return (
                <div
                  key={item.token}
                  className={`p-2.5 rounded-xl flex items-center justify-between text-[12px] border transition-all ${
                    isServing
                      ? 'bg-[#173832] border-[#00d6a4] shadow-[0_0_12px_rgba(0,214,164,0.3)] font-bold'
                      : isUser
                      ? 'bg-[#0e1614] border-[#00d6a4]/60'
                      : isPast
                      ? 'bg-[#0a0f0e]/50 text-[#526b64] border-transparent'
                      : 'bg-[#0e1614] border-[#00d6a4]/20 text-[#edf5f2]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-[12px] border ${
                      isServing ? 'bg-[#00d6a4] text-[#00201b] border-[#00d6a4]' : 'bg-[#111a18] text-[#00d6a4] border-[#00d6a4]/30'
                    }`}>
                      #{item.token}
                    </span>
                    <div>
                      <div className="font-semibold flex items-center gap-1.5 text-[#edf5f2]">
                        <span>{item.name}</span>
                        {isUser && (
                          <span className="text-[9px] bg-[#00d6a4] text-[#00201b] px-1.5 py-0.2 rounded font-bold">
                            YOU
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#526b64]">
                        {item.symptom} · Age {item.age}
                      </span>
                    </div>
                  </div>

                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    isServing
                      ? 'bg-[#00d6a4] text-[#00201b]'
                      : isPast
                      ? 'bg-[#1a2925] text-[#526b64]'
                      : 'bg-[#173832] text-[#85edd9]'
                  }`}>
                    {isServing ? 'SERVING' : isPast ? 'DONE' : 'WAITING'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
