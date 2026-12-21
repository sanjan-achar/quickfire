import { CheckCircle2, Clock, RefreshCw, ShieldAlert, Sparkles } from 'lucide-react';
import { QUICKFIRE_RULES, ROADMAP_PHASES } from '../../data/workouts';

interface PlanTabProps {
  currentWeek: number;
  onChangeWeek: (week: number) => void;
  onOpenLevelTest: () => void;
}

const RULE_ICONS = [ShieldAlert, Clock, Sparkles, RefreshCw];

export function PlanTab({ currentWeek, onChangeWeek, onOpenLevelTest }: PlanTabProps) {
  const isDeloadWeek = currentWeek % 4 === 0;

  return (
    <div className="animate-fade-up space-y-6">
      {/* Header & Week selector */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">8-Week Progression Plan</h1>
          <p className="mt-0.5 text-xs sm:text-sm" style={{ color: 'var(--muted)' }}>
            Simple, sustainable rules inspired by the DAREBEE Quickfire 15-minute philosophy.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenLevelTest}
          className="qf-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold"
        >
          <Sparkles className="h-4 w-4" />
          <span>Take Level Test</span>
        </button>
      </div>

      {/* Active Week Tracker */}
      <section className="qf-card p-4 sm:p-5" aria-label="Current training week">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold sm:text-base">Track Your Current Week</h2>
            <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
              Tap your active week. Every 4th week is a scheduled deload week.
            </p>
          </div>
          {isDeloadWeek && (
            <span
              className="rounded-full px-3 py-1 text-[11px] font-bold"
              style={{ backgroundColor: 'var(--amber-soft)', color: 'var(--amber)' }}
            >
              Week {currentWeek} · Deload Week
            </span>
          )}
        </div>

        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((w) => {
            const active = currentWeek === w;
            const deload = w % 4 === 0;
            const completed = w < currentWeek;
            return (
              <button
                key={w}
                type="button"
                onClick={() => onChangeWeek(w)}
                className="flex min-h-[52px] flex-col items-center justify-center rounded-xl border transition active:scale-95"
                style={
                  active
                    ? {
                        background: 'var(--accent-grad)',
                        borderColor: 'transparent',
                        color: '#FFFFFF',
                      }
                    : completed
                    ? {
                        backgroundColor: 'var(--emerald-soft)',
                        borderColor: 'rgba(40,199,111,0.35)',
                        color: 'var(--emerald)',
                      }
                    : {
                        backgroundColor: 'var(--elevated)',
                        borderColor: deload ? 'rgba(255,159,67,0.4)' : 'var(--border)',
                        color: deload ? 'var(--amber)' : 'var(--text-secondary)',
                      }
                }
              >
                <span className="tabular-nums text-xs font-bold">W{w}</span>
                <span className="mt-0.5 text-[9px] font-semibold opacity-80">
                  {deload ? 'Deload' : completed ? 'Done' : active ? 'Now' : 'Build'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 8-Week Roadmap Grid */}
      <section aria-label="Progression Roadmap">
        <h2 className="mb-3 text-base font-bold">Progression Roadmap</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {ROADMAP_PHASES.map((phase) => {
            const isCurrent = phase.weeks.includes(currentWeek);
            const isDone = Math.max(...phase.weeks) < currentWeek;
            return (
              <article
                key={phase.id}
                className="qf-card flex flex-col gap-2.5 p-4 sm:p-5"
                style={{
                  borderColor: isCurrent
                    ? 'var(--accent)'
                    : isDone
                    ? 'rgba(40,199,111,0.35)'
                    : 'var(--border)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    style={{
                      backgroundColor: isCurrent
                        ? 'var(--accent-glow)'
                        : isDone
                        ? 'var(--emerald-soft)'
                        : 'var(--elevated)',
                      color: isCurrent
                        ? 'var(--accent-light)'
                        : isDone
                        ? 'var(--emerald)'
                        : 'var(--muted)',
                    }}
                  >
                    {phase.badge}
                  </span>

                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold" style={{ color: 'var(--muted)' }}>
                    {isDone && <CheckCircle2 className="h-3.5 w-3.5" style={{ color: 'var(--emerald)' }} />}
                    {phase.restGuide}
                  </span>
                </div>

                <h3 className="text-base font-bold">{phase.title}</h3>
                <p className="text-xs leading-relaxed sm:text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                  {phase.desc}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Quickfire Core Rules */}
      <section aria-label="Quickfire Rules">
        <h2 className="mb-3 text-base font-bold">Quickfire Rules</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {QUICKFIRE_RULES.map((rule, idx) => {
            const Icon = RULE_ICONS[idx % RULE_ICONS.length];
            const accentColor =
              rule.accent === 'coral'
                ? 'var(--coral)'
                : rule.accent === 'amber'
                ? 'var(--amber)'
                : rule.accent === 'emerald'
                ? 'var(--emerald)'
                : 'var(--accent-light)';
            const accentBg =
              rule.accent === 'coral'
                ? 'var(--coral-soft)'
                : rule.accent === 'amber'
                ? 'var(--amber-soft)'
                : rule.accent === 'emerald'
                ? 'var(--emerald-soft)'
                : 'var(--accent-glow)';

            return (
              <article key={rule.title} className="qf-card flex gap-3.5 p-4">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: accentBg, color: accentColor }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: accentColor }}>
                    {rule.badge}
                  </div>
                  <h3 className="mt-0.5 text-sm font-bold">{rule.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {rule.body}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
