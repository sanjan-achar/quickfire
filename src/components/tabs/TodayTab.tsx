import { ArrowUpRight, CheckCircle2, RotateCcw, Sparkles, X } from 'lucide-react';
import { CustomizeDrawer } from '../CustomizeDrawer';
import { DayStrip } from '../DayStrip';
import { ExerciseCard } from '../ExerciseCard';
import { FallbackCard } from '../FallbackCard';
import { TimerCard } from '../TimerCard';
import { LEVELS, WEEKDAYS } from '../../data/workouts';
import type {
  LevelNumber,
  Modifiers,
  ResolvedExercise,
  RestPreset,
  WorkoutDayDef,
  WorkoutLogEntry,
} from '../../types';
import type { TimerPhase } from '../../hooks/useTimer';
import { getWeekdayForIndex } from '../../utils/date';

interface TodayTabProps {
  startDay: number;
  selectedDayIndex: number;
  onSelectDay: (idx: number) => void;
  workout: WorkoutDayDef;
  resolvedExercises: ResolvedExercise[];
  level: LevelNumber;
  onChangeLevel: (lvl: LevelNumber) => void;
  restPreset: RestPreset;
  onChangeRestPreset: (preset: RestPreset) => void;
  modifiers: Modifiers;
  onToggleModifier: (key: keyof Modifiers) => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  isWakeLockActive: boolean;
  history: WorkoutLogEntry[];
  timer: {
    remainingSecs: number;
    totalSecs: number;
    progressRatio: number;
    phase: TimerPhase;
    currentSet: number;
    targetSets: number;
    restRemainingSecs: number;
    startOrPause: () => void;
    nextSet: () => void;
    skipRest: () => void;
    reset: () => void;
  };
  isChecked: (exId: string) => boolean;
  onToggleCheck: (exId: string) => void;
  onClearDayChecks: () => void;
  onSwapExercise: (exIdx: number) => void;
  onOpenFocusMode: () => void;
  onOpenWarmup: () => void;
  onOpenLevelTest: () => void;
  onFinishLog: () => void;
  levelUpNudge: {
    key: string;
    canLevelUp: boolean;
    nextLevel: LevelNumber;
    canShortenRest: boolean;
    nextRest: RestPreset;
    currentLevel: LevelNumber;
  } | null;
  onAcceptLevelUp: () => void;
  onAcceptShortenRest: () => void;
  onDismissNudge: () => void;
}

