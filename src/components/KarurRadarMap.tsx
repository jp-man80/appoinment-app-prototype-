import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Hospital } from '../types';
import { playCyberClickSound } from '../utils/audio';

export const KarurRadarMap: React.FC = () => {
  const { hospitals, setSelectedHospital, setCurrentTab, ambulanceDispatched, language } = useApp();
  const [selectedMapHosp, setSelectedMapHosp] = useState<Hospital | null>(hospitals[0]);

  // Coordinates on simulated 100x100 Karur tactical radar grid
  const hospitalNodes = [
    { id: 'gmc-karur', x: 38, y: 35, hosp: hospitals[0] },
    { id: 'apollo-karur', x: 68, y: 55, hosp: hospitals[1] },
    { id: 'amaravathi-karur', x: 45, y: 75, hosp: hospitals[2] },
  ];

  const handleSelectHosp = (h: Hospital) => {
    playCyberClickSound();
    setSelectedMapHosp(h);
  };

  const handleOpenDetail = (h: Hospital) => {
    playCyberClickSound();
    setSelectedHospital(h);
    setCurrentTab('hospital-detail');
  };

  return (
    <div className="glass-cyber p-4 rounded-2xl border border-[#00d6a4]/30 flex flex-col space-y-3 relative overflow-hidden font-mono">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#00d6a4] animate-ping" />
          <span className="text-[11px] font-bold text-[#00d6a4] tracking-wider uppercase">
            {language === 'ta' ? 'கரூர் நேரலை ரேடார் வரைபடம்' : 'KARUR VECTOR RADAR // GPS ACTIVE'}
          </span>
        </div>
        <span className="text-[10px] text-[#85edd9] bg-[#173832] px-2 py-0.5 rounded border border-[#00d6a4]/30">
          GRID: 10.96° N · 78.07° E
        </span>
      </div>

      {/* Radar Coordinate Canvas Area */}
      <div className="relative w-full h-56 bg-[#060a09] rounded-xl border border-[#00d6a4]/30 overflow-hidden shadow-inner flex items-center justify-center">
        {/* Concentric radar rings */}
        <div className="absolute w-52 h-52 rounded-full border border-[#00d6a4]/10 pointer-events-none" />
        <div className="absolute w-36 h-36 rounded-full border border-[#00d6a4]/15 pointer-events-none" />
        <div className="absolute w-20 h-20 rounded-full border border-[#00d6a4]/20 pointer-events-none" />

        {/* Crosshair lines */}
        <div className="absolute inset-x-0 top-1/2 h-[1px] bg-[#00d6a4]/15 pointer-events-none" />
        <div className="absolute inset-y-0 left-1/2 w-[1px] bg-[#00d6a4]/15 pointer-events-none" />

        {/* Rotating sweep line */}
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'conic-gradient(from 0deg at 50% 50%, rgba(0, 214, 164, 0.15) 0deg, transparent 60deg, transparent 360deg)',
            animation: 'spin 4s linear infinite'
          }}
        />

        {/* Geographic Landmark Labels */}
        <span className="absolute top-2 left-3 text-[9px] text-[#526b64]">GANDHIGRAM // SECTOR 1</span>
        <span className="absolute bottom-2 right-3 text-[9px] text-[#526b64]">COVAI ROAD // SECTOR 4</span>
        <span className="absolute bottom-2 left-3 text-[9px] text-[#526b64]">AMARAVATHI RIVER BASIN</span>

        {/* User GPS position */}
        <div 
          className="absolute flex flex-col items-center z-20 pointer-events-none"
          style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
        >
          <div className="w-3 h-3 rounded-full bg-[#00d6a4] shadow-[0_0_12px_#00d6a4] border-2 border-white animate-pulse" />
          <span className="text-[8px] font-bold text-white bg-black/80 px-1 rounded mt-0.5 whitespace-nowrap">
            YOU (GPS)
          </span>
        </div>

        {/* Ambulance Vector if dispatched */}
        {ambulanceDispatched && (
          <div 
            className="absolute flex flex-col items-center z-20 transition-all duration-1000"
            style={{ left: '42%', top: '46%', transform: 'translate(-50%, -50%)' }}
          >
            <div className="w-4 h-4 rounded-full bg-[#ff4d4d] border-2 border-white shadow-[0_0_15px_#ff4d4d] animate-bounce flex items-center justify-center">
              <span className="material-symbols-outlined text-[10px] text-white">ambulance</span>
            </div>
            <span className="text-[8px] font-bold text-[#ff4d4d] bg-black/90 px-1 rounded mt-0.5 whitespace-nowrap border border-[#ff4d4d]">
              VAN 108 (54 KM/H)
            </span>
          </div>
        )}

        {/* Hospital Radar Nodes */}
        {hospitalNodes.map((node) => {
          const isSelected = selectedMapHosp?.id === node.id;
          return (
            <button
              key={node.id}
              onClick={() => handleSelectHosp(node.hosp)}
              className="absolute z-20 flex flex-col items-center cursor-pointer group"
              style={{ left: `${node.x}%`, top: `${node.y}%`, transform: 'translate(-50%, -50%)' }}
            >
              {/* Radar pulse beacon */}
              <div className="relative">
                <span className={`w-3 h-3 rounded-full flex items-center justify-center border transition-all ${
                  isSelected 
                    ? 'bg-[#00d6a4] border-white shadow-[0_0_15px_#00d6a4] scale-125' 
                    : 'bg-[#173832] border-[#00d6a4] hover:scale-110'
                }`}>
                  <span className="w-1 h-1 rounded-full bg-white" />
                </span>
                <span className="absolute -inset-1 rounded-full border border-[#00d6a4] opacity-50 animate-ping pointer-events-none" />
              </div>

              <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded mt-0.5 whitespace-nowrap border transition-all ${
                isSelected 
                  ? 'bg-[#00d6a4] text-[#00201b] border-[#00d6a4] shadow-xs' 
                  : 'bg-black/80 text-[#85edd9] border-[#00d6a4]/30'
              }`}>
                {node.hosp.name.split(' ')[0]} ({node.hosp.distanceKm}km)
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Node Telemetry Card */}
      {selectedMapHosp && (
        <div className="bg-[#0e1614] p-3 rounded-xl border border-[#00d6a4]/40 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[13px] font-bold text-[#edf5f2] truncate">
                {language === 'ta' ? selectedMapHosp.nameTa : selectedMapHosp.name}
              </span>
              <span className="text-[9px] bg-[#173832] text-[#00d6a4] px-1.5 py-0.2 rounded font-bold border border-[#00d6a4]/30">
                LIVE #{selectedMapHosp.currentToken}
              </span>
            </div>
            <p className="text-[11px] text-[#a0b5ae] mt-0.5">
              {selectedMapHosp.distanceKm} km away · Wait: ~{selectedMapHosp.estimatedWaitMins}m · {selectedMapHosp.activeDoctorsCount} Doctors
            </p>
          </div>

          <button
            onClick={() => handleOpenDetail(selectedMapHosp)}
            className="px-3.5 py-2 bg-gradient-to-r from-[#00d6a4] to-[#008373] text-[#00201b] rounded-lg text-[11px] font-bold shadow-[0_0_12px_rgba(0,214,164,0.3)] hover:scale-105 active:scale-95 transition-all shrink-0"
          >
            {language === 'ta' ? 'வரிசை காண்க' : 'VIEW QUEUE'}
          </button>
        </div>
      )}
    </div>
  );
};
