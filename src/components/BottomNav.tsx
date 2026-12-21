import { CalendarDays, Compass, History, Zap } from 'lucide-react';
import type { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const ITEMS: { id: TabId; label: string; icon: typeof Zap }[] = [
  { id: 'today', label: 'Today', icon: Zap },
  { id: 'week', label: 'Week', icon: CalendarDays },
  { id: 'log', label: 'Log', icon: History },
  { id: 'plan', label: 'Plan', icon: Compass },
];

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      className="qf-glass safe-pb fixed inset-x-0 bottom-0 z-40 border-t md:hidden"
      style={{ borderColor: 'var(--border)' }}
      aria-label="Bottom Navigation"
    >
      <div className="grid h-16 grid-cols-4 items-center px-1">
        {ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className="relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl transition-colors"
              style={{ color: active ? 'var(--accent)' : 'var(--muted)' }}
              aria-current={active ? 'page' : undefined}
            >
              {active && (
                <span
                  className="absolute top-1 h-1 w-8 rounded-full"
                  style={{ background: 'var(--accent-grad)' }}
                />
              )}
              <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 2} />
              <span className="text-[11px] font-semibold leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
