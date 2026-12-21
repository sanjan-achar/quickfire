import { ArrowRight, CalendarDays, CheckCircle2, Dumbbell, Flame, HeartPulse, Shield, Sparkles, Wind } from 'lucide-react';
import { WEEKDAYS, WORKOUTS } from '../../data/workouts';
import type { WorkoutLogEntry } from '../../types';
import { getDateForDayIndex, getTodayDayIndex, getWeekdayForIndex, toDateISO } from '../../utils/date';

interface WeekTabProps {
  startDay: number;
  onChangeStartDay: (day: number) => void;
  history: WorkoutLogEntry[];
  onJumpToWorkout: (dayIndex: number) => void;
}

const FOCUS_ICONS: Record<string, typeof Dumbbell> = {
  Strength: Dumbbell,
  Cardio: HeartPulse,
  Core: Shield,
  Combat: Flame,
  HIIT: Sparkles,
  Recovery: Wind,
};

export function WeekTab({
  startDay,
  onChangeStartDay,
  history,
  onJumpToWorkout,
}: WeekTabProps) {
  const todayIdx = getTodayDayIndex(startDay);
  const completedDates = new Set(history.map((h) => h.dateISO));

  return (
    <div className="animate-fade-up space-y-5">
      {/* Header + Start-Day Customizer */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">7-Day Split</h1>
          <p className="mt-0.5 text-xs sm:text-sm" style={{ color: 'var(--muted)' }}>
            Full weekly rotation preserving the balanced DAREBEE Quickfire sequence.
          </p>
        </div>

        <div className="qf-card flex items-center gap-3 px-3.5 py-2.5 sm:min-w-[260px]">
          <CalendarDays className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-light)' }} />
          <div className="min-w-0 flex-1">
            <label
              htmlFor="start-day-select"
              className="block text-[10px] font-bold uppercase tracking-wider"
              style={{ color: 'var(--muted)' }}
            >
              Day 1 Starts On
            </label>
            <select
              id="start-day-select"
              value={startDay}
              onChange={(e) => onChangeStartDay(Number(e.target.value))}
              className="w-full bg-transparent text-sm font-semibold focus:outline-none"
              style={{ color: 'var(--text)', fontSize: '16px' }}
            >
              {WEEKDAYS.map((name, idx) => (
                <option key={name} value={idx} style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Responsive multi-column card grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {WORKOUTS.map((workout, idx) => {
          const weekdayIdx = getWeekdayForIndex(startDay, idx);
          const weekdayName = WEEKDAYS[weekdayIdx];
          const dateObj = getDateForDayIndex(startDay, idx);
          const dateISO = toDateISO(dateObj);
          const isToday = idx === todayIdx;
          const isDone = completedDates.has(dateISO);
          const Icon = FOCUS_ICONS[workout.focusTag] ?? Dumbbell;

          return (
            <article
              key={workout.dayNum}
              className="qf-card flex flex-col justify-between gap-4 p-4 transition-all hover:translate-y-[-1px]"
              style={{
                borderColor: isToday
                  ? 'var(--accent)'
                  : isDone
                  ? 'rgba(40, 199, 111, 0.42)'
                  : 'var(--border)',
              }}
            >
              <div>
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: isToday ? 'var(--accent-glow)' : 'var(--elevated)',
                        color: isToday ? 'var(--accent-light)' : 'var(--text-secondary)',
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
                          Day {idx + 1} · {weekdayName}
                        </span>
                      </div>
                      <h2 className="text-base font-bold leading-snug">{workout.title}</h2>
                    </div>
                  </div>

                  {isDone ? (
                    <span
                      className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold"
                      style={{ backgroundColor: 'var(--emerald-soft)', color: 'var(--emerald)' }}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      Done
                    </span>
                  ) : isToday ? (
                    <span
                      className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                      style={{ background: 'var(--accent-grad)' }}
                    >
                      Today
                    </span>
                  ) : null}
                </div>

                <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                  {workout.subtitle}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {workout.exercises.slice(0, 4).map((ex) => (
                    <span
                      key={ex.id}
                      className="rounded-lg px-2 py-0.5 text-[10px] font-medium"
                      style={{ backgroundColor: 'var(--elevated)', color: 'var(--text-secondary)' }}
                    >
                      {ex.name}
                    </span>
                  ))}
                  {workout.exercises.length > 4 && (
                    <span
                      className="rounded-lg px-2 py-0.5 text-[10px] font-semibold"
                      style={{ backgroundColor: 'var(--elevated)', color: 'var(--muted)' }}
                    >
                      +{workout.exercises.length - 4} more
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onJumpToWorkout(idx)}
                className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3.5 text-xs font-bold transition active:scale-[0.98]"
                style={
                  isToday
                    ? { background: 'var(--accent-grad)', color: '#FFFFFF' }
                    : {
                        backgroundColor: 'var(--elevated)',
                        color: 'var(--text)',
                        border: '1px solid var(--border)',
                      }
                }
              >
                <span>{isToday ? 'Start Today’s Workout' : 'Jump to Workout'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
