import React from 'react';
import { Home, Plus, User, LucideIcon } from 'lucide-react';
import { ActivePage } from '../../types/settings';

interface BottomNavProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  onAddClick: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activePage, onNavigate, onAddClick }) => {
  const renderTab = (page: ActivePage, label: string, Icon: LucideIcon) => {
    const isActive = activePage === page;
    return (
      <button
        type="button"
        onClick={() => onNavigate(page)}
        aria-label={label}
        aria-current={isActive ? 'page' : undefined}
        className={`flex h-16 flex-col items-center justify-center gap-1 text-caption font-semibold transition-colors ${
          isActive ? 'text-ink' : 'text-muted hover:text-ink'
        }`}
      >
        <Icon className="h-6 w-6" strokeWidth={isActive ? 2.4 : 1.8} />
        {label}
      </button>
    );
  };

  return (
    <nav
      aria-label="Bottom Navigation"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto grid w-full max-w-[440px] grid-cols-3 border-t border-line bg-raised px-4 pb-[env(safe-area-inset-bottom,0px)]"
    >
      {renderTab('home', 'Home', Home)}
      <div className="relative flex justify-center">
        <button
          type="button"
          onClick={onAddClick}
          aria-label="Add appliance"
          className="absolute -top-5 flex h-16 w-16 items-center justify-center rounded-full border-[5px] border-raised bg-action text-on-action transition-transform active:scale-95"
        >
          <Plus className="h-7 w-7" strokeWidth={2.4} />
        </button>
      </div>
      {renderTab('profile', 'Profile', User)}
    </nav>
  );
};
