import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { DEFAULT_USERS } from '../data/mockData';
import { LanguageSwitcher } from './LanguageSwitcher';
import { User } from '../types';
import { playCyberClickSound, playBioScanSound } from '../utils/audio';

export const LoginView: React.FC = () => {
  const { login, setCurrentTab, language, t } = useApp();

  const [activeAuthTab, setActiveAuthTab] = useState<'mobile' | 'abha' | 'doctor'>('mobile');
  
  // Mobile OTP state
  const [phoneNumber, setPhoneNumber] = useState('98424 55102');
  const [otpStep, setOtpStep] = useState<'phone' | 'otp'>('phone');
  const [otpCode, setOtpCode] = useState(['4', '7', '2', '1']);
  const [resendTimer, setResendTimer] = useState(30);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // ABHA state
  const [abhaId, setAbhaId] = useState('91-4432-8819-0124');

  // Doctor state
  const [doctorReg, setDoctorReg] = useState('TNMC-68421');
  const [doctorPin, setDoctorPin] = useState('1234');

  // Countdown timer for OTP
  useEffect(() => {
    let interval: any;
    if (otpStep === 'otp' && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpStep, resendTimer]);

  const handleSendOtp = () => {
    const cleaned = phoneNumber.replace(/\s+/g, '');
    if (cleaned.length < 10) {
      setErrorMessage(language === 'ta' ? 'சரியான 10 இலக்க கைபேசி எண்ணை உள்ளிடவும்' : 'Please enter a valid 10-digit mobile number');
      return;
    }
    setErrorMessage('');
    setIsSendingOtp(true);
    playBioScanSound();

    setTimeout(() => {
      setIsSendingOtp(false);
      setOtpStep('otp');
      setResendTimer(30);
    }, 600);
  };

  const handleVerifyOtp = () => {
    playCyberClickSound();
    const enteredCode = otpCode.join('');
    if (enteredCode.length < 4) {
      setErrorMessage(language === 'ta' ? '4 இலக்க OTP குறியீட்டை உள்ளிடவும்' : 'Please enter 4-digit OTP');
      return;
    }

    const matchedUser = DEFAULT_USERS.find(u => u.phone.replace(/\s+/g, '') === phoneNumber.replace(/\s+/g, '')) || {
      id: `user-${Date.now()}`,
      name: 'Priya Ramesh',
      nameTa: 'பிரியா ரமேஷ்',
      role: 'patient' as const,
      phone: phoneNumber,
      abhaId: '91-4432-8819-0124',
      city: 'Karur',
      avatarText: 'PR'
    };

    login(matchedUser);
  };

  const handleAbhaLogin = () => {
    playCyberClickSound();
    if (!abhaId.trim()) {
      setErrorMessage(language === 'ta' ? 'சரியான ABHA எண்ணை உள்ளிடவும்' : 'Please enter a valid ABHA ID');
      return;
    }
    setErrorMessage('');
    const user = DEFAULT_USERS[0];
    login({ ...user, abhaId });
  };

  const handleDoctorLogin = () => {
    playCyberClickSound();
    if (!doctorReg.trim() || !doctorPin.trim()) {
      setErrorMessage(language === 'ta' ? 'மருத்துவர் பதிவு எண் மற்றும் பின்னை உள்ளிடவும்' : 'Please enter Medical Registration number & PIN');
      return;
    }
    setErrorMessage('');
    const doctorUser = DEFAULT_USERS.find(u => u.role === 'doctor') || DEFAULT_USERS[2];
    login(doctorUser);
  };

  const handleQuickDemoSelect = (user: User) => {
    playBioScanSound();
    login(user);
  };

  return (
    <div className="flex flex-col space-y-4 pb-8 pt-2">
      {/* Top Navigation & Language Switcher */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => { playCyberClickSound(); setCurrentTab('home'); }}
          className="flex items-center gap-1.5 text-[#00d6a4] text-[13px] font-mono font-bold hover:underline"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>{language === 'ta' ? 'முகப்புக்கு செல்' : 'RETURN TO NETWORK'}</span>
        </button>

        <LanguageSwitcher variant="pill" />
      </div>

      {/* Cyber Hero Terminal Header */}
      <div className="glass-cyber p-5 rounded-2xl flex flex-col items-center text-center space-y-2.5 relative overflow-hidden border border-[#00d6a4]/30 shadow-[0_0_25px_rgba(0,214,164,0.15)]">
        <div className="cyber-scanline" />

        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00d6a4] to-[#00685b] text-[#00201b] flex items-center justify-center shadow-[0_0_20px_rgba(0,214,164,0.5)]">
          <span className="material-symbols-outlined text-[32px] font-bold">fingerprint</span>
        </div>

        <div>
          <span className="text-[10px] font-mono font-bold text-[#00d6a4] tracking-widest uppercase">
            SECURE BIOMETRIC ACCESS TERMINAL
          </span>
          <h1 className="text-[22px] font-black text-[#edf5f2] tracking-tight mt-0.5">
            {t.loginTitle}
          </h1>
          <p className="text-[13px] text-[#a0b5ae] max-w-xs mt-1">
            {t.loginSub}
          </p>
        </div>
      </div>

      {/* Main Login Card */}
      <div className="glass-cyber p-4.5 rounded-2xl flex flex-col space-y-4 border border-[#00d6a4]/25">
        {/* Method Switcher Tabs */}
        <div className="flex rounded-xl bg-[#0e1614] p-1 border border-[#00d6a4]/30 font-mono">
          <button
            onClick={() => { playCyberClickSound(); setActiveAuthTab('mobile'); setOtpStep('phone'); setErrorMessage(''); }}
            className={`flex-1 py-2 text-[11px] font-bold rounded-lg transition-all ${
              activeAuthTab === 'mobile'
                ? 'bg-[#00d6a4] text-[#00201b] shadow-[0_0_12px_rgba(0,214,164,0.4)]'
                : 'text-[#a0b5ae] hover:text-[#edf5f2]'
            }`}
          >
            {t.mobileTab}
          </button>
          <button
            onClick={() => { playCyberClickSound(); setActiveAuthTab('abha'); setErrorMessage(''); }}
            className={`flex-1 py-2 text-[11px] font-bold rounded-lg transition-all ${
              activeAuthTab === 'abha'
                ? 'bg-[#00d6a4] text-[#00201b] shadow-[0_0_12px_rgba(0,214,164,0.4)]'
                : 'text-[#a0b5ae] hover:text-[#edf5f2]'
            }`}
          >
            {t.abhaTab}
          </button>
          <button
            onClick={() => { playCyberClickSound(); setActiveAuthTab('doctor'); setErrorMessage(''); }}
            className={`flex-1 py-2 text-[11px] font-bold rounded-lg transition-all ${
              activeAuthTab === 'doctor'
                ? 'bg-[#00d6a4] text-[#00201b] shadow-[0_0_12px_rgba(0,214,164,0.4)]'
                : 'text-[#a0b5ae] hover:text-[#edf5f2]'
            }`}
          >
            {t.doctorTab}
          </button>
        </div>

        {/* Error Alert if any */}
        {errorMessage && (
          <div className="p-3 bg-[#3d0d0d] text-[#ff4d4d] border border-[#ff4d4d]/60 rounded-xl text-[12px] font-mono font-semibold flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{errorMessage}</span>
          </div>
        )}

        {/* TAB 1: Mobile & OTP */}
        {activeAuthTab === 'mobile' && (
          <div className="flex flex-col space-y-3.5">
            {otpStep === 'phone' ? (
              <>
                <div className="flex flex-col space-y-1.5">
                  <label className="text-[11px] font-mono font-bold text-[#85edd9]">
                    {language === 'ta' ? 'உங்கள் கைபேசி எண்' : 'MOBILE TELEMETRY NUMBER'}
                  </label>
                  <div className="flex rounded-xl bg-[#0e1614] border border-[#00d6a4]/30 overflow-hidden focus-within:border-[#00d6a4] focus-within:shadow-[0_0_15px_rgba(0,214,164,0.25)] transition-all">
                    <span className="flex items-center px-3.5 text-[14px] font-mono font-bold text-[#00d6a4] border-r border-[#00d6a4]/25 bg-[#173832]/40">
                      🇮🇳 +91
                    </span>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="98424 55102"
                      className="flex-1 h-[50px] px-3.5 bg-transparent text-[15px] font-mono font-bold text-[#edf5f2] focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  onClick={handleSendOtp}
                  disabled={isSendingOtp}
                  className="w-full h-[50px] bg-gradient-to-r from-[#00d6a4] to-[#008373] text-[#00201b] rounded-xl font-mono font-bold text-[13px] tracking-wider shadow-[0_0_15px_rgba(0,214,164,0.35)] hover:shadow-[0_0_22px_rgba(0,214,164,0.5)] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                >
                  {isSendingOtp ? (
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#00201b] animate-ping" />
                      <span>{language === 'ta' ? 'அனுப்பப்படுகிறது...' : 'DISPATCHING SECURE OTP...'}</span>
                    </span>
                  ) : (
                    <>
                      <span>{t.sendOtp}</span>
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </>
                  )}
                </button>
              </>
            ) : (
              /* OTP Verification Step */
              <div className="flex flex-col space-y-3.5">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#a0b5ae]">
                    {t.otpSentTo} <strong className="text-[#00d6a4]">+91 {phoneNumber}</strong>
                  </span>
                  <button
                    onClick={() => { playCyberClickSound(); setOtpStep('phone'); }}
                    className="text-[#00d6a4] font-bold underline"
                  >
                    {language === 'ta' ? 'எண் மாற்றுக' : 'MODIFY'}
                  </button>
                </div>

                <div className="flex flex-col space-y-2">
                  <label className="text-[11px] font-mono font-bold text-[#85edd9]">
                    {t.enterOtp}
                  </label>
                  <div className="flex gap-2.5 justify-center">
                    {otpCode.map((digit, index) => (
                      <input
                        key={index}
                        id={`otp-input-${index}`}
                        type="text"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => {
                          const val = e.target.value;
                          const newCode = [...otpCode];
                          newCode[index] = val;
                          setOtpCode(newCode);
                          if (val && index < 3) {
                            const next = document.getElementById(`otp-input-${index + 1}`);
                            next?.focus();
                          }
                        }}
                        className="w-13 h-13 text-center text-[22px] font-mono font-black bg-[#0e1614] rounded-xl border border-[#00d6a4]/50 text-[#00d6a4] focus:ring-2 focus:ring-[#00d6a4] focus:shadow-[0_0_15px_rgba(0,214,164,0.4)] focus:outline-none"
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#00d6a4] bg-[#173832] px-2 py-0.5 rounded border border-[#00d6a4]/30 font-bold">
                    DEMO OTP: <strong>4721</strong>
                  </span>

                  {resendTimer > 0 ? (
                    <span className="text-[#526b64]">
                      {t.resendOtp} 0:{resendTimer < 10 ? `0${resendTimer}` : resendTimer}s
                    </span>
                  ) : (
                    <button
                      onClick={handleSendOtp}
                      className="text-[#00d6a4] font-bold underline"
                    >
                      {language === 'ta' ? 'மறுமுறை அனுப்புக' : 'RESEND OTP'}
                    </button>
                  )}
                </div>

                <button
                  onClick={handleVerifyOtp}
                  className="w-full h-[50px] bg-gradient-to-r from-[#00d6a4] to-[#008373] text-[#00201b] rounded-xl font-mono font-bold text-[13px] tracking-wider shadow-[0_0_15px_rgba(0,214,164,0.4)] hover:shadow-[0_0_22px_rgba(0,214,164,0.6)] active:scale-[0.99] transition-all flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">verified_user</span>
                  <span>{t.verifyOtp}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ABHA Health ID */}
        {activeAuthTab === 'abha' && (
          <div className="flex flex-col space-y-3.5">
            <div className="flex items-center gap-2.5 p-3 bg-[#0e1614] rounded-xl border border-[#00d6a4]/30">
              <span className="material-symbols-outlined text-[#00d6a4] text-[22px]">badge</span>
              <div className="text-[11px] font-mono">
                <span className="font-bold text-[#edf5f2] block">AYUSHMAN BHARAT DIGITAL HEALTH ID</span>
                <span className="text-[#526b64]">Instant OPD Token Stream & Record Cryptography</span>
              </div>
            </div>

            <div className="flex flex-col space-y-1">
              <label className="text-[11px] font-mono font-bold text-[#85edd9]">
                ABHA 14-DIGIT IDENTIFIER OR PHR ALIAS
              </label>
              <input
                type="text"
                value={abhaId}
                onChange={(e) => setAbhaId(e.target.value)}
                placeholder="91-4432-8819-0124 or priya@abdm"
                className="w-full h-[50px] px-3.5 bg-[#0e1614] rounded-xl text-[14px] font-mono font-bold text-[#edf5f2] border border-[#00d6a4]/30 focus:border-[#00d6a4] focus:shadow-[0_0_15px_rgba(0,214,164,0.3)] focus:outline-none"
              />
            </div>

            <button
              onClick={handleAbhaLogin}
              className="w-full h-[50px] bg-gradient-to-r from-[#00d6a4] to-[#008373] text-[#00201b] rounded-xl font-mono font-bold text-[13px] shadow-[0_0_15px_rgba(0,214,164,0.35)] active:scale-[0.99] transition-all flex items-center justify-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]">lock_open</span>
              <span>{language === 'ta' ? 'ABHA மூலம் உள்நுழைக' : 'AUTHENTICATE VIA ABHA'}</span>
            </button>
          </div>
        )}

        {/* TAB 3: Doctor Login */}
        {activeAuthTab === 'doctor' && (
          <div className="flex flex-col space-y-3.5">
            <div className="p-3 bg-[#173832]/60 rounded-xl border border-[#00d6a4]/40 text-[11px] font-mono">
              <span className="font-bold text-[#00d6a4] block">KARUR CLINICAL STAFF // DESK TERMINAL</span>
              <span className="text-[#a0b5ae]">Direct access to OPD Token Stream & ICU Bed Triage</span>
            </div>

            <div className="flex flex-col space-y-1">
              <label className="text-[11px] font-mono font-bold text-[#85edd9]">
                MEDICAL COUNCIL REGISTRATION (TNMC)
              </label>
              <input
                type="text"
                value={doctorReg}
                onChange={(e) => setDoctorReg(e.target.value)}
                className="w-full h-[48px] px-3.5 bg-[#0e1614] rounded-xl text-[14px] font-mono font-bold text-[#edf5f2] border border-[#00d6a4]/30 focus:border-[#00d6a4] focus:outline-none"
              />
            </div>

            <div className="flex flex-col space-y-1">
              <label className="text-[11px] font-mono font-bold text-[#85edd9]">
                SECURITY CIPHER / PIN
              </label>
              <input
                type="password"
                value={doctorPin}
                onChange={(e) => setDoctorPin(e.target.value)}
                className="w-full h-[48px] px-3.5 bg-[#0e1614] rounded-xl text-[14px] font-mono font-bold text-[#edf5f2] border border-[#00d6a4]/30 focus:border-[#00d6a4] focus:outline-none"
              />
            </div>

            <button
              onClick={handleDoctorLogin}
              className="w-full h-[50px] bg-gradient-to-r from-[#00d6a4] to-[#008373] text-[#00201b] rounded-xl font-mono font-bold text-[13px] shadow-[0_0_15px_rgba(0,214,164,0.35)] active:scale-[0.99] transition-all flex items-center justify-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]">stethoscope</span>
              <span>{language === 'ta' ? 'மருத்துவர் தளத்திற்கு செல்க' : 'ACCESS OPD 3 CONSOLE'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Quick Demo Profiles (1-Click Switcher) */}
      <div className="glass-cyber p-4.5 rounded-2xl flex flex-col space-y-3 border border-[#00d6a4]/25">
        <div className="flex items-center justify-between font-mono">
          <span className="text-[11px] font-bold text-[#edf5f2] flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px] text-[#00d6a4]">bolt</span>
            <span>{t.quickDemoLogin}</span>
          </span>
          <span className="text-[10px] text-[#00d6a4] bg-[#00d6a4]/10 px-2 py-0.5 rounded border border-[#00d6a4]/30">
            1-TAP ACCESS
          </span>
        </div>

        <div className="flex flex-col space-y-2">
          {DEFAULT_USERS.map((user) => {
            const isDoc = user.role === 'doctor';
            const name = language === 'ta' ? user.nameTa : user.name;

            return (
              <button
                key={user.id}
                onClick={() => handleQuickDemoSelect(user)}
                className="p-3 bg-[#0e1614] hover:bg-[#16221f] active:bg-[#173832] rounded-xl flex items-center justify-between transition-all border border-[#00d6a4]/20 hover:border-[#00d6a4]/60 text-left"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-[13px] border ${
                    isDoc ? 'bg-[#173832] text-[#00d6a4] border-[#00d6a4]' : 'bg-[#00201b] text-[#00d6a4] border-[#00d6a4]/60'
                  }`}>
                    {user.avatarText}
                  </div>
                  <div>
                    <h4 className="text-[13px] font-bold text-[#edf5f2]">
                      {name}
                    </h4>
                    <span className="text-[11px] font-mono text-[#a0b5ae]">
                      {isDoc ? 'Chief Cardiologist (OPD 3)' : `+91 ${user.phone} · ${user.city}`}
                    </span>
                  </div>
                </div>

                <span className="text-[10px] font-mono font-bold bg-[#173832] text-[#00d6a4] px-2 py-1 rounded border border-[#00d6a4]/30">
                  {isDoc ? 'CLINICAL' : 'PATIENT'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Guest Exploration Option */}
      <button
        onClick={() => { playCyberClickSound(); setCurrentTab('home'); }}
        className="w-full py-2.5 text-center text-[12px] font-mono font-bold text-[#a0b5ae] hover:text-[#00d6a4] transition-colors"
      >
        {language === 'ta' ? 'உள்நுழையாமல் மருத்துவமனைகளை காண்க (விருந்தினராக தொடர்க) →' : 'CONTINUE AS GUEST TO VIEW LIVE QUEUES →'}
      </button>

      {/* Security & Compliance Footer */}
      <div className="text-center font-mono text-[10px] text-[#526b64] pt-1">
        <span>🔒 QUANTUM ENCRYPTED KARUR NETWORK // ABDM COMPLIANT</span>
      </div>
    </div>
  );
};
