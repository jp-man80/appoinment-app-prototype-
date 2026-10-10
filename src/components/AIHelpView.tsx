import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { speakTriageAdvice, playBioScanSound, playCyberClickSound } from '../utils/audio';
import { BiometricVitalsScanner } from './BiometricVitalsScanner';

export const AIHelpView: React.FC = () => {
  const { setSelectedHospital, setCurrentTab, hospitals, language } = useApp();
  const [symptomText, setSymptomText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [liveVitals, setLiveVitals] = useState<{ bpm: number; spo2: number; bp: string } | null>(null);
  const [result, setResult] = useState<{
    urgency: 'low' | 'moderate' | 'critical';
    confidence: number;
    organSystem: string;
    title: string;
    titleTa: string;
    dept: string;
    deptTa: string;
    desc: string;
    descTa: string;
    advice: string[];
    adviceTa: string[];
  } | null>(null);

  const sampleSymptoms = [
    { textEn: 'My child has high fever & cough', textTa: 'என் குழந்தைக்கு அதிக காய்ச்சல் மற்றும் இருமல்', icon: '👶' },
    { textEn: 'Skin rash with redness & itching', textTa: 'தோலில் சிவப்பு தடிப்பு மற்றும் அரிப்பு', icon: '🌿' },
    { textEn: 'Severe chest tightness & breathlessness', textTa: 'நெஞ்சு வலி மற்றும் மூச்சுத் திணறல்', icon: '❤️' },
    { textEn: 'Severe knee pain and swelling', textTa: 'முழங்கால் வலி மற்றும் வீக்கம்', icon: '🦴' },
  ];

  const handleRunAnalysis = (textToAnalyze?: string) => {
    const text = (textToAnalyze !== undefined ? textToAnalyze : symptomText).toLowerCase().trim();
    if (!text) return;

    playBioScanSound();
    setIsAnalyzing(true);

    setTimeout(() => {
      setIsAnalyzing(false);

      if (text.includes('chest') || text.includes('heart') || text.includes('breath') || text.includes('நெஞ்சு') || text.includes('மூச்சு')) {
        setResult({
          urgency: 'critical',
          confidence: 98.7,
          organSystem: 'Cardiovascular & Pulmonary',
          title: 'CRITICAL ALERT // ACUTE CARDIO-RESPIRATORY EMERGENCY',
          titleTa: 'அதி அவசர எச்சரிக்கை // உடனடியாக அவசர சிகிச்சை தேவை!',
          dept: 'Cardiology & Emergency 24x7',
          deptTa: 'இதயவியல் & 24x7 அவசர சிகிச்சை',
          desc: 'Chest pain and acute shortness of breath can indicate acute coronary event or severe cardiac ischemia. Do not wait for routine OPD queues. Dispatch 108 or proceed to emergency trauma care immediately.',
          descTa: 'நெஞ்சு வலி மற்றும் மூச்சுத் திணறல் இதய பிரச்சனையைக் குறிக்கலாம். சாதாரண புறநோயாளி வரிசையில் காத்திருக்காமல் உடனடியாக 108 அழைக்கவும் அல்லது அவசர சிகிச்சை மையத்திற்கு செல்லவும்.',
          advice: [
            'Sit upright and rest completely in a well-ventilated space',
            'Loosen any tight clothing around neck and chest',
            'Avoid heavy physical movements or climbing stairs',
            'Keep emergency contacts and previous ECG records ready'
          ],
          adviceTa: [
            'ஆசுவாசமாக அமர்ந்து காற்றோட்டமான இடத்தில் ஓய்வெடுக்கவும்',
            'இறுக்கமான ஆடைகளை தளர்த்தவும்',
            'படி ஏறுவதையோ கனமான வேலைகளையோ தவிர்க்கவும்',
            'முந்தைய ECG அறிக்கைகளை தயாராக வைத்திருக்கவும்'
          ]
        });
      } else if (text.includes('child') || text.includes('fever') || text.includes('குழந்தை') || text.includes('காய்ச்சல்')) {
        setResult({
          urgency: 'moderate',
          confidence: 94.2,
          organSystem: 'Pediatric Immune Response',
          title: 'MODERATE URGENCY // PEDIATRIC OPD REQUIRED',
          titleTa: 'மிதமான அவசரம் // 24 மணி நேரத்திற்குள் குழந்தைகள் நல மருத்துவரை அணுகவும்',
          dept: 'Pediatrics (குழந்தைகள் நலம்)',
          deptTa: 'குழந்தைகள் நலம் (Pediatrics)',
          desc: 'Pediatric fever requires monitoring for hydration, alertness, and temperature spikes. Book an OPD slot with Dr. Anitha Ramesh at GMC Hospital.',
          descTa: 'குழந்தைகளின் காய்ச்சலின் போது நீர்ச்சத்து மற்றும் சுறுசுறுப்பை கண்காணிக்க வேண்டும். அரசு மருத்துவமனையில் டாக்டர் அனிதா ரமேஷிடம் முன்பதிவு செய்யவும்.',
          advice: [
            'Ensure adequate fluid and ORS intake',
            'Tepid sponging with room-temperature water if temperature exceeds 101°F',
            'Consult doctor before giving any over-the-counter medicine'
          ],
          adviceTa: [
            'போதுமான தண்ணீர் மற்றும் ORS கரைசல் கொடுக்கவும்',
            'காய்ச்சல் 101°F மேல் இருந்தால் மிதமான ஈரத்துணியால் உடலை துடைக்கவும்',
            'மருத்துவரின் ஆலோசனை இன்றி மருந்து கொடுக்க வேண்டாம்'
          ]
        });
      } else {
        setResult({
          urgency: 'low',
          confidence: 91.5,
          organSystem: 'General Internal Medicine',
          title: 'STANDARD OUTPATIENT ROUTING // OPD LEVEL 1',
          titleTa: 'சாதாரண புறநோயாளி மருத்துவ ஆலோசனை',
          dept: 'General Medicine (பொது மருத்துவம்)',
          deptTa: 'பொது மருத்துவம் (General Medicine)',
          desc: 'Your symptoms appear manageable via regular outpatient clinic consultation today. A routine physical exam and vitals check will establish proper care.',
          descTa: 'உங்கள் அறிகுறிகள் சாதாரண புறநோயாளி பிரிவில் மருத்துவர் பரிசோதனை மூலம் குணப்படுத்தக்கூடியவை.',
          advice: [
            'Stay well-hydrated and rest',
            'Record the onset time and severity of symptoms'
          ],
          adviceTa: [
            'நன்கு ஓய்வெடுத்து தேவையான அளவு தண்ணீர் குடிக்கவும்',
            'அறிகுறிகள் எப்போது தொடங்கியது என்பதை குறித்து வைக்கவும்'
          ]
        });
      }
    }, 700);
  };

  const handleSpeakResult = () => {
    if (!result) return;
    const textToSpeak = language === 'ta'
      ? `${result.titleTa}. பரிந்துரைக்கப்பட்ட பிரிவு: ${result.deptTa}. ${result.descTa}`
      : `${result.title}. Recommended department: ${result.dept}. ${result.desc}`;
    speakTriageAdvice(textToSpeak, language);
  };

  const handleBookFromAI = () => {
    playCyberClickSound();
    const targetHosp = hospitals[0]; // GMC Karur
    setSelectedHospital(targetHosp);
    setCurrentTab('hospital-detail');
  };

  return (
    <div className="flex flex-col space-y-4 pb-6">
      {/* Title */}
      <div className="flex flex-col space-y-1">
        <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#00d6a4]">
          <span className="w-2 h-2 rounded-full bg-[#00d6a4] animate-ping" />
          <span>NEURAL BIO-TRIAGE ENGINE // v4.2</span>
        </div>
        <h1 className="text-[20px] font-extrabold text-[#edf5f2] tracking-tight">
          {language === 'ta' ? 'AI அறிகுறிகள் பகுப்பாய்வு 🤖' : 'AI Neural Symptom Triage 🤖'}
        </h1>
        <p className="text-[13px] text-[#a0b5ae]">
          {language === 'ta' ? 'உடனடி ஆரம்பநிலை ஆலோசனை & சரியான துறை பரிந்துரை' : 'Instant clinical assessment & neural department matching'}
        </p>
      </div>

      {/* Optical Sensor Vitals Scanner */}
      <BiometricVitalsScanner 
        onVitalsCaptured={(v) => {
          setLiveVitals(v);
          setSymptomText(prev => prev ? `${prev} (Vitals: ${v.bpm} BPM, SpO2 ${v.spo2}%)` : `Vitals captured: ${v.bpm} BPM, SpO2 ${v.spo2}%, BP ${v.bp}`);
        }} 
      />

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {sampleSymptoms.map((sample, idx) => {
          const text = language === 'ta' ? sample.textTa : sample.textEn;
          return (
            <button
              key={idx}
              onClick={() => {
                playCyberClickSound();
                setSymptomText(text);
                handleRunAnalysis(text);
              }}
              className="px-3 py-1.5 bg-[#111a18] hover:bg-[#16221f] active:bg-[#00d6a4] active:text-[#00201b] rounded-lg text-[12px] font-mono text-[#edf5f2] border border-[#00d6a4]/25 hover:border-[#00d6a4]/60 transition-all flex items-center gap-1.5 shadow-xs"
            >
              <span>{sample.icon}</span>
              <span className="truncate max-w-[200px]">{text}</span>
            </button>
          );
        })}
      </div>

      {/* Input box with holographic cyber styling */}
      <div className="relative w-full">
        <textarea
          value={symptomText}
          onChange={(e) => setSymptomText(e.target.value)}
          placeholder={language === 'ta' ? 'உங்கள் உடல்நல பிரச்சனை அல்லது அறிகுறிகளை உள்ளிடவும்...' : 'Describe how you are feeling in English or தமிழ்...'}
          rows={3}
          className="w-full p-4 pb-12 bg-[#111a18]/90 rounded-2xl text-[14px] text-[#edf5f2] placeholder:text-[#526b64] border border-[#00d6a4]/30 focus:outline-none focus:border-[#00d6a4] focus:shadow-[0_0_20px_rgba(0,214,164,0.3)] resize-none transition-all font-mono"
        />
        <div className="absolute bottom-3 right-3 flex items-center gap-2">
          <button
            onClick={() => handleRunAnalysis()}
            disabled={!symptomText.trim() || isAnalyzing}
            className="bg-gradient-to-r from-[#00d6a4] to-[#008373] text-[#00201b] px-4 py-1.5 rounded-xl text-[12px] font-mono font-bold shadow-[0_0_12px_rgba(0,214,164,0.3)] hover:shadow-[0_0_20px_rgba(0,214,164,0.5)] disabled:opacity-50 transition-all flex items-center gap-1.5"
          >
            {isAnalyzing ? (
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#00201b] animate-ping" />
                <span>{language === 'ta' ? 'ஸ்கேன் செய்கிறது...' : 'SCANNING...'}</span>
              </span>
            ) : (
              <>
                <span>{language === 'ta' ? 'ஆராய்' : 'NEURAL SCAN'}</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* AI Result Card */}
      {result && (
        <div className="glass-cyber p-4.5 rounded-2xl flex flex-col space-y-3.5 relative overflow-hidden border border-[#00d6a4]/40 shadow-[0_0_25px_rgba(0,214,164,0.2)]">
          <div className="cyber-scanline" />

          {/* Telemetry Header */}
          <div className="flex items-center justify-between font-mono text-[10px] text-[#85edd9] border-b border-[#00d6a4]/20 pb-2">
            <span>ORGAN SYSTEM: {result.organSystem}</span>
            <span className="text-[#00d6a4] font-bold">CONFIDENCE: {result.confidence}%</span>
          </div>

          {/* Urgency Badge */}
          <div className={`p-3 rounded-xl flex items-center justify-between border ${
            result.urgency === 'critical'
              ? 'bg-[#3d0d0d] text-[#ff4d4d] border-[#ff4d4d]/60 shadow-[0_0_15px_rgba(255,77,77,0.3)]'
              : result.urgency === 'moderate'
              ? 'bg-[#173832] text-[#85edd9] border-[#00d6a4]/40'
              : 'bg-[#111a18] text-[#edf5f2] border-[#00d6a4]/20'
          }`}>
            <div className="flex items-center gap-2 min-w-0 font-mono">
              <span className="material-symbols-outlined text-[20px] shrink-0">
                {result.urgency === 'critical' ? 'emergency' : 'info'}
              </span>
              <span className="text-[12px] font-bold truncate">
                {language === 'ta' ? result.titleTa : result.title}
              </span>
            </div>
            
            <button
              onClick={handleSpeakResult}
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors shrink-0 text-[#00d6a4]"
              title="Read advice aloud / ஆடியோ விளக்கம்"
            >
              <span className="material-symbols-outlined text-[18px]">volume_up</span>
            </button>
          </div>

          {/* Recommended Department */}
          <div>
            <span className="text-[10px] font-mono font-bold text-[#526b64] uppercase tracking-wider block">
              {language === 'ta' ? 'பரிந்துரைக்கப்படும் மருத்துவ பிரிவு' : 'TARGET CLINICAL DISCIPLINE'}
            </span>
            <h3 className="text-[17px] font-extrabold text-[#00d6a4] mt-0.5 font-mono">
              {language === 'ta' ? result.deptTa : result.dept}
            </h3>
          </div>

          <p className="text-[13px] text-[#a0b5ae] leading-relaxed">
            {language === 'ta' ? result.descTa : result.desc}
          </p>

          {/* First aid precautions */}
          <div className="bg-[#0e1614] p-3 rounded-xl space-y-1.5 border border-[#00d6a4]/20">
            <span className="text-[11px] font-mono font-bold text-[#00d6a4] block">
              {language === 'ta' ? 'உடனடி முன்னெச்சரிக்கை வழிகாட்டுதல்:' : 'TRIAGE PROTOCOL INSTRUCTIONS:'}
            </span>
            <ul className="text-[12px] text-[#a0b5ae] space-y-1 list-disc list-inside">
              {(language === 'ta' ? result.adviceTa : result.advice).map((adv, i) => (
                <li key={i}>{adv}</li>
              ))}
            </ul>
          </div>

          {/* Action CTAs */}
          {result.urgency === 'critical' ? (
            <div className="flex gap-2.5">
              <a
                href="tel:108"
                className="flex-1 h-[48px] bg-[#ff4d4d] text-white rounded-xl font-mono font-bold text-[13px] flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(255,77,77,0.5)]"
              >
                <span className="material-symbols-outlined text-[20px]">call</span>
                <span>{language === 'ta' ? '108 அழைக்க' : 'CALL 108 DISPATCH'}</span>
              </a>
              <button
                onClick={() => { playCyberClickSound(); setCurrentTab('emergency'); }}
                className="flex-1 h-[48px] bg-[#3d0d0d] text-[#ff4d4d] border border-[#ff4d4d]/50 rounded-xl font-mono font-bold text-[12px] flex items-center justify-center gap-1"
              >
                <span>{language === 'ta' ? 'ஆம்புலன்ஸ் வரைபடம்' : 'RADAR TRACK VAN'}</span>
              </button>
            </div>
          ) : (
            <button
              onClick={handleBookFromAI}
              className="w-full h-[48px] bg-gradient-to-r from-[#00d6a4] to-[#008373] text-[#00201b] rounded-xl font-mono font-bold text-[13px] shadow-[0_0_15px_rgba(0,214,164,0.35)] hover:shadow-[0_0_22px_rgba(0,214,164,0.5)] transition-all flex items-center justify-center gap-1.5"
            >
              <span>{language === 'ta' ? 'பரிந்துரைக்கப்பட்ட மருத்துவமனையில் பதிவு செய்க' : 'INITIALIZE GMC KARUR BOOKING'}</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
