import { ChevronDown, LifeBuoy } from 'lucide-react';
import { useState } from 'react';
import type { WorkoutDayDef } from '../types';

export function FallbackCard({ workout }: { workout: WorkoutDayDef }) {
  const [open, setOpen] = useState(false);

  return (
    <section
      className="overflow-hidden rounded-2xl border"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
      aria-label="Minimum-effort fallback"
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-[50px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:opacity-95"
        aria-expanded={open}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: 'var(--amber-soft)', color: 'var(--amber)' }}
          >
            <LifeBuoy className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-semibold leading-tight">Can&apos;t Today?</div>
            <div className="text-[11px]" style={{ color: 'var(--muted)' }}>
              Minimum-effort fallback ({workout.fallbackDuration})
            </div>
          </div>
        </div>
        <ChevronDown
          className="h-4 w-4 shrink-0 transition-transform duration-200"
          style={{
            color: 'var(--muted)',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        />
      </button>

      {open && (
        <div
          className="animate-fade-up border-t px-4 py-3 text-sm"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--elevated)' }}
        >
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="text-xs font-bold" style={{ color: 'var(--amber)' }}>
              {workout.fallbackTitle}
            </span>
            <span
              className="tabular-nums rounded-full px-2 py-0.5 text-[10px] font-bold"
              style={{ backgroundColor: 'var(--amber-soft)', color: 'var(--amber)' }}
            >
              {workout.fallbackDuration}
            </span>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {workout.fallback}
          </p>
        </div>
      )}
    </section>
  );
}
