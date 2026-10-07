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
  const isProfile = activePage === 'profile' || activePage === 'sub';

  return (
    <nav
      className="fixed bottom-0 left-1/2 z-40 flex w-full max-w-[440px] -translate-x-1/2 items-center justify-around border-t sm:border-x px-3 pt-2.5 pb-[calc(14px+env(safe-area-inset-bottom,0px))]"
      style={{
        backgroundColor: 'var(--sf)',
        borderColor: 'var(--bd)',
      }}
    >
      <button
        onClick={() => onNavigate('home')}
        className="flex flex-1 flex-col items-center gap-1 text-[10px] font-semibold transition-colors"
        style={{ color: isHome ? 'var(--ink)' : 'var(--t3)' }}
      >
        <Home className="h-[21px] w-[21px]" strokeWidth={isHome ? 2.5 : 2} />
        <span>Home</span>
      </button>

      <button
        onClick={onAddClick}
        aria-label="Add appliance"
        className="relative -mt-7 flex h-14 w-14 flex-none items-center justify-center rounded-full text-white transition-transform active:scale-95"
        style={{
          backgroundColor: 'var(--btn)',
          boxShadow: '0 4px 20px rgba(26, 34, 64, 0.3)',
        }}
      >
        <Plus className="h-[26px] w-[26px]" strokeWidth={2.8} />
      </button>

      <button
        onClick={() => onNavigate('profile')}
        className="flex flex-1 flex-col items-center gap-1 text-[10px] font-semibold transition-colors"
        style={{ color: isProfile ? 'var(--ink)' : 'var(--t3)' }}
      >
        <User className="h-[21px] w-[21px]" strokeWidth={isProfile ? 2.5 : 2} />
        <span>Profile</span>
      </button>
    </nav>
  );
};
