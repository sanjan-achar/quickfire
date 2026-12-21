import { Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { LEVELS } from '../data/workouts';
import type { LevelNumber } from '../types';

interface LevelTestModalProps {
  open: boolean;
  onClose: () => void;
  onApplyLevel: (level: LevelNumber) => void;
}

export function LevelTestModal({ open, onClose, onApplyLevel }: LevelTestModalProps) {
  const [squats, setSquats] = useState(20);
  const [plankSecs, setPlankSecs] = useState(35);
  const [restScore, setRestScore] = useState(2);

  const recommended = useMemo<LevelNumber>(() => {
    let score = 0;
    if (squats >= 40) score += 5;
    else if (squats >= 30) score += 4;
    else if (squats >= 22) score += 3;
    else if (squats >= 14) score += 2;
    else score += 1;

    if (plankSecs >= 90) score += 5;
    else if (plankSecs >= 60) score += 4;
    else if (plankSecs >= 40) score += 3;
    else if (plankSecs >= 20) score += 2;
    else score += 1;

    score += restScore; // 1..4

    const avg = score / 3;
    if (avg >= 4.2) return 5;
    if (avg >= 3.4) return 4;
    if (avg >= 2.6) return 3;
    if (avg >= 1.8) return 2;
    return 1;
  }, [squats, plankSecs, restScore]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs md:items-center md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Fitness Level Test"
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
              style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent-light)' }}
            >
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold leading-tight">Quickfire Level Test</h3>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Quick self-assessment to pick your starting level
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{ backgroundColor: 'var(--elevated)', color: 'var(--muted)' }}
            aria-label="Close level test"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3.5">
          <div>
            <label htmlFor="lt-squats" className="mb-1 block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Bodyweight Squats in 60 seconds
            </label>
            <input
              id="lt-squats"
              type="number"
              inputMode="numeric"
              min={0}
              max={120}
              value={squats}
              onChange={(e) => setSquats(Math.max(0, Number(e.target.value) || 0))}
              className="qf-input tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="lt-plank" className="mb-1 block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Plank Hold (wall or floor) in seconds
            </label>
            <input
              id="lt-plank"
              type="number"
              inputMode="numeric"
              min={0}
              max={300}
              value={plankSecs}
              onChange={(e) => setPlankSecs(Math.max(0, Number(e.target.value) || 0))}
              className="qf-input tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="lt-rest" className="mb-1 block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Typical Rest Needed Between Sets
            </label>
            <select
              id="lt-rest"
              value={restScore}
              onChange={(e) => setRestScore(Number(e.target.value))}
              className="qf-input"
            >
              <option value={1}>90s+ or Open Rest</option>
              <option value={2}>About 60 seconds</option>
              <option value={3}>45 seconds</option>
              <option value={4}>30 seconds or less</option>
            </select>
          </div>
        </div>

        <div
          className="mt-5 rounded-2xl border p-4 text-center"
          style={{
            backgroundColor: 'var(--accent-glow)',
            borderColor: 'var(--accent)',
          }}
        >
          <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
            Recommended Starting Level
          </div>
          <div className="tabular-nums mt-1 text-2xl font-extrabold" style={{ color: 'var(--accent-light)' }}>
            Level {recommended} — {LEVELS[recommended].label}
          </div>
          <div className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
            {LEVELS[recommended].description}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] rounded-xl text-sm font-semibold"
            style={{ backgroundColor: 'var(--elevated)', border: '1px solid var(--border)' }}
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onApplyLevel(recommended);
              onClose();
            }}
            className="qf-btn-primary min-h-[46px] rounded-xl text-sm font-bold"
          >
            Apply Level {recommended}
          </button>
        </div>
      </div>
    </div>
  );
}
