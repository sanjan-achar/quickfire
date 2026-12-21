import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  DailyMetricEntry,
  FitnessSyncAdapter,
  LevelNumber,
  Modifiers,
  QuickfireState,
  RestPreset,
  RpeRating,
  ThemeMode,
  WorkoutLogEntry,
} from '../types';
import { WORKOUTS } from '../data/workouts';
import { getTodayDayIndex, toDateISO } from '../utils/date';

export const STORAGE_KEY = 'quickfire_state_v1';

/**
 * Local-only stub implementing FitnessSyncAdapter.
 * Replace or wrap with a Garmin Connect OAuth/REST adapter in v2 without touching UI components.
 */
export const localOnlySyncAdapter: FitnessSyncAdapter = {
  providerName: 'local',
  isConnected: () => false,
  pushWorkout: async () => null,
  pullDailyMetrics: async () => null,
};

function createDefaultState(): QuickfireState {
  const startDay = 1; // Monday
  return {
    version: 1,
    theme: 'dark',
    voiceCoach: false,
    soundEnabled: true,
    startDay,
    selectedDayIndex: getTodayDayIndex(startDay),
    level: 1,
    restPreset: 0,
    currentWeek: 1,
    modifiers: {
      noPushups: true, // ON by default per Quickfire beginner spec
      micro: false,
      silent: false,
      standing: false,
    },
    swaps: {},
    completedChecks: {},
    history: [],
    metrics: {},
    dismissedNudgeKey: null,
  };
}

function loadInitialState(): QuickfireState {
  const fallback = createDefaultState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<QuickfireState>;
    const startDay =
      typeof parsed.startDay === 'number' && parsed.startDay >= 0 && parsed.startDay <= 6
        ? parsed.startDay
        : fallback.startDay;
    return {
      ...fallback,
      ...parsed,
      startDay,
      selectedDayIndex: getTodayDayIndex(startDay),
      modifiers: {
        ...fallback.modifiers,
        ...(parsed.modifiers ?? {}),
      },
      swaps: parsed.swaps ?? {},
      completedChecks: parsed.completedChecks ?? {},
      history: Array.isArray(parsed.history) ? parsed.history : [],
      metrics: parsed.metrics ?? {},
    };
  } catch {
    return fallback;
  }
}

