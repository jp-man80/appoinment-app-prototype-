import React from 'react';
import { useApp } from '../context/AppContext';
import { Language } from '../types';
import { playCyberClickSound } from '../utils/audio';

interface LanguageSwitcherProps {
  variant?: 'pill' | 'expanded' | 'segmented';
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ 
  variant = 'pill',
  className = '' 
}) => {
  const { language, setLanguage } = useApp();

  const handleSelectLanguage = (newLang: Language) => {
    if (newLang !== language) {
      playCyberClickSound();
      setLanguage(newLang);
    }
  };

  if (variant === 'segmented') {
    return (
      <div 
        role="radiogroup" 
        aria-label="Select language" 
        className={`inline-flex p-1 rounded-xl bg-[#0e1614] border border-[#00d6a4]/30 shadow-inner ${className}`}
      >
        <button
          type="button"
          role="radio"
          aria-checked={language === 'en'}
          onClick={() => handleSelectLanguage('en')}
          className={`px-3 py-1.5 rounded-lg text-[13px] font-bold font-mono transition-all ${
            language === 'en'
              ? 'bg-[#00d6a4] text-[#00201b] shadow-[0_0_12px_rgba(0,214,164,0.4)]'
              : 'text-[#a0b5ae] hover:text-[#edf5f2]'
          }`}
        >
          English
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={language === 'ta'}
          onClick={() => handleSelectLanguage('ta')}
          className={`px-3 py-1.5 rounded-lg text-[13px] font-bold font-mono transition-all ${
            language === 'ta'
              ? 'bg-[#00d6a4] text-[#00201b] shadow-[0_0_12px_rgba(0,214,164,0.4)]'
              : 'text-[#a0b5ae] hover:text-[#edf5f2]'
          }`}
        >
          தமிழ்
        </button>
      </div>
    );
  }

  // Futuristic header pill: [EN | தமிழ்] with luminous neon active state
  return (
    <div 
      className={`inline-flex items-center rounded-full bg-[#111a18]/90 border border-[#00d6a4]/30 p-0.5 shadow-sm transition-all hover:border-[#00d6a4]/70 ${className}`}
      role="radiogroup"
      aria-label="Language selection: English or Tamil"
    >
      <button
        type="button"
        role="radio"
        aria-checked={language === 'en'}
        onClick={() => handleSelectLanguage('en')}
        title="Switch to English"
        className={`px-2.5 py-0.5 text-[11px] font-extrabold font-mono rounded-full transition-all flex items-center gap-1 ${
          language === 'en'
            ? 'bg-[#00d6a4] text-[#00201b] shadow-[0_0_10px_rgba(0,214,164,0.5)]'
            : 'text-[#a0b5ae] hover:text-white'
        }`}
      >
        <span>EN</span>
      </button>

      <span className="text-[#283d37] select-none text-[10px] px-0.5 font-mono">/</span>

      <button
        type="button"
        role="radio"
        aria-checked={language === 'ta'}
        onClick={() => handleSelectLanguage('ta')}
        title="தமிழுக்கு மாறவும் (Switch to Tamil)"
        className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full transition-all flex items-center gap-1 ${
          language === 'ta'
            ? 'bg-[#00d6a4] text-[#00201b] shadow-[0_0_10px_rgba(0,214,164,0.5)]'
            : 'text-[#a0b5ae] hover:text-white'
        }`}
      >
        <span>தமிழ்</span>
      </button>
    </div>
  );
};
