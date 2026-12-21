import { ArrowLeftRight, Check, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import type { ResolvedExercise } from '../types';

interface ExerciseCardProps {
  exercise: ResolvedExercise;
  index: number;
  currentSet: number;
  checked: boolean;
  onToggleCheck: () => void;
  onSwap: () => void;
  isWarmupSet: boolean;
}

export function ExerciseCard({
  exercise,
  index,
  currentSet,
  checked,
  onToggleCheck,
  onSwap,
  isWarmupSet,
}: ExerciseCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article
      className="qf-card overflow-hidden transition-all"
      style={{
        borderColor: checked ? 'rgba(40, 199, 111, 0.45)' : 'var(--border)',
        opacity: checked ? 0.86 : 1,
      }}
    >
      <div className="flex items-center gap-2.5 p-3 sm:p-3.5">
        {/* Check button (44px touch target) */}
        <button
          type="button"
          onClick={onToggleCheck}
          aria-pressed={checked}
          aria-label={`Mark ${exercise.name} complete for set ${currentSet}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition active:scale-90"
          style={{
            backgroundColor: checked ? 'var(--emerald-soft)' : 'var(--elevated)',
          }}
        >
          <span
            className="flex h-6 w-6 items-center justify-center rounded-lg border-2 transition-colors"
            style={
              checked
                ? {
                    backgroundColor: 'var(--emerald)',
                    borderColor: 'var(--emerald)',
                    color: '#FFFFFF',
                  }
                : { borderColor: 'var(--border-strong)', color: 'transparent' }
            }
          >
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
          </span>
        </button>

        {/* Title + Rep count (tap to expand form cues) */}
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="min-w-0 flex-1 text-left focus:outline-none"
          aria-expanded={expanded}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="tabular-nums text-[11px] font-bold"
              style={{ color: 'var(--muted)' }}
            >
              {index + 1}.
            </span>
            <h3
              className={`text-[14px] font-semibold leading-snug sm:text-[15px] ${
                checked ? 'line-through opacity-75' : ''
              }`}
            >
              {exercise.name}
            </h3>
            {exercise.badge && (
              <span
                className="rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                style={{
                  backgroundColor: exercise.isSwapped
                    ? 'var(--amber-soft)'
                    : 'var(--accent-glow)',
                  color: exercise.isSwapped ? 'var(--amber)' : 'var(--accent-light)',
                }}
              >
                {exercise.badge}
              </span>
            )}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
            <span
              className="tabular-nums font-bold"
              style={{ color: checked ? 'var(--emerald)' : 'var(--accent-light)' }}
            >
              {exercise.unitLabel}
            </span>
            {isWarmupSet && (
              <span
                className="text-[11px] font-medium"
                style={{ color: 'var(--amber)' }}
              >
                · Half-speed
              </span>
            )}
            <span
              className="inline-flex items-center gap-0.5 text-[11px] font-medium"
              style={{ color: 'var(--muted)' }}
            >
              · Form cues
              <ChevronDown
                className="h-3 w-3 transition-transform"
                style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
              />
            </span>
          </div>
        </button>

        {/* Swap movement button (44px touch target) */}
        {exercise.totalOptions > 1 && (
          <button
            type="button"
            onClick={onSwap}
            className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl border transition hover:opacity-90 active:scale-90"
            style={{
              backgroundColor: 'var(--elevated)',
              borderColor: 'var(--border)',
              color: exercise.isSwapped ? 'var(--amber)' : 'var(--muted)',
            }}
            aria-label={`Swap ${exercise.name} for an alternative (${exercise.swapIndex + 1} of ${exercise.totalOptions})`}
            title={`Swap alternative (${exercise.swapIndex + 1}/${exercise.totalOptions})`}
          >
            <ArrowLeftRight className="h-4 w-4" />
            <span className="tabular-nums mt-0.5 text-[9px] font-bold leading-none">
              {exercise.swapIndex + 1}/{exercise.totalOptions}
            </span>
          </button>
        )}
      </div>

      {/* Expandable Form Cues */}
      {expanded && (
        <div
          className="animate-fade-up grid grid-cols-1 gap-2 border-t px-4 py-3 text-xs sm:grid-cols-3"
          style={{
            backgroundColor: 'var(--elevated)',
            borderColor: 'var(--border)',
          }}
        >
          <div>
            <div className="mb-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--accent-light)' }}>
              Posture
            </div>
            <p style={{ color: 'var(--text-secondary)' }}>{exercise.posture}</p>
          </div>
          <div>
            <div className="mb-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--emerald)' }}>
              Breathing
            </div>
            <p style={{ color: 'var(--text-secondary)' }}>{exercise.breathing}</p>
          </div>
          <div>
            <div className="mb-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--amber)' }}>
              Targets
            </div>
            <p style={{ color: 'var(--text-secondary)' }}>{exercise.targets}</p>
          </div>
        </div>
      )}
    </article>
  );
}
