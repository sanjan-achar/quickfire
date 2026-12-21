import { CheckCircle2, Flame, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LEVELS } from '../data/workouts';
import type { LevelNumber, RpeRating } from '../types';
import { formatTimerMMSS } from '../utils/date';

interface CheckInModalProps {
  open: boolean;
  onClose: () => void;
  workoutTitle: string;
  level: LevelNumber;
  elapsedSecs: number;
  initialSets: number;
  onSave: (data: { rpe: RpeRating; setsCompleted: number; estimatedCalories: number; durationSecs: number }) => void;
}

const RPE_OPTIONS: { value: RpeRating; label: string; emoji: string; hint: string; color: string; bg: string }[] = [
  {
    value: 'Easy',
    label: 'Easy',
    emoji: '😌',
    hint: 'Could do more sets',
    color: 'var(--emerald)',
    bg: 'var(--emerald-soft)',
  },
  {
    value: 'Solid',
    label: 'Solid',
    emoji: '💪',
    hint: 'Right on target',
    color: 'var(--accent-light)',
    bg: 'var(--accent-glow)',
  },
  {
    value: 'Tough',
    label: 'Tough',
    emoji: '🔥',
    hint: 'Pushed hard today',
    color: 'var(--amber)',
    bg: 'var(--amber-soft)',
  },
];

export function CheckInModal({
  open,
  onClose,
  workoutTitle,
  level,
  elapsedSecs,
  initialSets,
  onSave,
}: CheckInModalProps) {
  const [rpe, setRpe] = useState<RpeRating>('Solid');
  const [setsCompleted, setSetsCompleted] = useState(initialSets);

  useEffect(() => {
    if (open) {
      setRpe('Solid');
      setSetsCompleted(Math.max(1, initialSets));
    }
  }, [open, initialSets]);

  if (!open) return null;

  const effectiveDurationSecs = Math.max(60, elapsedSecs || 15 * 60);
  const mins = effectiveDurationSecs / 60;
  const rpeMult = rpe === 'Easy' ? 0.9 : rpe === 'Tough' ? 1.12 : 1.0;
  const estimatedCalories = Math.max(15, Math.round(mins * LEVELS[level].calPerMin * rpeMult));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-xs md:items-center md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Post-Workout Check-In"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up safe-pb w-full max-w-md rounded-t-3xl border p-5 md:rounded-3xl"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mx-auto mb-3 h-1 w-10 rounded-full md:hidden"
          style={{ backgroundColor: 'var(--border-strong)' }}
        />

        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--emerald-soft)', color: 'var(--emerald)' }}
            >
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold leading-tight">Post-Workout Check-In</h3>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                {workoutTitle} · Level {level} ({LEVELS[level].label})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{ backgroundColor: 'var(--elevated)', color: 'var(--muted)' }}
            aria-label="Close check-in"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Summary metrics */}
        <div className="mb-4 grid grid-cols-3 gap-2">
          <div className="qf-card-elevated p-3 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
              Duration
            </div>
            <div className="tabular-nums mt-0.5 text-base font-bold">
              {formatTimerMMSS(effectiveDurationSecs)}
            </div>
          </div>
          <div className="qf-card-elevated p-3 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
              Est. Burn
            </div>
            <div className="tabular-nums mt-0.5 flex items-center justify-center gap-1 text-base font-bold" style={{ color: 'var(--amber)' }}>
              <Flame className="h-3.5 w-3.5" />
              {estimatedCalories}
            </div>
          </div>
          <div className="qf-card-elevated p-2.5 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
              Sets
            </div>
            <div className="mt-0.5 flex items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => setSetsCompleted((s) => Math.max(1, s - 1))}
                className="flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold"
                style={{ backgroundColor: 'var(--surface)' }}
                aria-label="Decrease sets"
              >
                −
              </button>
              <span className="tabular-nums text-base font-bold">{setsCompleted}</span>
              <button
                type="button"
                onClick={() => setSetsCompleted((s) => Math.min(12, s + 1))}
                className="flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold"
                style={{ backgroundColor: 'var(--surface)' }}
                aria-label="Increase sets"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* RPE Selector */}
        <div className="mb-5">
          <div className="mb-2 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            How did today feel? (RPE)
          </div>
          <div className="grid grid-cols-3 gap-2">
            {RPE_OPTIONS.map((opt) => {
              const selected = rpe === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRpe(opt.value)}
                  className="flex min-h-[78px] flex-col items-center justify-center rounded-2xl border p-2 text-center transition active:scale-95"
                  style={
                    selected
                      ? { backgroundColor: opt.bg, borderColor: opt.color, color: opt.color }
                      : { backgroundColor: 'var(--elevated)', borderColor: 'var(--border)', color: 'var(--text)' }
                  }
                >
                  <span className="text-xl leading-none">{opt.emoji}</span>
                  <span className="mt-1.5 text-xs font-bold">{opt.label}</span>
                  <span className="mt-0.5 text-[10px] leading-tight opacity-75">{opt.hint}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onSave({
              rpe,
              setsCompleted,
              estimatedCalories,
              durationSecs: effectiveDurationSecs,
            });
            onClose();
          }}
          className="qf-btn-primary flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold"
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>Save Session</span>
        </button>
      </div>
    </div>
  );
}
