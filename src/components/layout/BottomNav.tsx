import React from 'react';
import { Home, Plus, User } from 'lucide-react';
import { ActivePage } from '../../types/settings';

interface BottomNavProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  onAddClick: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activePage,
  onNavigate,
  onAddClick,
}) => {
  const isHome = activePage === 'home';
  const isAdd = activePage === 'form';
  const isProfile = activePage === 'profile' || activePage === 'sub';

  return (
    <>
    {/* Fades the page out behind the bar, so list text never shows through or beside it */}
    <div
      aria-hidden="true"
      className="fixed inset-x-0 bottom-0 z-30 mx-auto h-32 w-full max-w-[440px] pointer-events-none bg-gradient-to-t from-[#F4F3F0] from-65% to-transparent dark:from-[#0D111E]"
    />
    <div className="fixed bottom-5 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 w-full max-w-[440px] px-6 pointer-events-none flex justify-center">
      {/* Floating Pill Container matching Warm Lamp Light design: background #1B2137, border rgba(255,255,255,.1), active button #B4C2FF */}
      <nav
        role="navigation"
        aria-label="Bottom Navigation"
        className="pointer-events-auto relative flex items-center justify-between gap-3 px-3 py-2 rounded-[36px] bg-white/95 dark:bg-[#1B2137] backdrop-blur-2xl border border-white/90 dark:border-white/10 shadow-[0_16px_40px_rgba(35,28,20,0.12),0_4px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
      >
        {/* 1. Home Button */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          title="Home"
          aria-label="Home"
          className="relative flex h-12 w-12 items-center justify-center rounded-full transition-all duration-200 cursor-pointer active:scale-95"
        >
          {isHome ? (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1F2A44] dark:bg-[#B4C2FF] text-white dark:text-[#0D111E] shadow-[0_4px_14px_rgba(31,42,68,0.35)] dark:shadow-[0_4px_14px_rgba(180,194,255,0.3)] transition-transform duration-200">
              <Home className="h-[21px] w-[21px]" strokeWidth={2.4} />
            </div>
          ) : (
            <div className="flex h-10 w-10 items-center justify-center text-slate-500 hover:text-[#1F2A44] dark:text-[#C9D0E8] dark:hover:text-white transition-colors">
              <Home className="h-[21px] w-[21px]" strokeWidth={2} />
            </div>
          )}
        </button>

        {/* 2. Add Appliance Button (Highlighted when on 'form' page) */}
        <button
          type="button"
          onClick={onAddClick}
          title="Add appliance"
          aria-label="Add appliance"
          className="relative flex h-12 w-12 items-center justify-center rounded-full transition-all duration-200 cursor-pointer active:scale-95"
        >
          {isAdd ? (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1F2A44] dark:bg-[#B4C2FF] text-white dark:text-[#0D111E] shadow-[0_4px_14px_rgba(31,42,68,0.35)] dark:shadow-[0_4px_14px_rgba(180,194,255,0.3)] transition-transform duration-200">
              <Plus className="h-[24px] w-[24px]" strokeWidth={2.6} />
            </div>
          ) : (
            <div className="flex h-10 w-10 items-center justify-center text-slate-500 hover:text-[#1F2A44] dark:text-[#C9D0E8] dark:hover:text-white transition-colors">
              <Plus className="h-[24px] w-[24px]" strokeWidth={2.2} />
            </div>
          )}
        </button>

        {/* 3. Profile / Settings Button */}
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          title="Profile"
          aria-label="Profile"
          className="relative flex h-12 w-12 items-center justify-center rounded-full transition-all duration-200 cursor-pointer active:scale-95"
        >
          {isProfile ? (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1F2A44] dark:bg-[#B4C2FF] text-white dark:text-[#0D111E] shadow-[0_4px_14px_rgba(31,42,68,0.35)] dark:shadow-[0_4px_14px_rgba(180,194,255,0.3)] transition-transform duration-200">
              <User className="h-[21px] w-[21px]" strokeWidth={2.4} />
            </div>
          ) : (
            <div className="flex h-10 w-10 items-center justify-center text-slate-500 hover:text-[#1F2A44] dark:text-[#C9D0E8] dark:hover:text-white transition-colors">
              <User className="h-[21px] w-[21px]" strokeWidth={2} />
            </div>
          )}
        </button>
      </nav>
    </div>
    </>
  );
};
