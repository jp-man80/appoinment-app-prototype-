import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { playCyberClickSound } from '../utils/audio';
import { 
  subscribeToPrescriptions, 
  updateMedicineTakenInFirestore, 
  requestRefillInFirestore,
  MedicineItem 
} from '../services/firestoreService';

export const DigitalHealthRecordsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { language, currentUser } = useApp();
  const [activeTab, setActiveTab] = useState<'prescriptions' | 'labs' | 'abha'>('prescriptions');
  const [refillSent, setRefillSent] = useState(false);
  
  const [medicines, setMedicines] = useState<MedicineItem[]>([
    { id: 'm1', name: 'Tab. Metoprolol 25mg', timing: 'Morning & Night (After Food)', taken: true },
    { id: 'm2', name: 'Tab. Ecosprin 75mg', timing: 'After Lunch (1-0-0)', taken: false },
    { id: 'm3', name: 'Tab. Atorvastatin 10mg', timing: 'Bedtime (0-0-1)', taken: false },
  ]);

  useEffect(() => {
    const unsub = subscribeToPrescriptions(currentUser?.name || 'Priya Ramesh', (meds) => {
      setMedicines(meds);
    });
    return () => unsub();
  }, [currentUser]);

  const toggleMedicine = (id: string, currentTaken: boolean) => {
    playCyberClickSound();
    const updated = medicines.map(m => m.id === id ? { ...m, taken: !currentTaken } : m);
    setMedicines(updated);
    updateMedicineTakenInFirestore(id, !currentTaken, medicines);
  };

  const handleRefill = () => {
    playCyberClickSound();
    requestRefillInFirestore();
    setRefillSent(true);
    setTimeout(() => setRefillSent(false), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="glass-cyber w-full max-w-[390px] rounded-2xl border border-[#00d6a4]/40 p-4.5 flex flex-col space-y-4 max-h-[90vh] overflow-y-auto font-mono shadow-[0_0_35px_rgba(0,214,164,0.25)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#00d6a4]/20 pb-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#00d6a4] text-[22px]">health_and_safety</span>
            <div>
              <h3 className="text-[15px] font-black text-[#edf5f2]">
                {language === 'ta' ? 'டிஜிட்டல் மருத்துவ பதிவுகள்' : 'DIGITAL HEALTH TELEMETRY'}
              </h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00d6a4] animate-ping" />
                <span className="text-[9px] text-[#00d6a4] font-bold">FIRESTORE CLOUD SYNCED</span>
              </div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#0e1614] border border-[#00d6a4]/30 flex items-center justify-center text-[#a0b5ae] hover:text-white"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-[#0e1614] p-1 rounded-xl border border-[#00d6a4]/30 text-[11px] font-bold">
          <button
            onClick={() => { playCyberClickSound(); setActiveTab('prescriptions'); }}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              activeTab === 'prescriptions'
                ? 'bg-[#00d6a4] text-[#00201b] shadow-xs'
                : 'text-[#a0b5ae] hover:text-white'
            }`}
          >
            {language === 'ta' ? 'மருந்துகள்' : 'E-PRESCRIPTION'}
          </button>
          <button
            onClick={() => { playCyberClickSound(); setActiveTab('labs'); }}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              activeTab === 'labs'
                ? 'bg-[#00d6a4] text-[#00201b] shadow-xs'
                : 'text-[#a0b5ae] hover:text-white'
            }`}
          >
            {language === 'ta' ? 'ஆய்வகம்' : 'LAB VITALS'}
          </button>
          <button
            onClick={() => { playCyberClickSound(); setActiveTab('abha'); }}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              activeTab === 'abha'
                ? 'bg-[#00d6a4] text-[#00201b] shadow-xs'
                : 'text-[#a0b5ae] hover:text-white'
            }`}
          >
            ABHA CARD
          </button>
        </div>

        {/* TAB 1: E-Prescriptions */}
        {activeTab === 'prescriptions' && (
          <div className="flex flex-col space-y-3">
            <div className="p-3 bg-[#0e1614] rounded-xl border border-[#00d6a4]/20 text-[11px]">
              <span className="font-bold text-[#00d6a4] block">Dr. K. R. Selvaraj (Cardiology)</span>
              <span className="text-[#a0b5ae]">GMC Hospital Karur · Rx #KR-CARD-881</span>
            </div>

            <div className="flex flex-col space-y-2">
              <span className="text-[10px] text-[#85edd9] uppercase font-bold">
                {language === 'ta' ? 'இன்றைய மருந்துகள் அட்டவணை' : 'TODAY DOSAGE CHECKLIST (LIVE DB)'}
              </span>

              {medicines.map((med) => (
                <div
                  key={med.id}
                  onClick={() => toggleMedicine(med.id, med.taken)}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    med.taken
                      ? 'bg-[#173832]/60 border-[#00d6a4] text-[#85edd9]'
                      : 'bg-[#0e1614] border-[#00d6a4]/20 text-[#edf5f2]'
                  }`}
                >
                  <div>
                    <span className="font-bold text-[12px] block">{med.name}</span>
                    <span className="text-[10px] text-[#526b64]">{med.timing}</span>
                  </div>

                  <div className={`w-6 h-6 rounded-md flex items-center justify-center border ${
                    med.taken ? 'bg-[#00d6a4] text-[#00201b] border-[#00d6a4]' : 'border-[#00d6a4]/40 text-transparent'
                  }`}>
                    <span className="material-symbols-outlined text-[16px]">check</span>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={handleRefill}
              className={`w-full h-[44px] rounded-xl font-bold text-[12px] transition-all flex items-center justify-center gap-1.5 border ${
                refillSent
                  ? 'bg-[#00d6a4] text-[#00201b] border-[#00d6a4]'
                  : 'bg-[#173832] text-[#00d6a4] border-[#00d6a4]/40 hover:bg-[#00d6a4] hover:text-[#00201b]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">
                {refillSent ? 'check_circle' : 'local_pharmacy'}
              </span>
              <span>
                {refillSent 
                  ? 'REFILL DISPATCHED TO PHARMACY!' 
                  : '1-TAP PHARMACY REFILL REQUEST'}
              </span>
            </button>
          </div>
        )}

        {/* TAB 2: Lab Vitals */}
        {activeTab === 'labs' && (
          <div className="flex flex-col space-y-2.5 text-[12px]">
            <div className="p-3 bg-[#0e1614] rounded-xl border border-[#00d6a4]/20 flex justify-between items-center">
              <div>
                <span className="font-bold text-[#edf5f2] block">Fasting Blood Glucose</span>
                <span className="text-[10px] text-[#526b64]">REF: 70 - 100 mg/dL</span>
              </div>
              <span className="font-bold text-[#00d6a4] bg-[#173832] px-2 py-0.5 rounded border border-[#00d6a4]/30">
                98 mg/dL · OPTIMAL
              </span>
            </div>

            <div className="p-3 bg-[#0e1614] rounded-xl border border-[#00d6a4]/20 flex justify-between items-center">
              <div>
                <span className="font-bold text-[#edf5f2] block">Serum Cholesterol</span>
                <span className="text-[10px] text-[#526b64]">REF: &lt; 200 mg/dL</span>
              </div>
              <span className="font-bold text-[#00d6a4] bg-[#173832] px-2 py-0.5 rounded border border-[#00d6a4]/30">
                174 mg/dL · NORMAL
              </span>
            </div>

            <div className="p-3 bg-[#0e1614] rounded-xl border border-[#00d6a4]/20 flex justify-between items-center">
              <div>
                <span className="font-bold text-[#edf5f2] block">12-Lead ECG Analysis</span>
                <span className="text-[10px] text-[#526b64]">Dr. Selvaraj OPD Review</span>
              </div>
              <span className="font-bold text-[#85edd9] bg-[#173832] px-2 py-0.5 rounded border border-[#00d6a4]/30">
                SINUS RHYTHM (72 BPM)
              </span>
            </div>
          </div>
        )}

        {/* TAB 3: ABHA Digital Health Card */}
        {activeTab === 'abha' && (
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-full bg-gradient-to-br from-[#00685b] via-[#008373] to-[#00201b] text-white p-4 rounded-2xl border border-[#00d6a4]/50 shadow-[0_0_20px_rgba(0,214,164,0.3)] text-left relative overflow-hidden">
              <div className="cyber-scanline" />
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-bold tracking-widest text-[#85edd9]">
                  NATIONAL HEALTH AUTHORITY // ABDM
                </span>
                <span className="text-[11px] font-black">ABHA</span>
              </div>

              <div className="text-[16px] font-black text-[#edf5f2]">
                {currentUser?.name || 'Priya Ramesh'}
              </div>
              <div className="text-[12px] font-mono text-[#00d6a4] tracking-wider mt-1">
                {currentUser?.abhaId || '91-4432-8819-0124'}
              </div>
              <div className="text-[10px] text-[#85edd9] mt-2">
                GENDER: Female · DOB: 1996 · KARUR, TN
              </div>
            </div>

            <button
              onClick={() => alert(language === 'ta' ? 'ABHA கார்டு பதிவிறக்கப்பட்டது!' : 'ABHA Health Pass successfully exported.')}
              className="w-full h-[44px] bg-gradient-to-r from-[#00d6a4] to-[#008373] text-[#00201b] rounded-xl font-bold text-[12px] shadow-[0_0_15px_rgba(0,214,164,0.3)] hover:scale-102 transition-all flex items-center justify-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">download</span>
              <span>DOWNLOAD CRYPTO ABHA PASS</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
