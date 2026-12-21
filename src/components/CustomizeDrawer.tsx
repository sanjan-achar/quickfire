import { ChevronDown, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { LEVELS } from '../data/workouts';
import type { LevelNumber, Modifiers } from '../types';

interface CustomizeDrawerProps {
  level: LevelNumber;
  onChangeLevel: (level: LevelNumber) => void;
  modifiers: Modifiers;
  onToggleModifier: (key: keyof Modifiers) => void;
  onOpenLevelTest: () => void;
}

const MODIFIER_ITEMS: { key: keyof Modifiers; label: string; hint: string }[] = [
  { key: 'noPushups', label: 'No Pushups', hint: 'Beginner-friendly swaps (ON by default)' },
  { key: 'micro', label: '5-Min Micro', hint: 'Switches timer to 05:00 · 1 set' },
  { key: 'silent', label: 'Silent (No Jumping)', hint: 'Zero-impact apartment swaps' },
  { key: 'standing', label: 'Standing Only', hint: 'Removes all floor exercises' },
];

export function CustomizeDrawer({
  level,
  onChangeLevel,
  modifiers,
  onToggleModifier,
  onOpenLevelTest,
}: CustomizeDrawerProps) {
  const [open, setOpen] = useState(false);

  const activeModsCount = Object.values(modifiers).filter(Boolean).length;

  return (
    <section className="qf-card overflow-hidden" aria-label="Customize Workout">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:opacity-95"
        aria-expanded={open}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent-light)' }}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-semibold leading-tight">Customize</div>
            <div className="tabular-nums truncate text-[11px]" style={{ color: 'var(--muted)' }}>
              Lv {level} ({LEVELS[level].label}) · {activeModsCount} modifier{activeModsCount === 1 ? '' : 's'} on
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
          className="animate-fade-up border-t px-4 pb-4 pt-3.5"
          style={{ borderColor: 'var(--border)' }}
        >
          {/* Difficulty Levels 1-5 */}
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
              Difficulty Level
            </span>
            <button
              type="button"
              onClick={onOpenLevelTest}
              className="inline-flex min-h-[30px] items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition hover:opacity-90"
              style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent-light)' }}
            >
              <Sparkles className="h-3 w-3" />
              <span>Level Test</span>
            </button>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {([1, 2, 3, 4, 5] as LevelNumber[]).map((lvl) => {
              const active = level === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onChangeLevel(lvl)}
                  className="flex min-h-[46px] flex-col items-center justify-center rounded-xl border transition active:scale-95"
                  style={
                    active
                      ? {
                          background: 'var(--accent-grad)',
                          borderColor: 'transparent',
                          color: '#FFFFFF',
                        }
                      : {
                          backgroundColor: 'var(--elevated)',
                          borderColor: 'var(--border)',
                          color: 'var(--text-secondary)',
                        }
                  }
                >
                  <span className="tabular-nums text-sm font-bold leading-none">{lvl}</span>
                  <span className="mt-0.5 text-[9px] font-medium opacity-85">{LEVELS[lvl].label}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-[11px]" style={{ color: 'var(--muted)' }}>
            {LEVELS[level].description}
          </p>

          {/* Smart Modifiers */}
          <div className="mt-4">
            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
              Smart Modifiers
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {MODIFIER_ITEMS.map(({ key, label, hint }) => {
                const enabled = modifiers[key];
                return (
                  <button
                    key={key}
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => onToggleModifier(key)}
                    className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition active:scale-[0.98]"
                    style={
                      enabled
                        ? {
                            backgroundColor: 'var(--accent-glow)',
                            borderColor: 'var(--accent)',
                          }
                        : {
                            backgroundColor: 'var(--elevated)',
                            borderColor: 'var(--border)',
                          }
                    }
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold leading-tight">{label}</div>
                      <div className="truncate text-[10px]" style={{ color: 'var(--muted)' }}>
                        {hint}
                      </div>
                    </div>
                    <span
                      className="relative h-6 w-10 shrink-0 rounded-full transition-colors"
                      style={{
                        backgroundColor: enabled ? 'var(--accent)' : 'var(--border-strong)',
                      }}
                    >
                      <span
                        className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform"
                        style={{
                          left: '2px',
                          transform: enabled ? 'translateX(16px)' : 'translateX(0)',
                        }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
