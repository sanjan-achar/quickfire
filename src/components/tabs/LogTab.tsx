import {
  Activity,
  Cloud,
  CloudOff,
  Download,
  Flame,
  Footprints,
  HardDrive,
  RefreshCw,
  Scale,
  Trash2,
  Trophy,
  Upload,
  UserRound,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { LEVELS } from '../../data/workouts';
import type { AuthUser, DailyMetricEntry, RpeRating, SyncStatus, WorkoutLogEntry } from '../../types';
import { build28DayHeatmap, calculateStreaks, formatShortDate, formatTimerMMSS, toDateISO } from '../../utils/date';
import { Sparkline } from '../Sparkline';

interface LogTabProps {
  startDay: number;
  history: WorkoutLogEntry[];
  metrics: Record<string, DailyMetricEntry>;
  onSaveDailyMetric: (dateISO: string, patch: { steps?: number; weightKg?: number }) => void;
  onDeleteEntry: (id: string) => void;
  onRequestClearAll: () => void;
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
  user: AuthUser | null;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  onOpenAuth: () => void;
}

const STEP_GOAL = 10000;

export function LogTab({
  startDay,
  history,
  metrics,
  onSaveDailyMetric,
  onDeleteEntry,
  onRequestClearAll,
  onExportJSON,
  onImportJSON,
  user,
  syncStatus,
  lastSyncedAt,
  onOpenAuth,
}: LogTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const todayISO = toDateISO();
  const todayMetric = metrics[todayISO];

  const [stepsInput, setStepsInput] = useState(todayMetric?.steps?.toString() ?? '');
  const [weightInput, setWeightInput] = useState(todayMetric?.weightKg?.toString() ?? '');
  const [rpeFilter, setRpeFilter] = useState<'All' | RpeRating>('All');

  useEffect(() => {
    if (todayMetric?.steps !== undefined) {
      setStepsInput(String(todayMetric.steps));
    }
  }, [todayMetric?.steps]);

  useEffect(() => {
    if (todayMetric?.weightKg !== undefined) {
      setWeightInput(String(todayMetric.weightKg));
    }
  }, [todayMetric?.weightKg]);

  const streaks = useMemo(() => calculateStreaks(history, startDay), [history, startDay]);
  const heatmap = useMemo(() => build28DayHeatmap(history), [history]);

  const weightPoints = useMemo(() => {
    return Object.values(metrics)
      .filter((m): m is DailyMetricEntry & { weightKg: number } => typeof m.weightKg === 'number' && m.weightKg > 0)
      .sort((a, b) => a.dateISO.localeCompare(b.dateISO))
      .slice(-14)
      .map((m) => ({ dateISO: m.dateISO, weightKg: m.weightKg }));
  }, [metrics]);

  const currentSteps = todayMetric?.steps ?? 0;
  const stepsPct = Math.min(100, Math.round((currentSteps / STEP_GOAL) * 100));

  const filteredHistory = useMemo(() => {
    if (rpeFilter === 'All') return history;
    return history.filter((h) => h.rpe === rpeFilter);
  }, [history, rpeFilter]);

  const handleSaveSteps = () => {
    const val = Math.max(0, Math.min(100000, Math.round(Number(stepsInput) || 0)));
    onSaveDailyMetric(todayISO, { steps: val });
  };

  const handleSaveWeight = () => {
    const val = Number(weightInput);
    if (!Number.isFinite(val) || val <= 0 || val > 400) return;
    onSaveDailyMetric(todayISO, { weightKg: Math.round(val * 10) / 10 });
  };

  return (
    <div className="animate-fade-up space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Progress &amp; Log</h1>
          <p className="mt-0.5 text-xs sm:text-sm" style={{ color: 'var(--muted)' }}>
            Streaks, 28-day consistency, daily metrics, and local backups.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAuth}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition hover:opacity-90"
          style={{
            backgroundColor:
              syncStatus === 'synced'
                ? 'var(--emerald-soft)'
                : syncStatus === 'syncing'
                ? 'var(--accent-glow)'
                : syncStatus === 'offline'
                ? 'var(--amber-soft)'
                : 'var(--elevated)',
            borderColor: 'var(--border)',
            color:
              syncStatus === 'synced'
                ? 'var(--emerald)'
                : syncStatus === 'syncing'
                ? 'var(--accent-light)'
                : syncStatus === 'offline'
                ? 'var(--amber)'
                : 'var(--text-secondary)',
          }}
        >
          {syncStatus === 'synced' ? (
            <Cloud className="h-3.5 w-3.5" />
          ) : syncStatus === 'syncing' ? (
            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
          ) : syncStatus === 'offline' ? (
            <CloudOff className="h-3.5 w-3.5" />
          ) : (
            <HardDrive className="h-3.5 w-3.5" />
          )}
          <span className="max-w-[200px] truncate">
            {user
              ? `${user.name || user.email} · ${syncStatus === 'synced' ? 'Synced' : syncStatus === 'syncing' ? 'Syncing' : 'Offline'}`
              : 'Local Only · Sign In to Sync'}
          </span>
          <UserRound className="h-3.5 w-3.5 opacity-80" />
        </button>
      </div>

      {/* Cloud Account Card (quick access inside Log tab) */}
      {!user ? (
        <section
          className="qf-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
          style={{ borderColor: 'rgba(16, 161, 203, 0.30)' }}
        >
          <div>
            <h2 className="text-sm font-bold">Cloud Sync with Cloudflare D1</h2>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              Sign in or create an account to back up your streaks, workouts, and metrics across devices. Your existing local logs migrate automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAuth}
            className="qf-btn-primary inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold"
          >
            <Cloud className="h-4 w-4" />
            <span>Sign In / Create Account</span>
          </button>
        </section>
      ) : lastSyncedAt ? (
        <div className="px-0.5 text-[11px]" style={{ color: 'var(--muted)' }}>
          Last cloud backup:{' '}
          <span className="tabular-nums font-medium">
            {new Date(lastSyncedAt).toLocaleString(undefined, {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            })}
          </span>
        </div>
      ) : null}

      {/* Stat counters row */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="qf-card p-3.5 sm:p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: 'var(--muted)' }}>
            <Flame className="h-3.5 w-3.5" style={{ color: 'var(--emerald)' }} />
            <span>Current</span>
          </div>
          <div className="tabular-nums mt-1 text-2xl font-extrabold sm:text-3xl" style={{ color: 'var(--emerald)' }}>
            {streaks.current}
            <span className="ml-1 text-xs font-semibold opacity-75">
              {streaks.current === 1 ? 'day' : 'days'}
            </span>
          </div>
        </div>

        <div className="qf-card p-3.5 sm:p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: 'var(--muted)' }}>
            <Trophy className="h-3.5 w-3.5" style={{ color: 'var(--amber)' }} />
            <span>Best</span>
          </div>
          <div className="tabular-nums mt-1 text-2xl font-extrabold sm:text-3xl" style={{ color: 'var(--amber)' }}>
            {streaks.best}
            <span className="ml-1 text-xs font-semibold opacity-75">
              {streaks.best === 1 ? 'day' : 'days'}
            </span>
          </div>
        </div>

        <div className="qf-card p-3.5 sm:p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: 'var(--muted)' }}>
            <Activity className="h-3.5 w-3.5" style={{ color: 'var(--accent-light)' }} />
            <span>Sessions</span>
          </div>
          <div className="tabular-nums mt-1 text-2xl font-extrabold sm:text-3xl">
            {streaks.totalSessions}
          </div>
        </div>
      </div>

      {/* Desktop 2-col grid for Heatmap + Daily Metrics */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 28-Day Activity Heatmap */}
        <section className="qf-card p-4 sm:p-5 lg:col-span-5" aria-label="28-Day Activity Heatmap">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold sm:text-base">28-Day Activity</h2>
              <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                Last 4 weeks of Quickfire completions
              </p>
            </div>
            <span className="tabular-nums text-xs font-bold" style={{ color: 'var(--emerald)' }}>
              {heatmap.filter((c) => c.sessions > 0).length}/28 days
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {heatmap.map((cell) => {
              const intensity =
                cell.sessions === 0 ? 0 : cell.sessions === 1 ? 1 : 2;
              const bg =
                intensity === 0
                  ? 'var(--heat-0)'
                  : intensity === 1
                  ? 'var(--accent)'
                  : 'var(--emerald)';
              return (
                <div
                  key={cell.dateISO}
                  title={`${cell.label}: ${cell.sessions} session${cell.sessions === 1 ? '' : 's'}${cell.totalMinutes ? ` (${cell.totalMinutes} min)` : ''}`}
                  className="tabular-nums flex aspect-square items-center justify-center rounded-lg text-[10px] font-bold transition-transform hover:scale-105"
                  style={{
                    backgroundColor: bg,
                    color: intensity === 0 ? 'var(--muted)' : '#FFFFFF',
                    outline: cell.isToday ? '2px solid var(--text)' : 'none',
                    outlineOffset: '1px',
                  }}
                >
                  {cell.dayNum}
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-end gap-3 text-[10px]" style={{ color: 'var(--muted)' }}>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: 'var(--heat-0)' }} /> Rest
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: 'var(--accent)' }} /> 1 session
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: 'var(--emerald)' }} /> 2+
            </span>
          </div>
        </section>

        {/* Daily Metrics Card (Steps + Weight Sparkline) */}
        <section className="qf-card p-4 sm:p-5 lg:col-span-7" aria-label="Daily Metrics">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold sm:text-base">Daily Metrics</h2>
              <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                Today ({formatShortDate(todayISO)}) · Saved locally
              </p>
            </div>
          </div>

          {/* Steps Logger */}
          <div className="mb-5">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Footprints className="h-3.5 w-3.5" style={{ color: 'var(--emerald)' }} />
                Daily Steps
              </span>
              <span className="tabular-nums font-bold" style={{ color: currentSteps >= STEP_GOAL ? 'var(--emerald)' : 'var(--muted)' }}>
                {currentSteps.toLocaleString()} / {STEP_GOAL.toLocaleString()} ({stepsPct}%)
              </span>
            </div>
            <div className="mb-2.5 h-2.5 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--elevated)' }}>
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${stepsPct}%`,
                  background: currentSteps >= STEP_GOAL ? 'var(--emerald)' : 'var(--accent-grad)',
                }}
              />
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={100000}
                placeholder="e.g. 8500"
                value={stepsInput}
                onChange={(e) => setStepsInput(e.target.value)}
                className="qf-input tabular-nums flex-1"
                aria-label="Daily steps"
              />
              <button
                type="button"
                onClick={handleSaveSteps}
                className="qf-btn-primary min-h-[44px] shrink-0 rounded-xl px-4 text-xs font-bold"
              >
                Save Steps
              </button>
            </div>
          </div>

          {/* Weight Logger + Sparkline */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Scale className="h-3.5 w-3.5" style={{ color: 'var(--accent-light)' }} />
                Body Weight (kg)
              </span>
              {todayMetric?.weightKg && (
                <span className="tabular-nums font-bold" style={{ color: 'var(--accent-light)' }}>
                  Today: {todayMetric.weightKg.toFixed(1)} kg
                </span>
              )}
            </div>
            <div className="mb-3 flex gap-2">
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                min={20}
                max={350}
                placeholder="e.g. 74.5"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="qf-input tabular-nums flex-1"
                aria-label="Body weight in kilograms"
              />
              <button
                type="button"
                onClick={handleSaveWeight}
                className="min-h-[44px] shrink-0 rounded-xl border px-4 text-xs font-bold transition hover:opacity-90"
                style={{
                  backgroundColor: 'var(--elevated)',
                  borderColor: 'var(--border-strong)',
                }}
              >
                Log Weight
              </button>
            </div>
            <Sparkline points={weightPoints} />
          </div>
        </section>
      </div>

      {/* Data Backup Bar */}
      <section className="qf-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold">Data Backup</h2>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>
            Export your entire Quickfire history, metrics, and settings as JSON.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <button
            type="button"
            onClick={onExportJSON}
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-4 text-xs font-bold transition hover:opacity-90"
            style={{ backgroundColor: 'var(--elevated)', borderColor: 'var(--border-strong)' }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-4 text-xs font-bold transition hover:opacity-90"
            style={{
              backgroundColor: 'var(--accent-glow)',
              borderColor: 'var(--accent)',
              color: 'var(--accent-light)',
            }}
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onImportJSON(file);
                e.target.value = '';
              }
            }}
          />
        </div>
      </section>

      {/* Workout History List */}
      <section className="qf-card overflow-hidden" aria-label="Workout History">
        <div
          className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between"
          style={{ borderColor: 'var(--border)' }}
        >
          <div>
            <h2 className="text-sm font-bold sm:text-base">Workout History</h2>
            <p className="tabular-nums text-[11px]" style={{ color: 'var(--muted)' }}>
              {filteredHistory.length} session{filteredHistory.length === 1 ? '' : 's'} shown
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Easy', 'Solid', 'Tough'] as const).map((filter) => {
              const active = rpeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setRpeFilter(filter)}
                  className="min-h-[34px] rounded-lg px-2.5 text-[11px] font-semibold transition"
                  style={
                    active
                      ? { background: 'var(--accent-grad)', color: '#FFFFFF' }
                      : { backgroundColor: 'var(--elevated)', color: 'var(--muted)' }
                  }
                >
                  {filter}
                </button>
              );
            })}

            {history.length > 0 && (
              <button
                type="button"
                onClick={onRequestClearAll}
                className="ml-1 inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold transition hover:opacity-90"
                style={{ backgroundColor: 'var(--coral-soft)', color: 'var(--coral)' }}
              >
                <Trash2 className="h-3 w-3" />
                <span>Clear All</span>
              </button>
            )}
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="px-4 py-10 text-center text-xs" style={{ color: 'var(--muted)' }}>
            {history.length === 0
              ? 'No sessions logged yet. Finish a workout on the Today tab to start your streak!'
              : `No "${rpeFilter}" sessions yet.`}
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {filteredHistory.map((entry) => {
              const rpeColor =
                entry.rpe === 'Easy'
                  ? 'var(--emerald)'
                  : entry.rpe === 'Tough'
                  ? 'var(--amber)'
                  : 'var(--accent-light)';
              const rpeBg =
                entry.rpe === 'Easy'
                  ? 'var(--emerald-soft)'
                  : entry.rpe === 'Tough'
                  ? 'var(--amber-soft)'
                  : 'var(--accent-glow)';

              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-sm font-semibold">{entry.workoutTitle}</span>
                      <span
                        className="rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                        style={{ backgroundColor: rpeBg, color: rpeColor }}
                      >
                        {entry.rpe}
                      </span>
                      {entry.isMicro && (
                        <span
                          className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                          style={{ backgroundColor: 'var(--elevated)', color: 'var(--muted)' }}
                        >
                          Micro
                        </span>
                      )}
                    </div>
                    <div className="tabular-nums mt-0.5 text-[11px]" style={{ color: 'var(--muted)' }}>
                      {formatShortDate(entry.dateISO)} · Lv {entry.level} ({LEVELS[entry.level].label}) ·{' '}
                      {formatTimerMMSS(entry.durationSecs)} · {entry.setsCompleted} set{entry.setsCompleted === 1 ? '' : 's'} · ~{entry.estimatedCalories} kcal
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition hover:opacity-90"
                    style={{ backgroundColor: 'var(--elevated)', color: 'var(--coral)' }}
                    aria-label={`Delete ${entry.workoutTitle} session`}
                    title="Delete session"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
