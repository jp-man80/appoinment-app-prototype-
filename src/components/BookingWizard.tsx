import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { playCyberClickSound, playBioScanSound } from '../utils/audio';

export const BookingWizard: React.FC = () => {
  const { selectedHospital, selectedDoctor, completeNewBooking, setCurrentTab, language, t } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedDate, setSelectedDate] = useState('Today (24 Oct)');
  const [selectedSlot, setSelectedSlot] = useState('11:00 AM');
  
  // Patient details state
  const [patientName, setPatientName] = useState('Priya Ramesh');
  const [patientAge, setPatientAge] = useState('28');
  const [patientGender, setPatientGender] = useState<'Female' | 'Male' | 'Other'>('Female');
  const [symptoms, setSymptoms] = useState('Routine cardiac checkup & mild palpitations');
  
  const [createdTokenNum, setCreatedTokenNum] = useState<number>(43);

  const dates = [
    { labelEn: 'Today', labelTa: 'இன்று', date: '24 Oct', full: 'Today (24 Oct)' },
    { labelEn: 'Tomorrow', labelTa: 'நாளை', date: '25 Oct', full: 'Tomorrow (25 Oct)' },
    { labelEn: 'Sat', labelTa: 'சனி', date: '26 Oct', full: 'Sat (26 Oct)' },
  ];

  const slots = selectedDoctor?.slots || ['10:30 AM', '11:00 AM', '11:30 AM', '04:00 PM'];

  const handleConfirm = () => {
    playBioScanSound();
    const age = parseInt(patientAge, 10) || 28;
    const token = completeNewBooking(patientName, age, patientGender, symptoms, selectedDate, selectedSlot);
    setCreatedTokenNum(token.tokenNumber);
    setStep(3);
  };

  const docName = language === 'ta' && selectedDoctor?.nameTa ? selectedDoctor.nameTa : selectedDoctor?.name;
  const deptName = language === 'ta' && selectedDoctor?.departmentTa ? selectedDoctor.departmentTa : selectedDoctor?.department;

  return (
    <div className="flex flex-col space-y-4 pb-6">
      {/* Top back button */}
      <button
        onClick={() => { playCyberClickSound(); setCurrentTab('hospital-detail'); }}
        className="flex items-center gap-1.5 text-[#00d6a4] font-mono text-[12px] font-bold self-start hover:underline py-1"
      >
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        <span>{language === 'ta' ? 'ரத்து செய்க' : 'ABORT BOOKING'}</span>
      </button>

      {/* Main Wizard Container */}
      <div className="glass-cyber p-4.5 rounded-2xl flex flex-col space-y-4 relative overflow-hidden border border-[#00d6a4]/30 shadow-[0_0_20px_rgba(0,214,164,0.15)]">
        <div className="cyber-scanline" />

        {/* Header with Step Indicator */}
        <div className="flex items-center justify-between border-b border-[#00d6a4]/20 pb-3 font-mono">
          <h2 className="text-[17px] font-bold text-[#edf5f2]">
            {language === 'ta' ? 'டோக்கன் முன்பதிவு' : 'INITIALIZE TOKEN STREAM'}
          </h2>
          <span className="text-[11px] text-[#00d6a4] font-bold bg-[#173832] px-2.5 py-1 rounded-md border border-[#00d6a4]/30">
            {language === 'ta' ? `படி ${step} / 3` : `STAGE ${step} / 3`}
          </span>
        </div>

        {/* STEP 1: Date & Time Slot */}
        {step === 1 && (
          <div className="flex flex-col space-y-4 font-mono">
            <div className="flex flex-col space-y-1">
              <label className="text-[11px] font-bold text-[#85edd9]">
                {language === 'ta' ? 'தேர்ந்தெடுத்த மருத்துவர் / பிரிவு' : 'ASSIGNED CLINICAL SPECIALIST'}
              </label>
              <div className="w-full h-[50px] px-3.5 bg-[#0e1614] rounded-xl flex items-center text-[13px] text-[#edf5f2] font-bold border border-[#00d6a4]/30">
                <span className="truncate">{docName} · {deptName}</span>
              </div>
            </div>

            {/* Date Selection */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-[11px] font-bold text-[#85edd9]">
                {language === 'ta' ? 'தேதியை தேர்வு செய்க' : 'DATE VECTOR'}
              </label>
              <div className="flex gap-2">
                {dates.map((d) => {
                  const isSelected = selectedDate === d.full;
                  const label = language === 'ta' ? d.labelTa : d.labelEn;
                  return (
                    <button
                      key={d.full}
                      onClick={() => { playCyberClickSound(); setSelectedDate(d.full); }}
                      className={`flex-1 py-2.5 rounded-xl text-center transition-all border ${
                        isSelected
                          ? 'bg-[#00d6a4] text-[#00201b] border-[#00d6a4] shadow-[0_0_12px_rgba(0,214,164,0.4)]'
                          : 'bg-[#0e1614] text-[#a0b5ae] border-[#00d6a4]/20 hover:border-[#00d6a4]/50'
                      }`}
                    >
                      <span className="block text-[10px] opacity-80">{label}</span>
                      <span className="block text-[14px] font-black">{d.date}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Slots */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-[11px] font-bold text-[#85edd9]">
                {language === 'ta' ? 'கிடைக்கும் நேரங்கள்' : 'TELEMETRY TIME SLOTS'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {slots.map((slot) => {
                  const isSelected = selectedSlot === slot;
                  return (
                    <button
                      key={slot}
                      onClick={() => { playCyberClickSound(); setSelectedSlot(slot); }}
                      className={`p-3 rounded-xl text-center text-[13px] font-bold transition-all border ${
                        isSelected
                          ? 'bg-[#00d6a4] text-[#00201b] border-[#00d6a4] shadow-[0_0_12px_rgba(0,214,164,0.4)]'
                          : 'bg-[#0e1614] text-[#a0b5ae] border-[#00d6a4]/20 hover:border-[#00d6a4]/50'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Next Button */}
            <button
              onClick={() => { playCyberClickSound(); setStep(2); }}
              className="w-full h-[50px] bg-gradient-to-r from-[#00d6a4] to-[#008373] text-[#00201b] rounded-xl font-bold font-mono text-[13px] tracking-wide shadow-[0_0_15px_rgba(0,214,164,0.35)] hover:shadow-[0_0_22px_rgba(0,214,164,0.5)] active:scale-[0.99] transition-all flex items-center justify-center gap-2 mt-2"
            >
              <span>{language === 'ta' ? 'நோயாளி விவரங்களுக்கு தொடர்க' : 'PROCEED TO PATIENT BIOMETRICS'}</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        )}

        {/* STEP 2: Patient Information */}
        {step === 2 && (
          <div className="flex flex-col space-y-3.5 font-mono">
            <div className="flex flex-col space-y-1">
              <label className="text-[11px] font-bold text-[#85edd9]">
                {language === 'ta' ? 'நோயாளி முழு பெயர்' : 'PATIENT FULL NAME'}
              </label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full h-[48px] px-3.5 bg-[#0e1614] rounded-xl text-[14px] text-[#edf5f2] font-bold border border-[#00d6a4]/30 focus:border-[#00d6a4] focus:outline-none"
              />
            </div>

            <div className="flex gap-2.5">
              <div className="flex-1 flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-[#85edd9]">
                  {language === 'ta' ? 'வயது' : 'AGE'}
                </label>
                <input
                  type="number"
                  value={patientAge}
                  onChange={(e) => setPatientAge(e.target.value)}
                  className="w-full h-[48px] px-3.5 bg-[#0e1614] rounded-xl text-[14px] text-[#edf5f2] font-bold border border-[#00d6a4]/30 focus:border-[#00d6a4] focus:outline-none"
                />
              </div>
              <div className="flex-1 flex flex-col space-y-1">
                <label className="text-[11px] font-bold text-[#85edd9]">
                  {language === 'ta' ? 'பாலினம்' : 'GENDER'}
                </label>
                <select
                  value={patientGender}
                  onChange={(e) => setPatientGender(e.target.value as any)}
                  className="w-full h-[48px] px-3 bg-[#0e1614] rounded-xl text-[14px] text-[#edf5f2] font-bold border border-[#00d6a4]/30 focus:border-[#00d6a4] focus:outline-none"
                >
                  <option value="Female" className="bg-[#0e1614]">{language === 'ta' ? 'பெண் (Female)' : 'Female'}</option>
                  <option value="Male" className="bg-[#0e1614]">{language === 'ta' ? 'ஆண் (Male)' : 'Male'}</option>
                  <option value="Other" className="bg-[#0e1614]">{language === 'ta' ? 'பிற (Other)' : 'Other'}</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col space-y-1">
              <label className="text-[11px] font-bold text-[#85edd9]">
                {language === 'ta' ? 'வருகைக்கான காரணம் / அறிகுறிகள்' : 'REASON FOR VISIT // BIO-SYMPTOMS'}
              </label>
              <textarea
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                rows={3}
                className="w-full p-3.5 bg-[#0e1614] rounded-xl text-[13px] text-[#edf5f2] border border-[#00d6a4]/30 focus:border-[#00d6a4] focus:outline-none resize-none"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => { playCyberClickSound(); setStep(1); }}
                className="w-1/3 h-[48px] bg-[#0e1614] text-[#a0b5ae] hover:text-[#edf5f2] rounded-xl font-bold text-[13px] border border-[#00d6a4]/20 hover:border-[#00d6a4]/50"
              >
                {t.back}
              </button>
              <button
                onClick={handleConfirm}
                className="w-2/3 h-[48px] bg-gradient-to-r from-[#00d6a4] to-[#008373] text-[#00201b] rounded-xl font-bold text-[13px] shadow-[0_0_15px_rgba(0,214,164,0.35)] hover:shadow-[0_0_22px_rgba(0,214,164,0.5)] active:scale-[0.99] transition-all flex items-center justify-center gap-1.5"
              >
                <span>{t.confirmBooking}</span>
                <span className="material-symbols-outlined text-[18px]">check</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Success Confirmation */}
        {step === 3 && (
          <div className="flex flex-col items-center text-center space-y-4 py-2 font-mono">
            <div className="w-16 h-16 rounded-2xl bg-[#173832] text-[#00d6a4] border border-[#00d6a4] flex items-center justify-center animate-bounce shadow-[0_0_20px_rgba(0,214,164,0.6)]">
              <span className="material-symbols-outlined text-[36px] fill-icon">check_circle</span>
            </div>

            <div className="space-y-1">
              <h3 className="text-[19px] font-black text-[#edf5f2]">
                {language === 'ta' ? 'முன்பதிவு வெற்றிகரமாக முடிந்தது!' : 'TOKEN STREAM GENERATED!'}
              </h3>
              <p className="text-[12px] text-[#a0b5ae]">
                {language === 'ta' ? 'உங்கள் நேரலை வரிசை டோக்கன் உருவாக்கப்பட்டுள்ளது.' : 'Your live biometric queue token has been registered on Karur Network.'}
              </p>
            </div>

            {/* Generated Token Card */}
            <div className="w-full bg-[#0e1614] p-4 rounded-xl flex flex-col items-center space-y-2 border border-[#00d6a4]/40 shadow-[0_0_20px_rgba(0,214,164,0.15)]">
              <span className="text-[10px] font-bold text-[#85edd9] uppercase tracking-wider">
                {language === 'ta' ? 'உங்கள் டோக்கன் எண்' : 'ACTIVE QUEUE TOKEN'}
              </span>
              <span className="text-[38px] font-black text-[#00d6a4] tracking-tight leading-none text-glow-teal">
                #{createdTokenNum}
              </span>
              <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#edf5f2]">
                <span className="material-symbols-outlined text-[#00d6a4] text-[18px]">alarm</span>
                <span>{language === 'ta' ? 'தோராய காத்திருப்பு: ~12 நிமிடங்கள்' : 'ESTIMATED TURN: ~12 MINS'}</span>
              </div>
              <span className="text-[11px] text-[#526b64]">
                {selectedHospital?.name} · {selectedDoctor?.roomNumber}
              </span>
            </div>

            {/* Action buttons */}
            <button
              onClick={() => { playCyberClickSound(); setCurrentTab('visits'); }}
              className="w-full h-[50px] bg-gradient-to-r from-[#00d6a4] to-[#008373] text-[#00201b] rounded-xl font-bold text-[13px] shadow-[0_0_15px_rgba(0,214,164,0.35)] hover:shadow-[0_0_22px_rgba(0,214,164,0.5)] transition-all"
            >
              {language === 'ta' ? 'எனது வருகைகளில் காண்க' : 'OPEN LIVE VISITS HUD'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
