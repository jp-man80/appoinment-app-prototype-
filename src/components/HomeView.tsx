import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Hospital } from '../types';
import { FuturisticHudBar } from './FuturisticHudBar';
import { KarurRadarMap } from './KarurRadarMap';
import { playCyberClickSound, playBioScanSound } from '../utils/audio';

export const HomeView: React.FC = () => {
  const { 
    hospitals, 
    setSelectedHospital, 
    setCurrentTab, 
    language, 
    t, 
    currentUser, 
    isAuthenticated,
    showRadarMap,
    setShowRadarMap,
    autoQueueSimulation,
    toggleAutoQueueSimulation
  } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [isListening, setIsListening] = useState(false);

  const firstName = isAuthenticated && currentUser
    ? (language === 'ta' ? currentUser.nameTa.split(' ')[0] : currentUser.name.split(' ')[0])
    : (language === 'ta' ? 'அன்பரே' : 'Guest');

  const departments = [
    { id: 'All', labelEn: 'All Depts', labelTa: 'அனைத்து பிரிவுகள்', icon: '' },
    { id: 'Cardiology', labelEn: 'Cardiology', labelTa: 'இதயவியல்', icon: '❤️' },
    { id: 'Pediatrics', labelEn: 'Pediatrics', labelTa: 'குழந்தைகள் நலம்', icon: '👶' },
    { id: 'Orthopedics', labelEn: 'Orthopedics', labelTa: 'எலும்பியல்', icon: '🦴' },
    { id: 'Dermatology', labelEn: 'Dermatology', labelTa: 'தோல் நலம்', icon: '🌿' },
    { id: 'General Medicine', labelEn: 'General Medicine', labelTa: 'பொது மருத்துவம்', icon: '🩺' },
  ];

  const handleVoiceSearch = () => {
    playBioScanSound();
    const SpeechRecognition = (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).SpeechRecognition || 
                             (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = language === 'ta' ? 'ta-IN' : 'en-IN';
        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (e: any) => {
          const transcript = e.results[0][0].transcript;
          setSearchQuery(transcript);
          setIsListening(false);
        };
        recognition.onerror = () => setIsListening(false);
        recognition.onend = () => setIsListening(false);
        recognition.start();
        return;
      } catch (err) {
        console.warn('Speech recognition fallback', err);
      }
    }

    setIsListening(true);
    setTimeout(() => {
      setIsListening(false);
      setSearchQuery('Cardiology');
      setSelectedDept('Cardiology');
    }, 1200);
  };

  const filteredHospitals = hospitals.filter(h => {
    const nameMatch = language === 'ta' ? h.nameTa.toLowerCase() : h.name.toLowerCase();
    const addressMatch = language === 'ta' ? h.addressTa.toLowerCase() : h.address.toLowerCase();
    const query = searchQuery.toLowerCase().trim();

    const matchesSearch = query === '' || 
      nameMatch.includes(query) || 
      addressMatch.includes(query) ||
      h.departments.some(d => d.toLowerCase().includes(query)) ||
      h.doctors.some(doc => doc.name.toLowerCase().includes(query) || doc.department.toLowerCase().includes(query));

    const matchesDept = selectedDept === 'All' || h.departments.includes(selectedDept);

    return matchesSearch && matchesDept;
  });

  const handleViewQueue = (hospital: Hospital) => {
    playCyberClickSound();
    setSelectedHospital(hospital);
    setCurrentTab('hospital-detail');
  };

  const handleDeptSelect = (deptId: string) => {
    playCyberClickSound();
    setSelectedDept(deptId);
  };

  return (
    <div className="flex flex-col space-y-4 pb-6">
      {/* Real-time Telemetry HUD Bar */}
      <FuturisticHudBar />

      {/* Greeting & Voice Search Header */}
      <div className="flex flex-col space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#00d6a4]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00d6a4] animate-pulse" />
              <span>{language === 'ta' ? 'கரூர் அரசு மருத்துவமனை நெட்வொர்க்' : 'KARUR BIO-HEALTH NETWORK'}</span>
            </div>
            <h1 className="text-[22px] font-black text-[#edf5f2] leading-tight tracking-tight mt-0.5">
              {language === 'ta' ? `வணக்கம், ${firstName} 👋` : `Hi, ${firstName} 👋`} <span className="text-[13px] font-normal text-[#a0b5ae]">{t.greetingSub}</span>
            </h1>
          </div>
          
          <button
            onClick={handleVoiceSearch}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all border ${
              isListening
                ? 'bg-[#ff4d4d] text-white border-[#ff4d4d] shadow-[0_0_20px_rgba(255,77,77,0.7)] animate-bounce'
                : 'bg-[#111a18] text-[#00d6a4] border-[#00d6a4]/30 hover:border-[#00d6a4] shadow-[0_0_12px_rgba(0,214,164,0.2)]'
            }`}
            title="Futuristic Voice AI Search (Tamil / English)"
          >
            <span className="material-symbols-outlined text-[22px]">
              {isListening ? 'graphic_eq' : 'mic'}
            </span>
          </button>
        </div>

        {/* Holographic Search Bar */}
        <div className="relative w-full">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#00d6a4]/70">
            <span className="material-symbols-outlined text-[20px]">search</span>
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isListening ? (language === 'ta' ? 'பேசுங்கள்...' : 'Listening to voice...') : t.searchPlaceholder}
            className="w-full h-[50px] pl-11 pr-10 bg-[#111a18]/90 rounded-xl text-[14px] text-[#edf5f2] placeholder:text-[#526b64] border border-[#00d6a4]/25 focus:outline-none focus:border-[#00d6a4] focus:shadow-[0_0_15px_rgba(0,214,164,0.3)] transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#a0b5ae] hover:text-[#edf5f2]"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          )}
        </div>
      </div>

      {/* Department Filter Chips */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar -mx-4 px-4">
        {departments.map((dept) => {
          const isSelected = selectedDept === dept.id;
          const label = language === 'ta' ? dept.labelTa : dept.labelEn;
          return (
            <button
              key={dept.id}
              onClick={() => handleDeptSelect(dept.id)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-mono font-bold whitespace-nowrap transition-all flex items-center gap-1.5 border ${
                isSelected
                  ? 'bg-[#00d6a4] text-[#00201b] border-[#00d6a4] shadow-[0_0_12px_rgba(0,214,164,0.4)]'
                  : 'bg-[#111a18] text-[#a0b5ae] border-[#00d6a4]/20 hover:border-[#00d6a4]/50'
              }`}
            >
              {dept.icon && <span className="text-[13px]">{dept.icon}</span>}
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Nearby Hospitals Section */}
      <div className="flex flex-col space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-[17px] font-extrabold text-[#edf5f2] tracking-tight">
              {t.hospitalsNear}
            </h2>
            <span className="text-[10px] font-mono text-[#00d6a4] bg-[#00d6a4]/10 px-1.5 py-0.5 rounded border border-[#00d6a4]/30">
              KARUR GEO
            </span>
          </div>

          {/* Auto Simulation Pill Switch */}
          <button
            onClick={() => { playCyberClickSound(); toggleAutoQueueSimulation(); }}
            className={`text-[10px] font-mono font-bold px-2 py-1 rounded-lg border transition-all flex items-center gap-1 ${
              autoQueueSimulation
                ? 'bg-[#173832] text-[#00d6a4] border-[#00d6a4]/50 shadow-xs'
                : 'bg-[#111a18] text-[#526b64] border-transparent'
            }`}
            title="Toggle simulated live patient rush"
          >
            <span className={`w-1.5 h-1.5 rounded-full ${autoQueueSimulation ? 'bg-[#00d6a4] animate-ping' : 'bg-[#526b64]'}`} />
            <span>{autoQueueSimulation ? 'AUTO-RUSH: ON' : 'AUTO-RUSH: OFF'}</span>
          </button>
        </div>

        {/* View Mode Toggle: [LIST VIEW | 📡 RADAR MAP] */}
        <div className="flex rounded-xl bg-[#0e1614] p-1 border border-[#00d6a4]/30 font-mono text-[11px]">
          <button
            onClick={() => { playCyberClickSound(); setShowRadarMap(false); }}
            className={`flex-1 py-1.5 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 ${
              !showRadarMap
                ? 'bg-[#00d6a4] text-[#00201b] shadow-[0_0_10px_rgba(0,214,164,0.4)]'
                : 'text-[#a0b5ae] hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]">view_list</span>
            <span>{language === 'ta' ? 'பட்டியல் பார்வை' : 'TELEMETRY CARDS'}</span>
          </button>

          <button
            onClick={() => { playCyberClickSound(); setShowRadarMap(true); }}
            className={`flex-1 py-1.5 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 ${
              showRadarMap
                ? 'bg-[#00d6a4] text-[#00201b] shadow-[0_0_10px_rgba(0,214,164,0.4)]'
                : 'text-[#a0b5ae] hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]">radar</span>
            <span>{language === 'ta' ? 'ரேடார் வரைபடம்' : 'TACTICAL RADAR'}</span>
          </button>
        </div>

        {/* Conditional Radar Map or Hospital List */}
        {showRadarMap ? (
          <KarurRadarMap />
        ) : (
          /* Hospital List */
          <div className="flex flex-col space-y-3.5">
            {filteredHospitals.length === 0 ? (
              <div className="glass-cyber p-6 rounded-xl text-center space-y-2">
                <span className="material-symbols-outlined text-[32px] text-[#526b64]">search_off</span>
                <p className="text-[13px] text-[#a0b5ae]">
                  {language === 'ta' ? 'மருத்துவமனை ஏதும் கிடைக்கவில்லை' : 'No hospitals found for this filter'}
                </p>
                <button
                  onClick={() => { setSearchQuery(''); setSelectedDept('All'); }}
                  className="text-[12px] text-[#00d6a4] font-bold underline"
                >
                  {language === 'ta' ? 'அனைத்தையும் காட்டு' : 'Clear filters'}
                </button>
              </div>
            ) : (
              filteredHospitals.map((hospital) => {
                const name = language === 'ta' ? hospital.nameTa : hospital.name;
                const address = language === 'ta' ? hospital.addressTa : hospital.address;
                const statusText = language === 'ta' ? hospital.statusTextTa : hospital.statusText;

                return (
                  <div
                    key={hospital.id}
                    className="glass-cyber-interactive p-4 rounded-2xl flex flex-col space-y-3 relative overflow-hidden"
                  >
                    <div className="flex gap-3.5 items-start">
                      {/* Hospital Building Image with neon overlay */}
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-[#00d6a4]/30 shadow-md">
                        <div
                          className="w-full h-full bg-cover bg-center transition-transform hover:scale-110"
                          style={{ backgroundImage: `url('${hospital.imageUrl}')` }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-mono font-bold bg-[#173832] text-[#85edd9] px-2 py-0.5 rounded border border-[#00d6a4]/30">
                            {hospital.distanceKm} km · RADAR
                          </span>
                          
                          {hospital.isLive && (
                            <span className="text-[11px] font-mono font-bold text-[#00d6a4] flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#00d6a4] animate-ping" />
                              <span>{statusText}</span>
                            </span>
                          )}
                        </div>

                        <h3 className="text-[15px] font-bold text-[#edf5f2] truncate leading-snug">
                          {name}
                        </h3>
                        <p className="text-[12px] text-[#a0b5ae] truncate">
                          {address}
                        </p>
                      </div>
                    </div>

                    {/* Wait Time & Live Doctor count telemetry bar */}
                    <div className="bg-[#0e1614] p-2.5 rounded-xl flex items-center justify-between text-[12px] border border-[#00d6a4]/20 font-mono">
                      <div className="flex items-center gap-1.5 text-[#edf5f2]">
                        <span className="material-symbols-outlined text-[#00d6a4] text-[18px]">groups</span>
                        <span>
                          {t.waitLabel}: <strong className="text-[#00d6a4]">~{hospital.estimatedWaitMins} {t.mins}</strong> (Token #{hospital.currentToken})
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-[#85edd9] whitespace-nowrap bg-[#173832]/60 px-2 py-0.5 rounded">
                        {hospital.activeDoctorsCount} {t.doctorsActive}
                      </span>
                    </div>

                    {/* Action Button */}
                    <button
                      onClick={() => handleViewQueue(hospital)}
                      className="w-full h-[46px] bg-gradient-to-r from-[#00d6a4] to-[#008373] text-[#00201b] rounded-xl font-bold font-mono text-[13px] tracking-wide flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,214,164,0.35)] hover:shadow-[0_0_22px_rgba(0,214,164,0.5)] active:scale-[0.99] transition-all"
                    >
                      <span>{t.viewQueue}</span>
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};