export function TodayTab({
  startDay,
  selectedDayIndex,
  onSelectDay,
  workout,
  resolvedExercises,
  level,
  onChangeLevel,
  restPreset,
  onChangeRestPreset,
  modifiers,
  onToggleModifier,
  voiceEnabled,
  onToggleVoice,
  isWakeLockActive,
  history,
  timer,
  isChecked,
  onToggleCheck,
  onClearDayChecks,
  onSwapExercise,
  onOpenFocusMode,
  onOpenWarmup,
  onOpenLevelTest,
  onFinishLog,
  levelUpNudge,
  onAcceptLevelUp,
  onAcceptShortenRest,
  onDismissNudge,
}: TodayTabProps) {
  const weekdayName = WEEKDAYS[getWeekdayForIndex(startDay, selectedDayIndex)];
  const checkedCount = resolvedExercises.filter((ex) => isChecked(ex.id)).length;
  const allChecked = checkedCount === resolvedExercises.length && resolvedExercises.length > 0;
  const isWarmupSet = timer.currentSet === 1 && timer.phase !== 'rest';

  return (
    <div className="animate-fade-up space-y-4">
      {/* Compact 7-day selector strip */}
      <DayStrip
        startDay={startDay}
        selectedDayIndex={selectedDayIndex}
        onSelectDay={onSelectDay}
        history={history}
      />

      {/* Smart Level-Up Nudge Banner (after 3 Easy sessions) */}
      {levelUpNudge && (
        <div
          className="animate-fade-up flex flex-col gap-2.5 rounded-2xl border p-3.5 sm:flex-row sm:items-center sm:justify-between"
          style={{
            backgroundColor: 'var(--emerald-soft)',
            borderColor: 'rgba(40, 199, 111, 0.38)',
          }}
          role="status"
        >
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--emerald)' }} />
            <div className="text-xs leading-snug">
              <div className="font-bold" style={{ color: 'var(--emerald)' }}>
                Ready to level up!
              </div>
              <p className="mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                You logged 3 Easy sessions at Level {levelUpNudge.currentLevel} ({LEVELS[levelUpNudge.currentLevel].label}). Try stepping up intensity or shortening rest.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
            {levelUpNudge.canLevelUp && (
              <button
                type="button"
                onClick={onAcceptLevelUp}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-3 text-[11px] font-bold text-white"
                style={{ backgroundColor: 'var(--emerald)' }}
              >
                <span>Level {levelUpNudge.nextLevel}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            )}
            {levelUpNudge.canShortenRest && (
              <button
                type="button"
                onClick={onAcceptShortenRest}
                className="inline-flex min-h-[34px] items-center rounded-lg border px-2.5 text-[11px] font-bold"
                style={{
                  borderColor: 'rgba(40, 199, 111, 0.45)',
                  color: 'var(--emerald)',
                  backgroundColor: 'var(--surface)',
                }}
              >
                {levelUpNudge.nextRest}s rest
              </button>
            )}
            <button
              type="button"
              onClick={onDismissNudge}
              className="flex h-[34px] w-[34px] items-center justify-center rounded-lg"
              style={{ color: 'var(--muted)' }}
              aria-label="Dismiss nudge"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* 2-column sticky split on tablet/desktop (>= 768px) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-start md:gap-5 lg:gap-6">
        {/* LEFT: Sticky Timer & Controls */}
        <div className="space-y-4 md:sticky md:top-[84px] md:col-span-5 lg:col-span-5">
          {/* Workout Header */}
          <div className="px-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider"
                style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent-light)' }}
              >
                Day {selectedDayIndex + 1} · {weekdayName}
              </span>
              <span
                className="tabular-nums rounded-full px-2 py-0.5 text-[11px] font-semibold"
                style={{ backgroundColor: 'var(--elevated)', color: 'var(--muted)' }}
              >
                Lv {level} {LEVELS[level].label}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-[26px]">
              {workout.title}
            </h1>
            <p className="mt-1 text-xs leading-relaxed sm:text-[13px]" style={{ color: 'var(--muted)' }}>
              {workout.subtitle}
            </p>
          </div>

          <TimerCard
            remainingSecs={timer.remainingSecs}
            totalSecs={timer.totalSecs}
            progressRatio={timer.progressRatio}
            phase={timer.phase}
            currentSet={timer.currentSet}
            targetSets={timer.targetSets}
            restRemainingSecs={timer.restRemainingSecs}
            restPreset={restPreset}
            onChangeRestPreset={onChangeRestPreset}
            voiceEnabled={voiceEnabled}
            onToggleVoice={onToggleVoice}
            isWakeLockActive={isWakeLockActive}
            isMicro={modifiers.micro}
            onStartPause={timer.startOrPause}
            onNextSet={timer.nextSet}
            onSkipRest={timer.skipRest}
            onReset={timer.reset}
            onOpenFocusMode={onOpenFocusMode}
            onOpenWarmup={onOpenWarmup}
            onFinishLog={onFinishLog}
          />

          {/* Mobile: Customize Drawer directly below timer */}
          <div className="md:hidden">
            <CustomizeDrawer
              level={level}
              onChangeLevel={onChangeLevel}
              modifiers={modifiers}
              onToggleModifier={onToggleModifier}
              onOpenLevelTest={onOpenLevelTest}
            />
          </div>
        </div>

        {/* RIGHT: Interactive Circuit + Fallback */}
        <div className="space-y-4 md:col-span-7 lg:col-span-7">
          {/* Desktop: Customize Drawer sits cleanly at top of right column */}
          <div className="hidden md:block">
            <CustomizeDrawer
              level={level}
              onChangeLevel={onChangeLevel}
              modifiers={modifiers}
              onToggleModifier={onToggleModifier}
              onOpenLevelTest={onOpenLevelTest}
            />
          </div>

          {/* Circuit header */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <div>
              <h2 className="text-sm font-bold sm:text-base">
                Set {timer.currentSet} Circuit
              </h2>
              <p className="tabular-nums text-[11px]" style={{ color: 'var(--muted)' }}>
                {checkedCount} of {resolvedExercises.length} complete · Tap title for form cues
              </p>
            </div>

            <div className="flex items-center gap-2">
              {allChecked && (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold"
                  style={{ backgroundColor: 'var(--emerald-soft)', color: 'var(--emerald)' }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  All done!
                </span>
              )}
              {checkedCount > 0 && (
                <button
                  type="button"
                  onClick={onClearDayChecks}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold transition hover:opacity-90"
                  style={{ backgroundColor: 'var(--elevated)', color: 'var(--muted)' }}
                >
                  <RotateCcw className="h-3 w-3" />
                  Clear ticks
                </button>
              )}
            </div>
          </div>

          {/* Exercise cards list */}
          <div className="space-y-2.5">
            {resolvedExercises.map((ex, idx) => (
              <ExerciseCard
                key={`${workout.dayNum}-${ex.id}`}
                exercise={ex}
                index={idx}
                currentSet={timer.currentSet}
                checked={isChecked(ex.id)}
                onToggleCheck={() => onToggleCheck(ex.id)}
                onSwap={() => onSwapExercise(idx)}
                isWarmupSet={isWarmupSet}
              />
            ))}
          </div>

          {/* Collapsible "Can't Today?" Fallback Card */}
          <FallbackCard workout={workout} />
        </div>
      </div>
    </div>
  );
}
