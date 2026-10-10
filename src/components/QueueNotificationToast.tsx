import React from 'react';
import { useApp } from '../context/AppContext';
import { playCyberClickSound } from '../utils/audio';

export const QueueNotificationToast: React.FC = () => {
  const { queueToast, dismissQueueToast, setCurrentTab, language } = useApp();

  if (!queueToast) return null;

  const isYourTurn = queueToast.type === 'turn';

  const handleAction = () => {
    playCyberClickSound();
    setCurrentTab('visits');
    dismissQueueToast();
  };

  return (
    <div className="fixed top-18 left-0 right-0 z-50 px-4 max-w-[420px] mx-auto pointer-events-auto animate-bounce">
      <div className={`p-4 rounded-2xl flex items-center justify-between gap-3 shadow-[0_10px_35px_rgba(0,0,0,0.85)] border font-mono ${
        isYourTurn
          ? 'bg-gradient-to-r from-[#00d6a4] to-[#008373] text-[#00201b] border-[#00d6a4] shadow-[0_0_30px_rgba(0,214,164,0.7)]'
          : 'bg-[#0e1614]/95 backdrop-blur-xl text-[#edf5f2] border-[#00d6a4]/50 shadow-[0_0_20px_rgba(0,214,164,0.3)]'
      }`}>
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-[20px] ${
            isYourTurn ? 'bg-[#00201b] text-[#00d6a4]' : 'bg-[#173832] text-[#00d6a4]'
          }`}>
            <span className="material-symbols-outlined text-[24px]">
              {isYourTurn ? 'notifications_active' : 'campaign'}
            </span>
          </div>

          <div className="min-w-0">
            <span className={`text-[10px] font-extrabold uppercase tracking-wider block ${
              isYourTurn ? 'text-[#00201b]/80' : 'text-[#00d6a4]'
            }`}>
              {isYourTurn ? '🚨 ALERT: YOUR TURN NOW!' : 'LIVE OPD DISPATCH'}
            </span>
            <p className="text-[12px] font-bold truncate">
              {language === 'ta' ? queueToast.messageTa : queueToast.message}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleAction}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
              isYourTurn
                ? 'bg-[#00201b] text-[#00d6a4] shadow-sm hover:scale-105'
                : 'bg-[#00d6a4] text-[#00201b] hover:bg-[#83f6e0]'
            }`}
          >
            {isYourTurn ? (language === 'ta' ? 'பாஸ் திறக்க' : 'VIEW PASS') : (language === 'ta' ? 'நிலை' : 'TRACK')}
          </button>
          
          <button
            onClick={dismissQueueToast}
            className={`p-1 rounded-md transition-colors ${
              isYourTurn ? 'text-[#00201b]/60 hover:text-[#00201b]' : 'text-[#a0b5ae] hover:text-white'
            }`}
            title="Dismiss"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      </div>
    </div>
  );
};
