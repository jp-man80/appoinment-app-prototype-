import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Doctor } from '../types';
import { playCyberClickSound } from '../utils/audio';

export const HospitalDetailView: React.FC = () => {
  const { selectedHospital, setCurrentTab, startBookingForDoctor, language, t } = useApp();
  const [activeSubTab, setActiveSubTab] = useState<'doctors' | 'departments' | 'about'>('doctors');

  if (!selectedHospital) {
    return (
      <div className="p-4 text-center">
        <button onClick={() => setCurrentTab('home')} className="text-[#00d6a4] font-mono font-bold">
          &larr; Back to Hospitals
        </button>
      </div>
    );
  }

  const name = language === 'ta' ? selectedHospital.nameTa : selectedHospital.name;
  const address = language === 'ta' ? selectedHospital.addressTa : selectedHospital.address;
  const about = language === 'ta' ? selectedHospital.aboutTa : selectedHospital.about;

  const handleBook = (doctor: Doctor) => {
    playCyberClickSound();
    startBookingForDoctor(selectedHospital, doctor);
  };

  const handleTabChange = (tab: 'doctors' | 'departments' | 'about') => {
    playCyberClickSound();
    setActiveSubTab(tab);
  };

  return (
    <div className="flex flex-col space-y-4 pb-6">
      {/* Back button */}
      <button
        onClick={() => { playCyberClickSound(); setCurrentTab('home'); }}
        className="flex items-center gap-1.5 text-[#00d6a4] font-mono text-[12px] font-bold self-start hover:underline py-1"
      >
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        <span>{language === 'ta' ? 'மருத்துவமனைகள் பட்டியலுக்கு' : 'BACK TO HOSPITALS'}</span>
      </button>

      {/* Hospital Banner & Info Card */}
      <div className="glass-cyber p-4.5 rounded-2xl flex flex-col space-y-4 relative overflow-hidden border border-[#00d6a4]/30 shadow-[0_0_20px_rgba(0,214,164,0.15)]">
        <div className="cyber-scanline" />

        {/* Header Title & Tag */}
        <div className="flex flex-col space-y-1.5">
          <div className="flex items-center justify-between font-mono">
            <span className="text-[10px] font-bold bg-[#173832] text-[#85edd9] px-2.5 py-1 rounded-md border border-[#00d6a4]/30">
              {t.openNow}
            </span>
            <span className="text-[11px] font-bold text-[#00d6a4] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#00d6a4] animate-ping" />
              <span>{language === 'ta' ? 'நேரலை' : 'SYNC ACTIVE'}</span>
            </span>
          </div>

          <h2 className="text-[20px] font-black text-[#edf5f2] leading-tight tracking-tight mt-1">
            {name}
          </h2>
          <p className="text-[13px] text-[#a0b5ae] font-mono">
            {address}
          </p>
        </div>

        {/* Live Queue Status Hero Block */}
        <div className="bg-[#0e1614] p-3.5 rounded-xl border border-[#00d6a4]/30 flex items-center justify-between font-mono">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#00d6a4] block">
              {language === 'ta' ? 'நேரலை வரிசை நிலை' : 'LIVE QUEUE STATUS'}
            </span>
            <p className="text-[14px] font-bold text-[#edf5f2] mt-0.5">
              {t.waitLabel}: <span className="text-[#00d6a4]">~{selectedHospital.estimatedWaitMins} {t.mins}</span>
            </p>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-[#526b64] block">
              {language === 'ta' ? 'தற்போதைய டோக்கன்' : 'CURRENT TOKEN'}
            </span>
            <p className="text-[24px] font-black text-[#00d6a4] leading-tight">
              #{selectedHospital.currentToken}
            </p>
          </div>
        </div>

        {/* Sub Navigation Tabs */}
        <div className="flex border-b border-[#00d6a4]/20 font-mono">
          <button
            onClick={() => handleTabChange('doctors')}
            className={`flex-1 pb-2.5 text-[12px] font-bold transition-all ${
              activeSubTab === 'doctors'
                ? 'text-[#00d6a4] border-b-2 border-[#00d6a4] shadow-[0_2px_10px_rgba(0,214,164,0.3)]'
                : 'text-[#526b64] hover:text-[#edf5f2]'
            }`}
          >
            {t.doctorsTab} ({selectedHospital.doctors.length})
          </button>
          <button
            onClick={() => handleTabChange('departments')}
            className={`flex-1 pb-2.5 text-[12px] font-bold transition-all ${
              activeSubTab === 'departments'
                ? 'text-[#00d6a4] border-b-2 border-[#00d6a4] shadow-[0_2px_10px_rgba(0,214,164,0.3)]'
                : 'text-[#526b64] hover:text-[#edf5f2]'
            }`}
          >
            {t.departmentsTab}
          </button>
          <button
            onClick={() => handleTabChange('about')}
            className={`flex-1 pb-2.5 text-[12px] font-bold transition-all ${
              activeSubTab === 'about'
                ? 'text-[#00d6a4] border-b-2 border-[#00d6a4] shadow-[0_2px_10px_rgba(0,214,164,0.3)]'
                : 'text-[#526b64] hover:text-[#edf5f2]'
            }`}
          >
            {t.aboutTab}
          </button>
        </div>

        {/* Tab 1: Doctors List */}
        {activeSubTab === 'doctors' && (
          <div className="flex flex-col space-y-3 pt-1">
            {selectedHospital.doctors.map((doctor: Doctor) => {
              const docName = language === 'ta' ? doctor.nameTa : doctor.name;
              const deptName = language === 'ta' ? doctor.departmentTa : doctor.department;

              return (
                <div
                  key={doctor.id}
                  className="bg-[#0e1614] p-3.5 rounded-xl flex items-center justify-between gap-3 border border-[#00d6a4]/20 hover:border-[#00d6a4]/50 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-13 h-13 rounded-xl bg-cover bg-center shrink-0 border border-[#00d6a4]/40 shadow-xs"
                      style={{ backgroundImage: `url('${doctor.imageUrl}')` }}
                    />
                    <div className="min-w-0">
                      <h4 className="text-[14px] font-bold text-[#edf5f2] truncate">
                        {docName}
                      </h4>
                      <p className="text-[11px] text-[#a0b5ae] truncate">
                        {doctor.qualifications}
                      </p>
                      <div className="flex items-center gap-2 mt-1 font-mono">
                        <span className="text-[10px] bg-[#173832] text-[#00d6a4] font-bold px-2 py-0.5 rounded border border-[#00d6a4]/30">
                          {doctor.roomNumber}
                        </span>
                        <span className="text-[10px] text-[#85edd9]">
                          ★ {doctor.rating} ({doctor.reviewCount})
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleBook(doctor)}
                    className="bg-gradient-to-r from-[#00d6a4] to-[#008373] text-[#00201b] px-4 py-2 rounded-xl text-[12px] font-mono font-black shadow-[0_0_12px_rgba(0,214,164,0.3)] hover:scale-105 active:scale-95 transition-all shrink-0"
                  >
                    {t.bookBtn}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 2: Departments */}
        {activeSubTab === 'departments' && (
          <div className="flex flex-col space-y-2 pt-1 font-mono">
            {selectedHospital.departments.map((dept, idx) => (
              <div
                key={dept}
                className="p-3 bg-[#0e1614] rounded-xl flex justify-between items-center text-[12px] border border-[#00d6a4]/20"
              >
                <span className="font-bold text-[#edf5f2]">
                  {language === 'ta' && selectedHospital.departmentsTa[idx]
                    ? selectedHospital.departmentsTa[idx]
                    : dept}
                </span>
                <span className="text-[10px] text-[#00d6a4] font-bold bg-[#173832] px-2 py-0.5 rounded border border-[#00d6a4]/30">
                  {idx === 0 ? '3 DOCTORS ACTIVE' : idx === 1 ? '2 DOCTORS ACTIVE' : 'AVAILABLE TODAY'}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: About */}
        {activeSubTab === 'about' && (
          <div className="flex flex-col space-y-3 pt-1 text-[13px] text-[#a0b5ae]">
            <p className="leading-relaxed font-sans">
              {about}
            </p>
            <div className="bg-[#0e1614] p-3 rounded-xl space-y-1.5 font-mono text-[12px] border border-[#00d6a4]/20">
              <div className="flex justify-between">
                <span className="text-[#edf5f2]">ICU BEDS AVAILABLE:</span>
                <span className="text-[#00d6a4] font-bold">{selectedHospital.icuBedsAvailable} BEDS</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#edf5f2]">VENTILATORS:</span>
                <span className="text-[#00d6a4] font-bold">{selectedHospital.ventilatorsAvailable} READY</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#edf5f2]">OPD PROTOCOL:</span>
                <span>{selectedHospital.openingHours}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#edf5f2]">EMERGENCY LINE:</span>
                <a href={`tel:${selectedHospital.phone}`} className="text-[#ff4d4d] font-bold underline">
                  {selectedHospital.phone}
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
