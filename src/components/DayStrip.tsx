import { WEEKDAYS_LETTER, WORKOUTS } from '../data/workouts';
import type { WorkoutLogEntry } from '../types';
import { getDateForDayIndex, getTodayDayIndex, getWeekdayForIndex, toDateISO } from '../utils/date';

interface DayStripProps {
  startDay: number;
  selectedDayIndex: number;
  onSelectDay: (idx: number) => void;
  history: WorkoutLogEntry[];
}

export function DayStrip({ startDay, selectedDayIndex, onSelectDay, history }: DayStripProps) {
  const todayIdx = getTodayDayIndex(startDay);
  const completedDates = new Set(history.map((h) => h.dateISO));

  return (
    <div
      className="grid grid-cols-7 gap-1.5"
      role="tablist"
      aria-label="Weekly Workout Days"
    >
      {WORKOUTS.map((workout, idx) => {
        const weekday = getWeekdayForIndex(startDay, idx);
        const letter = WEEKDAYS_LETTER[weekday];
        const cellDate = getDateForDayIndex(startDay, idx);
        const cellISO = toDateISO(cellDate);
        const isToday = idx === todayIdx;
        const isSelected = idx === selectedDayIndex;
        const isDone = completedDates.has(cellISO);

        return (
          <button
            key={workout.dayNum}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-label={`Day ${idx + 1}: ${workout.title}${isToday ? ' (Today)' : ''}${isDone ? ' (Completed)' : ''}`}
            onClick={() => onSelectDay(idx)}
            className="relative flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-2xl border transition-all active:scale-95"
            style={
              isSelected
                ? {
                    background: 'var(--accent-grad)',
                    borderColor: 'transparent',
                    color: '#FFFFFF',
                    boxShadow: '0 6px 16px rgba(16, 161, 203, 0.30)',
                  }
                : {
                    backgroundColor: 'var(--surface)',
                    borderColor: isToday ? 'var(--accent)' : 'var(--border)',
                    color: isToday ? 'var(--accent-light)' : 'var(--text)',
                  }
            }
          >
            <span
              className="text-[10px] font-medium uppercase leading-none opacity-80"
              style={!isSelected ? { color: isToday ? 'var(--accent)' : 'var(--muted)' } : undefined}
            >
              D{idx + 1}
            </span>
            <span className="text-[15px] font-bold leading-none">{letter}</span>
            <span
              className="h-1.5 w-1.5 rounded-full transition-opacity"
              style={{
                backgroundColor: isDone
                  ? isSelected
                    ? '#7EF0B4'
                    : 'var(--emerald)'
                  : isToday && !isSelected
                  ? 'var(--accent)'
                  : 'transparent',
              }}
            />
          </button>
        );
      })}
    </div>
  );
}
