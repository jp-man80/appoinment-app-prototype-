import React from 'react';
import { useApp } from '../context/AppContext';
import { TabType } from '../types';
import { playCyberClickSound } from '../utils/audio';

export const BottomNav: React.FC = () => {
  const { currentTab, setCurrentTab, activeToken, t } = useApp();

  const navItems: { tab: TabType; label: string; icon: string; badge?: number }[] = [
    { tab: 'home', label: t.home, icon: 'home' },
    { tab: 'visits', label: t.visits, icon: 'calendar_today', badge: activeToken ? 1 : undefined },
    { tab: 'ai-help', label: t.aiHelp, icon: 'smart_toy' },
    { tab: 'profile', label: t.profile, icon: 'person' },
  ];

  const handleTabClick = (tab: TabType) => {
    playCyberClickSound();
    setCurrentTab(tab);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 max-w-[420px] mx-auto pb-[env(safe-area-inset-bottom,0px)] bg-[#0a0f0e]/90 backdrop-blur-2xl border-t border-[#00d6a4]/25 shadow-[0_-4px_25px_rgba(0,0,0,0.8)]">
      <div className="flex justify-around items-center h-18 px-2">
        {navItems.map(item => {
          const isActive = currentTab === item.tab || 
            (item.tab === 'home' && (currentTab === 'hospital-detail' || currentTab === 'booking'));

          return (
            <button
              key={item.tab}
              onClick={() => handleTabClick(item.tab)}
              className={`flex flex-col items-center justify-center gap-1 w-16 h-14 transition-all rounded-xl relative ${
                isActive
                  ? 'text-[#00d6a4] bg-[#00d6a4]/10 font-bold shadow-[0_0_15px_rgba(0,214,164,0.15)] border border-[#00d6a4]/30'
                  : 'text-[#a0b5ae] hover:text-[#00d6a4]'
              }`}
            >
              <div className="relative">
                <span className={`material-symbols-outlined text-[22px] ${isActive ? 'fill-icon' : ''}`}>
                  {item.icon}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1 -right-2 bg-[#00d6a4] text-[#00201b] text-[9px] font-mono font-black w-4 h-4 rounded-full flex items-center justify-center shadow-[0_0_8px_rgba(0,214,164,0.8)] animate-pulse">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-mono leading-none tracking-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
