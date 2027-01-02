import React from 'react';
import { ChevronRight, LucideIcon } from 'lucide-react';

interface ListRowProps {
  icon?: LucideIcon;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Sits at the end of the row in place of the arrow */
  rightElement?: React.ReactNode;
  onClick?: () => void;
  destructive?: boolean;
}

/** One line in a ListGroup. It is a button, with an arrow, only when it opens something. */
export const ListRow: React.FC<ListRowProps> = ({ icon: Icon, title, subtitle, rightElement, onClick, destructive }) => {
  const content = (
    <>
      {Icon && <Icon className={`h-[22px] w-[22px] flex-none ${destructive ? 'text-late' : 'text-link'}`} strokeWidth={1.9} />}
      <span className="min-w-0 flex-1">
        <b className={`block text-body font-semibold leading-snug ${destructive ? 'text-late' : 'text-ink'}`}>{title}</b>
        {subtitle && <span className="block text-small text-muted text-balance">{subtitle}</span>}
      </span>
      {rightElement ?? (onClick && <ChevronRight className="h-5 w-5 flex-none text-faint" strokeWidth={2} />)}
    </>
  );
  const layout = 'flex min-h-[60px] w-full items-center gap-3.5 px-4 py-3 text-left';

  return onClick ? (
    <button type="button" onClick={onClick} className={`${layout} transition-colors hover:bg-fill-strong/50 active:bg-fill-strong`}>
      {content}
    </button>
  ) : (
    <div className={layout}>{content}</div>
  );
};

export const ListGroup: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section>
    <h2 className="mb-2.5 text-title font-bold text-ink">{title}</h2>
    <div className="divide-y divide-line overflow-hidden rounded-[20px] bg-fill">{children}</div>
  </section>
);
