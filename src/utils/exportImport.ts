import type { QuickfireState } from '../types';
import { toDateISO } from './date';

export function exportStateAsJSON(state: QuickfireState): void {
  const payload = {
    app: 'Quickfire — 15-Minute Personal Trainer',
    exportedAt: new Date().toISOString(),
    data: state,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `quickfire-backup-${toDateISO()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseImportedJSON(rawText: string): Partial<QuickfireState> | null {
  try {
    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;
    const candidate =
      parsed.data && typeof parsed.data === 'object'
        ? (parsed.data as Record<string, unknown>)
        : parsed;

    // Validate expected core fields loosely so older/partial exports still import safely
    const result: Partial<QuickfireState> = {};
    if (candidate.theme === 'dark' || candidate.theme === 'light') result.theme = candidate.theme;
    if (typeof candidate.voiceCoach === 'boolean') result.voiceCoach = candidate.voiceCoach;
    if (typeof candidate.soundEnabled === 'boolean') result.soundEnabled = candidate.soundEnabled;
    if (typeof candidate.startDay === 'number' && candidate.startDay >= 0 && candidate.startDay <= 6) {
      result.startDay = Math.floor(candidate.startDay);
    }
    if (typeof candidate.level === 'number' && candidate.level >= 1 && candidate.level <= 5) {
      result.level = Math.floor(candidate.level) as QuickfireState['level'];
    }
    if (
      candidate.restPreset === 0 ||
      candidate.restPreset === 30 ||
      candidate.restPreset === 45 ||
      candidate.restPreset === 60
    ) {
      result.restPreset = candidate.restPreset;
    }
    if (typeof candidate.currentWeek === 'number' && candidate.currentWeek >= 1 && candidate.currentWeek <= 52) {
      result.currentWeek = Math.floor(candidate.currentWeek);
    }
    if (candidate.modifiers && typeof candidate.modifiers === 'object') {
      const m = candidate.modifiers as Record<string, unknown>;
      result.modifiers = {
        noPushups: typeof m.noPushups === 'boolean' ? m.noPushups : true,
        micro: typeof m.micro === 'boolean' ? m.micro : false,
        silent: typeof m.silent === 'boolean' ? m.silent : false,
        standing: typeof m.standing === 'boolean' ? m.standing : false,
      };
    }
    if (candidate.swaps && typeof candidate.swaps === 'object' && !Array.isArray(candidate.swaps)) {
      result.swaps = candidate.swaps as Record<string, number>;
    }
    if (
      candidate.completedChecks &&
      typeof candidate.completedChecks === 'object' &&
      !Array.isArray(candidate.completedChecks)
    ) {
      result.completedChecks = candidate.completedChecks as Record<string, boolean>;
    }
    if (Array.isArray(candidate.history)) {
      result.history = candidate.history as QuickfireState['history'];
    }
    if (candidate.metrics && typeof candidate.metrics === 'object' && !Array.isArray(candidate.metrics)) {
      result.metrics = candidate.metrics as QuickfireState['metrics'];
    }

    if (Object.keys(result).length === 0) return null;
    return result;
  } catch {
    return null;
  }
}
