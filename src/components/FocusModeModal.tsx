import { Check, Pause, Play, RotateCcw, SkipForward, Smartphone, X } from 'lucide-react';
import type { ResolvedExercise } from '../types';
import type { TimerPhase } from '../hooks/useTimer';
import { formatTimerMMSS } from '../utils/date';

interface FocusModeModalProps {
  open: boolean;
  onClose: () => void;
  workoutTitle: string;
  remainingSecs: number;
  progressRatio: number;
  phase: TimerPhase;
  currentSet: number;
  targetSets: number;
  restRemainingSecs: number;
  isWakeLockActive: boolean;
  exercises: ResolvedExercise[];
  isChecked: (exId: string) => boolean;
  onToggleCheck: (exId: string) => void;
  onStartPause: () => void;
  onNextSet: () => void;
  onSkipRest: () => void;
  onReset: () => void;
}

const FOCUS_RADIUS = 112;
const FOCUS_CIRC = 2 * Math.PI * FOCUS_RADIUS;

export function FocusModeModal({
  open,
  onClose,
  workoutTitle,
  remainingSecs,
  progressRatio,
  phase,
  currentSet,
  targetSets,
  restRemainingSecs,
  isWakeLockActive,
  exercises,
  isChecked,
  onToggleCheck,
  onStartPause,
  onNextSet,
  onSkipRest,
  onReset,
}: FocusModeModalProps) {
  if (!open) return null;

  const isResting = phase === 'rest';
  const isRunning = phase === 'running' || isResting;
  const dashOffset = FOCUS_CIRC * (1 - progressRatio);
  const ringStroke = isResting
    ? 'var(--amber)'
    : phase === 'finished'
    ? 'var(--emerald)'
    : 'url(#qf-focus-grad)';

  // Highlight the first unchecked exercise as the "Active Move"
  const nextExerciseIdx = exercises.findIndex((ex) => !isChecked(ex.id));
  const activeExercise = nextExerciseIdx >= 0 ? exercises[nextExerciseIdx] : exercises[0];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto"
      style={{
        backgroundColor: 'var(--bg)',
        paddingTop: 'max(16px, env(safe-area-inset-top, 16px))',
        paddingBottom: 'max(24px, env(safe-area-inset-bottom, 24px))',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Full-Screen Focus Mode"
    >
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-between gap-6 px-5">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--accent-light)' }}>
                Focus Mode
              </span>
              {isRunning && isWakeLockActive && (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{ backgroundColor: 'var(--emerald-soft)', color: 'var(--emerald)' }}
                >
                  <Smartphone className="h-3 w-3" />
                  Awake
                </span>
              )}
            </div>
            <h2 className="truncate text-lg font-bold">{workoutTitle}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition hover:opacity-90"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            aria-label="Exit Focus Mode"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Giant Timer Ring */}
        <div className="flex flex-col items-center">
          <div className="relative flex h-[270px] w-[270px] items-center justify-center sm:h-[310px] sm:w-[310px]">
            <svg viewBox="0 0 260 260" className="h-full w-full -rotate-90" aria-hidden="true">
              <defs>
                <linearGradient id="qf-focus-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10a1cb" />
                  <stop offset="100%" stopColor="#0b7fa3" />
                </linearGradient>
              </defs>
              <circle
                cx="130"
                cy="130"
                r={FOCUS_RADIUS}
                fill="none"
                stroke="var(--ring-track)"
                strokeWidth="14"
              />
              <circle
                cx="130"
                cy="130"
                r={FOCUS_RADIUS}
                fill="none"
                stroke={ringStroke}
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={FOCUS_CIRC}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 0.35s linear' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                className="text-xs font-bold uppercase tracking-widest"
                style={{ color: isResting ? 'var(--amber)' : 'var(--muted)' }}
              >
                {isResting
                  ? 'Rest Interval'
                  : currentSet === 1
                  ? 'Set 1 · Warm-Up'
                  : currentSet > targetSets
                  ? `Bonus Set ${currentSet}`
                  : `Set ${currentSet} of ${targetSets}`}
              </span>
              <div className="tabular-nums mt-1 text-[58px] font-extrabold leading-none tracking-tight sm:text-[66px]">
                {isResting ? formatTimerMMSS(restRemainingSecs) : formatTimerMMSS(remainingSecs)}
              </div>
              {isResting && (
                <div className="tabular-nums mt-2 text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                  Main timer {formatTimerMMSS(remainingSecs)}
                </div>
              )}
            </div>
          </div>

          {/* Active Exercise Check-Off */}
          {activeExercise && (
            <button
              type="button"
              onClick={() => onToggleCheck(activeExercise.id)}
              className="qf-card mt-5 flex w-full max-w-md items-center justify-between gap-3 p-4 text-left transition active:scale-[0.98]"
              style={{
                borderColor: nextExerciseIdx === -1 ? 'var(--emerald)' : 'var(--accent)',
              }}
            >
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: nextExerciseIdx === -1 ? 'var(--emerald)' : 'var(--accent-light)' }}>
                  {nextExerciseIdx === -1 ? 'Set Complete — Tap Next Set!' : `Up Next · ${nextExerciseIdx + 1}/${exercises.length}`}
                </div>
                <div className="truncate text-base font-bold">{activeExercise.name}</div>
                <div className="tabular-nums text-sm font-semibold" style={{ color: 'var(--muted)' }}>
                  {activeExercise.unitLabel}
                  {currentSet === 1 ? ' · Half-speed' : ''}
                </div>
              </div>
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2"
                style={
                  isChecked(activeExercise.id)
                    ? { backgroundColor: 'var(--emerald)', borderColor: 'var(--emerald)', color: '#FFFFFF' }
                    : { borderColor: 'var(--border-strong)', backgroundColor: 'var(--elevated)', color: 'var(--muted)' }
                }
              >
                <Check className="h-6 w-6" strokeWidth={3} />
              </span>
            </button>
          )}
        </div>

        {/* Bottom Big Controls */}
        <div className="mx-auto grid w-full max-w-md grid-cols-12 gap-2.5">
          <button
            type="button"
            onClick={onStartPause}
            className="qf-btn-primary col-span-6 flex min-h-[56px] items-center justify-center gap-2 rounded-2xl text-base font-bold"
          >
            {isRunning ? <Pause className="h-5 w-5 fill-white" /> : <Play className="h-5 w-5 fill-white" />}
            <span>{isRunning ? 'Pause' : phase === 'paused' ? 'Resume' : 'Start'}</span>
          </button>

          {isResting ? (
            <button
              type="button"
              onClick={onSkipRest}
              className="col-span-4 flex min-h-[56px] items-center justify-center gap-1.5 rounded-2xl border text-sm font-bold"
              style={{ backgroundColor: 'var(--amber-soft)', borderColor: 'var(--amber)', color: 'var(--amber)' }}
            >
              <SkipForward className="h-4 w-4" />
              <span>Skip</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onNextSet}
              className="col-span-4 flex min-h-[56px] items-center justify-center gap-1.5 rounded-2xl border text-sm font-bold"
              style={{ backgroundColor: 'var(--elevated)', borderColor: 'var(--border-strong)' }}
            >
              <SkipForward className="h-4 w-4" />
              <span>Next Set</span>
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            className="col-span-2 flex min-h-[56px] items-center justify-center rounded-2xl border"
            style={{ backgroundColor: 'var(--coral-soft)', borderColor: 'rgba(234,84,85,0.28)', color: 'var(--coral)' }}
            aria-label="Reset timer"
          >
            <RotateCcw className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
