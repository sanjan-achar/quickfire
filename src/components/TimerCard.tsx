import {
  CheckCircle2,
  Flame,
  Maximize2,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Smartphone,
} from 'lucide-react';
import { REST_PRESETS } from '../data/workouts';
import type { RestPreset } from '../types';
import type { TimerPhase } from '../hooks/useTimer';
import { formatTimerMMSS } from '../utils/date';

interface TimerCardProps {
  remainingSecs: number;
  totalSecs: number;
  progressRatio: number;
  phase: TimerPhase;
  currentSet: number;
  targetSets: number;
  restRemainingSecs: number;
  restPreset: RestPreset;
  onChangeRestPreset: (preset: RestPreset) => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  isWakeLockActive: boolean;
  isMicro: boolean;
  onStartPause: () => void;
  onNextSet: () => void;
  onSkipRest: () => void;
  onReset: () => void;
  onOpenFocusMode: () => void;
  onOpenWarmup: () => void;
  onFinishLog: () => void;
}

const RING_RADIUS = 88;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function TimerCard({
  remainingSecs,
  progressRatio,
  phase,
  currentSet,
  targetSets,
  restRemainingSecs,
  restPreset,
  onChangeRestPreset,
  voiceEnabled,
  onToggleVoice,
  isWakeLockActive,
  isMicro,
  onStartPause,
  onNextSet,
  onSkipRest,
  onReset,
  onOpenFocusMode,
  onOpenWarmup,
  onFinishLog,
}: TimerCardProps) {
  const dashOffset = RING_CIRCUMFERENCE * (1 - progressRatio);
  const isResting = phase === 'rest';
  const isRunning = phase === 'running' || isResting;
  const isWarmupSet = currentSet === 1 && !isResting;

  const ringStroke = isResting
    ? 'var(--amber)'
    : phase === 'finished'
    ? 'var(--emerald)'
    : 'url(#qf-timer-grad)';

  const setLabel =
    currentSet > targetSets
      ? `Bonus Set ${currentSet}`
      : `Set ${currentSet} of ${targetSets}`;

  return (
    <section className="qf-card p-4 sm:p-5" aria-label="Workout Timer">
      {/* Top status bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {isResting ? (
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
              style={{ backgroundColor: 'var(--amber-soft)', color: 'var(--amber)' }}
            >
              <span className="h-1.5 w-1.5 rounded-full animate-pulse-dot" style={{ backgroundColor: 'var(--amber)' }} />
              Rest · {restRemainingSecs}s left
            </span>
          ) : isWarmupSet ? (
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
              style={{ backgroundColor: 'var(--amber-soft)', color: 'var(--amber)' }}
            >
              Set 1 · Half-Speed Warm-Up
            </span>
          ) : phase === 'finished' ? (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold"
              style={{ backgroundColor: 'var(--emerald-soft)', color: 'var(--emerald)' }}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Hard Stop Complete
            </span>
          ) : (
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
              style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent-light)' }}
            >
              {setLabel}
              {isMicro ? ' · Micro' : ''}
            </span>
          )}

          {isRunning && isWakeLockActive && (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold"
              style={{ backgroundColor: 'var(--emerald-soft)', color: 'var(--emerald)' }}
              title="Screen will remain awake while the timer runs"
            >
              <Smartphone className="h-3 w-3" />
              Screen Awake
            </span>
          )}
        </div>

        {/* Voice Coach & Focus Mode quick icons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleVoice}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold transition"
            style={
              voiceEnabled
                ? { backgroundColor: 'var(--accent-glow)', color: 'var(--accent-light)', border: '1px solid var(--accent)' }
                : { backgroundColor: 'var(--elevated)', color: 'var(--muted)', border: '1px solid var(--border)' }
            }
            aria-pressed={voiceEnabled}
            title="Toggle Voice Coach cues"
          >
            {voiceEnabled ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
            <span>Voice</span>
          </button>

          <button
            type="button"
            onClick={onOpenFocusMode}
            className="flex h-[34px] w-[34px] items-center justify-center rounded-lg transition hover:opacity-90"
            style={{ backgroundColor: 'var(--elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
            aria-label="Open Full-Screen Focus Mode"
            title="Focus Mode"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Circular SVG Progress Ring */}
      <div className="relative mx-auto my-2 flex h-[212px] w-[212px] items-center justify-center sm:h-[228px] sm:w-[228px]">
        <svg viewBox="0 0 210 210" className="h-full w-full -rotate-90" aria-hidden="true">
          <defs>
            <linearGradient id="qf-timer-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10a1cb" />
              <stop offset="100%" stopColor="#0b7fa3" />
            </linearGradient>
          </defs>
          <circle
            cx="105"
            cy="105"
            r={RING_RADIUS}
            fill="none"
            stroke="var(--ring-track)"
            strokeWidth="12"
          />
          <circle
            cx="105"
            cy="105"
            r={RING_RADIUS}
            fill="none"
            stroke={ringStroke}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 0.35s linear, stroke 0.25s ease' }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: isResting ? 'var(--amber)' : 'var(--muted)' }}>
            {isResting ? 'Recover' : isMicro ? '5-Min Micro' : 'Hard Stop'}
          </span>
          <div className="tabular-nums mt-0.5 text-[44px] font-bold leading-none tracking-tight sm:text-[48px]">
            {isResting ? formatTimerMMSS(restRemainingSecs) : formatTimerMMSS(remainingSecs)}
          </div>
          <div className="tabular-nums mt-1.5 text-xs font-medium" style={{ color: 'var(--muted)' }}>
            {isResting
              ? `Main clock ${formatTimerMMSS(remainingSecs)}`
              : setLabel}
          </div>
        </div>
      </div>

      {/* Rest Interval Selector */}
      <div className="mt-3">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
            Rest Between Sets
          </span>
          <span className="text-[11px] font-medium" style={{ color: 'var(--muted)' }}>
            {restPreset === 0 ? 'Self-paced' : `Auto ${restPreset}s`}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {REST_PRESETS.map((opt) => {
            const active = restPreset === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChangeRestPreset(opt.value)}
                className="tabular-nums min-h-[38px] rounded-xl border text-xs font-semibold transition active:scale-95"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--accent-glow)',
                        borderColor: 'var(--accent)',
                        color: 'var(--accent-light)',
                      }
                    : {
                        backgroundColor: 'var(--elevated)',
                        borderColor: 'var(--border)',
                        color: 'var(--muted)',
                      }
                }
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Thumb-Friendly Controls */}
      <div className="mt-4 grid grid-cols-12 gap-2">
        <button
          type="button"
          onClick={onStartPause}
          className="qf-btn-primary col-span-6 flex min-h-[48px] items-center justify-center gap-2 rounded-2xl text-sm font-bold"
        >
          {isRunning ? (
            <>
              <Pause className="h-4 w-4 fill-white" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-white" />
              <span>{phase === 'paused' ? 'Resume' : 'Start'}</span>
            </>
          )}
        </button>

        {isResting ? (
          <button
            type="button"
            onClick={onSkipRest}
            className="col-span-4 flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border text-xs font-bold transition active:scale-95"
            style={{
              backgroundColor: 'var(--amber-soft)',
              borderColor: 'var(--amber)',
              color: 'var(--amber)',
            }}
          >
            <SkipForward className="h-4 w-4" />
            <span>Skip Rest</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onNextSet}
            className="col-span-4 flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border text-xs font-bold transition hover:opacity-90 active:scale-95"
            style={{
              backgroundColor: 'var(--elevated)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text)',
            }}
          >
            <SkipForward className="h-4 w-4" />
            <span>Next Set</span>
          </button>
        )}

        <button
          type="button"
          onClick={onReset}
          className="col-span-2 flex min-h-[48px] items-center justify-center rounded-2xl border transition hover:opacity-90 active:scale-95"
          style={{
            backgroundColor: 'var(--coral-soft)',
            borderColor: 'rgba(234, 84, 85, 0.25)',
            color: 'var(--coral)',
          }}
          aria-label="Reset timer"
          title="Reset timer"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {/* Secondary Action Row */}
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onOpenWarmup}
          className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition hover:opacity-90 active:scale-95"
          style={{
            backgroundColor: 'var(--elevated)',
            borderColor: 'var(--border)',
            color: 'var(--amber)',
          }}
        >
          <Flame className="h-3.5 w-3.5" />
          <span>2-Min Warm-Up</span>
        </button>

        <button
          type="button"
          onClick={onFinishLog}
          className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition hover:opacity-90 active:scale-95"
          style={{
            backgroundColor: 'var(--emerald-soft)',
            borderColor: 'rgba(40, 199, 111, 0.30)',
            color: 'var(--emerald)',
          }}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Finish & Log</span>
        </button>
      </div>
    </section>
  );
}
