import type { WorkoutLogEntry } from '../types';

export function toDateISO(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(date: Date, delta: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + delta);
  return next;
}

/** Returns 0..6 index relative to startDay (0=Sun..6=Sat) */
export function getTodayDayIndex(startDay: number, date: Date = new Date()): number {
  return (date.getDay() - startDay + 7) % 7;
}

/** Converts a 0..6 schedule index back into standard JS weekday (0=Sun..6=Sat) */
export function getWeekdayForIndex(startDay: number, dayIndex: number): number {
  return (startDay + dayIndex) % 7;
}

/** Returns the exact Date object in the current 7-day cycle for a given dayIndex */
export function getDateForDayIndex(startDay: number, dayIndex: number, now: Date = new Date()): Date {
  const todayIdx = getTodayDayIndex(startDay, now);
  return addDays(now, dayIndex - todayIdx);
}

export function formatShortDate(dateISO: string): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  if (!y || !m || !d) return dateISO;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatTimerMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface StreakStats {
  current: number;
  best: number;
  totalSessions: number;
  thisWeekCount: number;
}

export function calculateStreaks(history: WorkoutLogEntry[], startDay: number): StreakStats {
  const uniqueDates = Array.from(new Set(history.map((h) => h.dateISO))).sort();
  if (uniqueDates.length === 0) {
    return { current: 0, best: 0, totalSessions: 0, thisWeekCount: 0 };
  }

  const dateSet = new Set(uniqueDates);
  const today = new Date();
  const todayStr = toDateISO(today);
  const yesterdayStr = toDateISO(addDays(today, -1));

  // Current streak: alive if worked out today or yesterday
  let current = 0;
  if (dateSet.has(todayStr) || dateSet.has(yesterdayStr)) {
    let cursor = dateSet.has(todayStr) ? new Date(today) : addDays(today, -1);
    while (dateSet.has(toDateISO(cursor))) {
      current += 1;
      cursor = addDays(cursor, -1);
    }
  }

  // Best streak across entire history
  let best = 1;
  let run = 1;
  for (let i = 1; i < uniqueDates.length; i += 1) {
    const [py, pm, pd] = uniqueDates[i - 1].split('-').map(Number);
    const [cy, cm, cd] = uniqueDates[i].split('-').map(Number);
    const prev = new Date(py, pm - 1, pd);
    const curr = new Date(cy, cm - 1, cd);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      run += 1;
      if (run > best) best = run;
    } else if (diffDays > 1) {
      run = 1;
    }
  }

  // Count completed days in the current 7-day cycle
  const cycleStart = getDateForDayIndex(startDay, 0, today);
  const cycleEnd = getDateForDayIndex(startDay, 6, today);
  const startStr = toDateISO(cycleStart);
  const endStr = toDateISO(cycleEnd);
  const thisWeekCount = uniqueDates.filter((d) => d >= startStr && d <= endStr).length;

  return {
    current,
    best: Math.max(best, current),
    totalSessions: history.length,
    thisWeekCount,
  };
}

export interface HeatmapCell {
  dateISO: string;
  dayNum: number;
  sessions: number;
  totalMinutes: number;
  isToday: boolean;
  label: string;
}

/** Generates the trailing 28-day (4-week) activity grid ending today */
export function build28DayHeatmap(history: WorkoutLogEntry[]): HeatmapCell[] {
  const byDate = new Map<string, { sessions: number; seconds: number }>();
  for (const h of history) {
    const prev = byDate.get(h.dateISO) ?? { sessions: 0, seconds: 0 };
    byDate.set(h.dateISO, { sessions: prev.sessions + 1, seconds: prev.seconds + h.durationSecs });
  }

  const today = new Date();
  const todayISO = toDateISO(today);
  const cells: HeatmapCell[] = [];

  for (let offset = 27; offset >= 0; offset -= 1) {
    const d = addDays(today, -offset);
    const iso = toDateISO(d);
    const stat = byDate.get(iso);
    cells.push({
      dateISO: iso,
      dayNum: d.getDate(),
      sessions: stat?.sessions ?? 0,
      totalMinutes: stat ? Math.max(1, Math.round(stat.seconds / 60)) : 0,
      isToday: iso === todayISO,
      label: d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
    });
  }
  return cells;
}
