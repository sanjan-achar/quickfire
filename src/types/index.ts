export type ThemeMode = 'dark' | 'light';

export type TabId = 'today' | 'week' | 'log' | 'plan';

export type RpeRating = 'Easy' | 'Solid' | 'Tough';

export type RestPreset = 0 | 30 | 45 | 60;

export type LevelNumber = 1 | 2 | 3 | 4 | 5;

export interface LevelConfig {
  level: LevelNumber;
  label: string;
  mult: number;
  calPerMin: number;
  description: string;
}

export interface Modifiers {
  /** No Pushups (ON by default): swaps pushups/pullups & hard floor planks for beginner-friendly alternatives */
  noPushups: boolean;
  /** 5-Min Micro: switches timer to 05:00 and targets 1 crisp set */
  micro: boolean;
  /** Silent (No Jumping): zero-impact apartment-friendly swaps */
  silent: boolean;
  /** Standing Only: removes floor-based exercises */
  standing: boolean;
}

export interface ExerciseVariant {
  name: string;
  type?: 'reps' | 'secs';
  base: number;
  posture: string;
  breathing: string;
  targets: string;
}

export interface ExerciseSwap {
  name: string;
  type: 'reps' | 'secs';
  base: number;
  posture: string;
  breathing: string;
  targets: string;
}

export interface ExerciseDef {
  id: string;
  name: string;
  type: 'reps' | 'secs';
  base: number;
  posture: string;
  breathing: string;
  targets: string;
  /** Used when `noPushups` modifier is enabled */
  noPushups?: ExerciseVariant;
  /** Used when `silent` modifier is enabled */
  silent?: ExerciseVariant;
  /** Used when `standing` modifier is enabled */
  standing?: ExerciseVariant;
  swaps: ExerciseSwap[];
}

export interface ResolvedExercise {
  id: string;
  name: string;
  type: 'reps' | 'secs';
  scaledAmount: number;
  unitLabel: string;
  posture: string;
  breathing: string;
  targets: string;
  badge: string | null;
  swapIndex: number;
  totalOptions: number;
  isSwapped: boolean;
}

export interface WorkoutDayDef {
  dayNum: number; // 1..7
  title: string;
  short: string;
  focusTag: string;
  subtitle: string;
  fallbackTitle: string;
  fallback: string;
  fallbackDuration: string;
  exercises: ExerciseDef[];
}

export interface WarmupMove {
  name: string;
  durationSecs: number;
  cue: string;
}

export interface RoadmapPhase {
  id: string;
  weeks: number[];
  badge: string;
  title: string;
  restGuide: string;
  desc: string;
  highlight?: boolean;
}

export interface WorkoutLogEntry {
  id: string;
  dateISO: string; // YYYY-MM-DD
  completedAt: string; // ISO timestamp
  dayNum: number;
  workoutTitle: string;
  level: LevelNumber;
  rpe: RpeRating;
  durationSecs: number;
  setsCompleted: number;
  estimatedCalories: number;
  isMicro: boolean;
  restPreset: RestPreset;
  /** Reserved for future v2 Garmin Connect sync */
  syncStatus?: 'local' | 'synced' | 'pending';
  externalId?: string;
}

export interface DailyMetricEntry {
  dateISO: string; // YYYY-MM-DD
  steps?: number;
  weightKg?: number;
  updatedAt: string;
}

export interface QuickfireState {
  version: number;
  theme: ThemeMode;
  voiceCoach: boolean;
  soundEnabled: boolean;
  /** 0 = Sunday, 1 = Monday, ..., 6 = Saturday */
  startDay: number;
  selectedDayIndex: number; // 0..6 relative to startDay
  level: LevelNumber;
  restPreset: RestPreset;
  currentWeek: number;
  modifiers: Modifiers;
  /** Key: `${dayNum}-${exIdx}`, value: 0 (default) .. swaps.length */
  swaps: Record<string, number>;
  /** Key: `${dateISO}-${dayNum}-${setNum}-${exId}`, value: boolean */
  completedChecks: Record<string, boolean>;
  history: WorkoutLogEntry[];
  metrics: Record<string, DailyMetricEntry>;
  /** Dismissed level-up nudge key so users aren't nagged repeatedly for the same streak */
  dismissedNudgeKey: string | null;
}

/** Modular sync adapter contract so v2 Garmin Connect API sync can drop in seamlessly */
export interface FitnessSyncAdapter {
  readonly providerName: string;
  isConnected: () => boolean;
  pushWorkout: (entry: WorkoutLogEntry) => Promise<{ externalId: string } | null>;
  pullDailyMetrics: (dateISO: string) => Promise<Partial<DailyMetricEntry> | null>;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
}

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'offline';
