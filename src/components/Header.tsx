import {
  CalendarDays,
  Cloud,
  CloudOff,
  Compass,
  HardDrive,
  History,
  Moon,
  RefreshCw,
  Sun,
  UserRound,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import type { AuthUser, SyncStatus, TabId, ThemeMode } from '../types';

interface HeaderProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  streak: number;
  syncStatus: SyncStatus;
  user: AuthUser | null;
  onOpenAuth: () => void;
}

const NAV_ITEMS: { id: TabId; label: string; icon: typeof Zap }[] = [
  { id: 'today', label: 'Today', icon: Zap },
  { id: 'week', label: 'Week', icon: CalendarDays },
  { id: 'log', label: 'Log', icon: History },
  { id: 'plan', label: 'Plan', icon: Compass },
];

export function Header({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  streak,
  syncStatus,
  user,
  onOpenAuth,
}: HeaderProps) {
  const statusMeta =
    syncStatus === 'synced'
      ? { label: 'Synced', color: 'var(--emerald)', bg: 'var(--emerald-soft)', Icon: Cloud }
      : syncStatus === 'syncing'
      ? { label: 'Syncing', color: 'var(--accent-light)', bg: 'var(--accent-glow)', Icon: RefreshCw }
      : syncStatus === 'offline'
      ? { label: 'Offline', color: 'var(--amber)', bg: 'var(--amber-soft)', Icon: CloudOff }
      : { label: 'Local', color: 'var(--muted)', bg: 'var(--elevated)', Icon: HardDrive };

  const StatusIcon = statusMeta.Icon;

  return (
    <header
      className="qf-glass safe-pt sticky top-0 z-40 border-b"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4 md:h-16 md:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onSelectTab('today')}
          className="flex min-h-[44px] shrink-0 items-center gap-2 text-left focus:outline-none sm:gap-2.5"
          aria-label="Quickfire Home"
        >
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-md"
            style={{ background: 'var(--accent-grad)' }}
          >
            <Zap className="h-5 w-5 fill-white" />
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[15px] font-bold tracking-tight md:text-base">
              Quickfire
            </div>
            <div className="hidden text-[11px] font-medium sm:block" style={{ color: 'var(--muted)' }}>
              15-Min Trainer
            </div>
          </div>
        </button>

        {/* Desktop / Tablet Top Nav (>= 768px) */}
        <nav
          className="hidden items-center gap-1 rounded-2xl p-1 md:flex"
          style={{ backgroundColor: 'var(--elevated)', border: '1px solid var(--border)' }}
          aria-label="Primary Navigation"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className="flex min-h-[38px] items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all"
                style={
                  active
                    ? {
                        background: 'var(--accent-grad)',
                        color: '#FFFFFF',
                        boxShadow: '0 4px 12px rgba(16, 161, 203, 0.28)',
                      }
                    : { color: 'var(--muted)' }
                }
                aria-current={active ? 'page' : undefined}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Compact Sync Status Pill / Account Trigger */}
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-bold transition hover:opacity-90"
            style={{
              backgroundColor: statusMeta.bg,
              borderColor: 'var(--border)',
              color: statusMeta.color,
            }}
            aria-label={user ? `Account (${statusMeta.label})` : 'Sign in for cloud sync'}
            title={user ? `${user.email} · ${statusMeta.label}` : 'Sign in or create account'}
          >
            <StatusIcon className={`h-3.5 w-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
            <span>{statusMeta.label}</span>
            {user && <UserRound className="hidden h-3 w-3 opacity-80 sm:inline" />}
          </button>

          {streak > 0 && (
            <button
              type="button"
              onClick={() => onSelectTab('log')}
              className="tabular-nums hidden min-h-[36px] items-center gap-1 rounded-full px-2.5 text-xs font-bold transition hover:opacity-90 sm:inline-flex"
              style={{
                backgroundColor: 'var(--emerald-soft)',
                color: 'var(--emerald)',
              }}
              title="Current streak"
            >
              <span>🔥</span>
              <span>{streak}d</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleSound}
            className="flex h-10 w-10 items-center justify-center rounded-xl transition hover:opacity-90"
            style={{
              backgroundColor: 'var(--elevated)',
              border: '1px solid var(--border)',
              color: soundEnabled ? 'var(--accent-light)' : 'var(--muted)',
            }}
            aria-label={soundEnabled ? 'Mute chimes' : 'Enable chimes'}
            title={soundEnabled ? 'Chimes On' : 'Chimes Muted'}
          >
            {soundEnabled ? <Volume2 className="h-[18px] w-[18px]" /> : <VolumeX className="h-[18px] w-[18px]" />}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-xl transition hover:opacity-90"
            style={{
              backgroundColor: 'var(--elevated)',
              border: '1px solid var(--border)',
              color: theme === 'dark' ? '#FFD166' : 'var(--accent)',
            }}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
        </div>
      </div>
    </header>
  );
}