export function useQuickfireStore(syncAdapter: FitnessSyncAdapter = localOnlySyncAdapter) {
  const [state, setState] = useState<QuickfireState>(loadInitialState);

  // Persist every state change to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota or privacy mode fallback
    }
  }, [state]);

  // Apply theme attribute & mobile browser theme-color meta tag
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    const meta = document.getElementById('meta-theme-color');
    if (meta) {
      meta.setAttribute('content', state.theme === 'light' ? '#f8fbfa' : '#0e2336');
    }
  }, [state.theme]);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((s) => ({ ...s, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const toggleVoiceCoach = useCallback(() => {
    setState((s) => ({ ...s, voiceCoach: !s.voiceCoach }));
  }, []);

  const toggleSound = useCallback(() => {
    setState((s) => ({ ...s, soundEnabled: !s.soundEnabled }));
  }, []);

  const setSelectedDayIndex = useCallback((idx: number) => {
    setState((s) => ({ ...s, selectedDayIndex: Math.max(0, Math.min(6, idx)) }));
  }, []);

  const setStartDay = useCallback((startDay: number) => {
    const safeDay = ((startDay % 7) + 7) % 7;
    setState((s) => ({
      ...s,
      startDay: safeDay,
      selectedDayIndex: getTodayDayIndex(safeDay),
    }));
  }, []);

  const setLevel = useCallback((level: LevelNumber) => {
    setState((s) => ({ ...s, level, dismissedNudgeKey: null }));
  }, []);

  const setRestPreset = useCallback((restPreset: RestPreset) => {
    setState((s) => ({ ...s, restPreset }));
  }, []);

  const setCurrentWeek = useCallback((week: number) => {
    setState((s) => ({ ...s, currentWeek: Math.max(1, Math.min(8, week)) }));
  }, []);

  const toggleModifier = useCallback((key: keyof Modifiers) => {
    setState((s) => ({
      ...s,
      modifiers: {
        ...s.modifiers,
        [key]: !s.modifiers[key],
      },
    }));
  }, []);

  const cycleSwap = useCallback((dayNum: number, exIdx: number) => {
    const workout = WORKOUTS.find((w) => w.dayNum === dayNum);
    const ex = workout?.exercises[exIdx];
    if (!ex || ex.swaps.length === 0) return 0;
    const totalOptions = 1 + ex.swaps.length;
    const key = `${dayNum}-${exIdx}`;
    let nextIdx = 0;
    setState((s) => {
      nextIdx = ((s.swaps[key] ?? 0) + 1) % totalOptions;
      return {
        ...s,
        swaps: {
          ...s.swaps,
          [key]: nextIdx,
        },
      };
    });
    return nextIdx;
  }, []);

  const toggleExerciseCheck = useCallback(
    (dateISO: string, dayNum: number, setNum: number, exId: string) => {
      const key = `${dateISO}-${dayNum}-${setNum}-${exId}`;
      setState((s) => ({
        ...s,
        completedChecks: {
          ...s.completedChecks,
          [key]: !s.completedChecks[key],
        },
      }));
    },
    []
  );

  const isExerciseChecked = useCallback(
    (dateISO: string, dayNum: number, setNum: number, exId: string) => {
      const key = `${dateISO}-${dayNum}-${setNum}-${exId}`;
      return Boolean(state.completedChecks[key]);
    },
    [state.completedChecks]
  );

  const clearDayChecks = useCallback((dateISO: string, dayNum: number) => {
    const prefix = `${dateISO}-${dayNum}-`;
    setState((s) => {
      const next: Record<string, boolean> = {};
      for (const [k, v] of Object.entries(s.completedChecks)) {
        if (!k.startsWith(prefix)) next[k] = v;
      }
      return { ...s, completedChecks: next };
    });
  }, []);

  const logWorkout = useCallback(
    (input: {
      dayNum: number;
      workoutTitle: string;
      rpe: RpeRating;
      durationSecs: number;
      setsCompleted: number;
      estimatedCalories: number;
      dateISO?: string;
    }) => {
      const entryDate = input.dateISO ?? toDateISO();
      const entry: WorkoutLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        dateISO: entryDate,
        completedAt: new Date().toISOString(),
        dayNum: input.dayNum,
        workoutTitle: input.workoutTitle,
        level: state.level,
        rpe: input.rpe,
        durationSecs: Math.max(30, Math.round(input.durationSecs)),
        setsCompleted: Math.max(1, input.setsCompleted),
        estimatedCalories: Math.max(5, Math.round(input.estimatedCalories)),
        isMicro: state.modifiers.micro,
        restPreset: state.restPreset,
        syncStatus: syncAdapter.isConnected() ? 'pending' : 'local',
      };

      setState((s) => ({
        ...s,
        history: [entry, ...s.history],
      }));

      // Modular sync hook — future Garmin Connect integration pushes here
      if (syncAdapter.isConnected()) {
        void syncAdapter.pushWorkout(entry).then((res) => {
          if (!res) return;
          setState((s) => ({
            ...s,
            history: s.history.map((h) =>
              h.id === entry.id ? { ...h, syncStatus: 'synced', externalId: res.externalId } : h
            ),
          }));
        });
      }

      return entry;
    },
    [state.level, state.modifiers.micro, state.restPreset, syncAdapter]
  );

  const deleteHistoryEntry = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      history: s.history.filter((h) => h.id !== id),
    }));
  }, []);

  const clearHistory = useCallback(() => {
    setState((s) => ({
      ...s,
      history: [],
      dismissedNudgeKey: null,
    }));
  }, []);

  const saveDailyMetric = useCallback((dateISO: string, patch: { steps?: number; weightKg?: number }) => {
    setState((s) => {
      const prev: DailyMetricEntry = s.metrics[dateISO] ?? {
        dateISO,
        updatedAt: new Date().toISOString(),
      };
      return {
        ...s,
        metrics: {
          ...s.metrics,
          [dateISO]: {
            ...prev,
            ...(patch.steps !== undefined ? { steps: patch.steps } : {}),
            ...(patch.weightKg !== undefined ? { weightKg: patch.weightKg } : {}),
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const importStatePatch = useCallback((patch: Partial<QuickfireState>) => {
    setState((s) => ({
      ...s,
      ...patch,
      modifiers: patch.modifiers ? { ...s.modifiers, ...patch.modifiers } : s.modifiers,
      history: patch.history ?? s.history,
      metrics: patch.metrics ?? s.metrics,
      swaps: patch.swaps ?? s.swaps,
      completedChecks: patch.completedChecks ?? s.completedChecks,
    }));
  }, []);

  const dismissNudge = useCallback((key: string) => {
    setState((s) => ({ ...s, dismissedNudgeKey: key }));
  }, []);

  /** Smart Level-Up Nudge: triggers after 3 consecutive "Easy" sessions at the current level */
  const levelUpNudge = useMemo(() => {
    const atLevel = state.history.filter((h) => h.level === state.level).slice(0, 3);
    if (atLevel.length < 3) return null;
    if (!atLevel.every((h) => h.rpe === 'Easy')) return null;

    const key = `${state.level}-${atLevel[0].id}`;
    if (state.dismissedNudgeKey === key) return null;

    const canLevelUp = state.level < 5;
    const canShortenRest = state.restPreset === 0 || state.restPreset > 30;
    const nextRest: RestPreset =
      state.restPreset === 0 ? 60 : state.restPreset === 60 ? 45 : 30;

    return {
      key,
      canLevelUp,
      nextLevel: Math.min(5, state.level + 1) as LevelNumber,
      canShortenRest,
      nextRest,
      currentLevel: state.level,
    };
  }, [state.history, state.level, state.restPreset, state.dismissedNudgeKey]);

  return {
    state,
    syncConnected: syncAdapter.isConnected(),
    setTheme,
    toggleTheme,
    toggleVoiceCoach,
    toggleSound,
    setSelectedDayIndex,
    setStartDay,
    setLevel,
    setRestPreset,
    setCurrentWeek,
    toggleModifier,
    cycleSwap,
    toggleExerciseCheck,
    isExerciseChecked,
    clearDayChecks,
    logWorkout,
    deleteHistoryEntry,
    clearHistory,
    saveDailyMetric,
    importStatePatch,
    dismissNudge,
    levelUpNudge,
  };
}
