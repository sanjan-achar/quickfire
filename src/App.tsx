import { useCallback, useMemo, useRef, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { BottomNav } from './components/BottomNav';
import { CheckInModal } from './components/CheckInModal';
import { ConfirmModal } from './components/ConfirmModal';
import { FocusModeModal } from './components/FocusModeModal';
import { Header } from './components/Header';
import { LevelTestModal } from './components/LevelTestModal';
import { LogTab } from './components/tabs/LogTab';
import { PlanTab } from './components/tabs/PlanTab';
import { TodayTab } from './components/tabs/TodayTab';
import { WeekTab } from './components/tabs/WeekTab';
import { ToastStack } from './components/Toast';
import { WarmupModal } from './components/WarmupModal';
import { resolveExercise, WORKOUTS } from './data/workouts';
import { useCloudAuth } from './hooks/useCloudAuth';
import { useQuickfireStore } from './hooks/useQuickfireStore';
import { useTimer } from './hooks/useTimer';
import { useWakeLock } from './hooks/useWakeLock';
import type { LevelNumber, RpeRating, TabId } from './types';
import { playChime } from './utils/audio';
import { calculateStreaks, getDateForDayIndex, toDateISO } from './utils/date';
import { exportStateAsJSON, parseImportedJSON } from './utils/exportImport';

interface ToastItem {
  id: number;
  message: string;
}

export function App() {
  const store = useQuickfireStore();
  const { state } = store;

  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [focusOpen, setFocusOpen] = useState(false);
  const [warmupOpen, setWarmupOpen] = useState(false);
  const [levelTestOpen, setLevelTestOpen] = useState(false);
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [pendingCheckInStats, setPendingCheckInStats] = useState<{
    elapsedSecs: number;
    setsCompleted: number;
  }>({ elapsedSecs: 0, setsCompleted: 1 });
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef(0);

  const pushToast = useCallback((message: string) => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  const cloudAuth = useCloudAuth({
    state,
    onApplyCloudState: store.importStatePatch,
    onNotify: pushToast,
  });

  const currentWorkout = WORKOUTS[state.selectedDayIndex] ?? WORKOUTS[0];
  const activeDateISO = toDateISO(getDateForDayIndex(state.startDay, state.selectedDayIndex));

  const resolvedExercises = useMemo(() => {
    return currentWorkout.exercises.map((ex, idx) => {
      const swapKey = `${currentWorkout.dayNum}-${idx}`;
      const swapIdx = state.swaps[swapKey] ?? 0;
      return resolveExercise(ex, swapIdx, state.level, state.modifiers);
    });
  }, [currentWorkout, state.swaps, state.level, state.modifiers]);

  const handleTimerFinish = useCallback((stats: { elapsedSecs: number; setsCompleted: number }) => {
    setPendingCheckInStats(stats);
    setCheckInOpen(true);
  }, []);

  const timer = useTimer({
    isMicro: state.modifiers.micro,
    restPreset: state.restPreset,
    soundEnabled: state.soundEnabled,
    voiceEnabled: state.voiceCoach,
    workoutTitle: currentWorkout.title,
    onFinish: handleTimerFinish,
  });

  // Automatically keep the screen awake while timer is running or in Focus Mode
  const isWakeLockActive = useWakeLock(timer.isActive || focusOpen);

  const streaks = useMemo(
    () => calculateStreaks(state.history, state.startDay),
    [state.history, state.startDay]
  );

  const openManualCheckIn = useCallback(() => {
    setPendingCheckInStats({
      elapsedSecs: timer.elapsedSecs > 0 ? timer.elapsedSecs : timer.totalSecs,
      setsCompleted: timer.currentSet,
    });
    setCheckInOpen(true);
  }, [timer.elapsedSecs, timer.totalSecs, timer.currentSet]);

  const handleSaveCheckIn = useCallback(
    (data: { rpe: RpeRating; setsCompleted: number; estimatedCalories: number; durationSecs: number }) => {
      store.logWorkout({
        dayNum: currentWorkout.dayNum,
        workoutTitle: currentWorkout.title,
        rpe: data.rpe,
        setsCompleted: data.setsCompleted,
        estimatedCalories: data.estimatedCalories,
        durationSecs: data.durationSecs,
        dateISO: toDateISO(),
      });
      playChime('finish', state.soundEnabled);
      pushToast(`Logged ${currentWorkout.short} (${data.rpe}) · ~${data.estimatedCalories} kcal`);
    },
    [store, currentWorkout, state.soundEnabled, pushToast]
  );

  const handleToggleCheck = useCallback(
    (exId: string) => {
      store.toggleExerciseCheck(activeDateISO, currentWorkout.dayNum, timer.currentSet, exId);
      playChime('check', state.soundEnabled);
    },
    [store, activeDateISO, currentWorkout.dayNum, timer.currentSet, state.soundEnabled]
  );

  const handleIsChecked = useCallback(
    (exId: string) =>
      store.isExerciseChecked(activeDateISO, currentWorkout.dayNum, timer.currentSet, exId),
    [store, activeDateISO, currentWorkout.dayNum, timer.currentSet]
  );

  const handleSwapExercise = useCallback(
    (exIdx: number) => {
      store.cycleSwap(currentWorkout.dayNum, exIdx);
      pushToast('Swapped exercise alternative');
    },
    [store, currentWorkout.dayNum, pushToast]
  );

  const handleApplyLevel = useCallback(
    (lvl: LevelNumber) => {
      store.setLevel(lvl);
      pushToast(`Difficulty set to Level ${lvl}`);
    },
    [store, pushToast]
  );

  const handleImportFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        const text = typeof reader.result === 'string' ? reader.result : '';
        const patch = parseImportedJSON(text);
        if (!patch) {
          pushToast('Invalid Quickfire backup JSON');
          return;
        }
        store.importStatePatch(patch);
        pushToast('Backup imported successfully!');
      };
      reader.onerror = () => pushToast('Could not read file');
      reader.readAsText(file);
    },
    [store, pushToast]
  );

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        theme={state.theme}
        onToggleTheme={store.toggleTheme}
        soundEnabled={state.soundEnabled}
        onToggleSound={() => {
          store.toggleSound();
          pushToast(state.soundEnabled ? 'Chimes muted' : 'Chimes enabled');
        }}
        streak={streaks.current}
        syncStatus={cloudAuth.syncStatus}
        user={cloudAuth.user}
        onOpenAuth={() => setAuthOpen(true)}
      />

      <main className="safe-pb-nav mx-auto w-full max-w-6xl flex-1 px-4 pt-4 md:px-6 md:pt-6">
        {activeTab === 'today' && (
          <TodayTab
            startDay={state.startDay}
            selectedDayIndex={state.selectedDayIndex}
            onSelectDay={(idx) => {
              store.setSelectedDayIndex(idx);
              if (timer.phase === 'idle' || timer.phase === 'finished') {
                timer.reset();
              }
            }}
            workout={currentWorkout}
            resolvedExercises={resolvedExercises}
            level={state.level}
            onChangeLevel={handleApplyLevel}
            restPreset={state.restPreset}
            onChangeRestPreset={(preset) => {
              store.setRestPreset(preset);
              pushToast(preset === 0 ? 'Rest set to Open (self-paced)' : `Auto-rest set to ${preset}s`);
            }}
            modifiers={state.modifiers}
            onToggleModifier={(key) => {
              store.toggleModifier(key);
              if (key === 'micro') {
                pushToast(state.modifiers.micro ? 'Switched back to 15:00' : '5-Min Micro active (05:00)');
              }
            }}
            voiceEnabled={state.voiceCoach}
            onToggleVoice={() => {
              store.toggleVoiceCoach();
              pushToast(state.voiceCoach ? 'Voice Coach off' : 'Voice Coach on');
            }}
            isWakeLockActive={isWakeLockActive}
            history={state.history}
            timer={timer}
            isChecked={handleIsChecked}
            onToggleCheck={handleToggleCheck}
            onClearDayChecks={() => {
              store.clearDayChecks(activeDateISO, currentWorkout.dayNum);
              pushToast('Cleared today’s checkmarks');
            }}
            onSwapExercise={handleSwapExercise}
            onOpenFocusMode={() => setFocusOpen(true)}
            onOpenWarmup={() => setWarmupOpen(true)}
            onOpenLevelTest={() => setLevelTestOpen(true)}
            onFinishLog={openManualCheckIn}
            levelUpNudge={store.levelUpNudge}
            onAcceptLevelUp={() => {
              if (!store.levelUpNudge) return;
              store.setLevel(store.levelUpNudge.nextLevel);
              pushToast(`Leveled up to Level ${store.levelUpNudge.nextLevel}!`);
            }}
            onAcceptShortenRest={() => {
              if (!store.levelUpNudge) return;
              store.setRestPreset(store.levelUpNudge.nextRest);
              store.dismissNudge(store.levelUpNudge.key);
              pushToast(`Rest shortened to ${store.levelUpNudge.nextRest}s`);
            }}
            onDismissNudge={() => {
              if (store.levelUpNudge) store.dismissNudge(store.levelUpNudge.key);
            }}
          />
        )}

        {activeTab === 'week' && (
          <WeekTab
            startDay={state.startDay}
            onChangeStartDay={(day) => {
              store.setStartDay(day);
              pushToast('Updated Day 1 start day');
            }}
            history={state.history}
            onJumpToWorkout={(idx) => {
              store.setSelectedDayIndex(idx);
              setActiveTab('today');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'log' && (
          <LogTab
            startDay={state.startDay}
            history={state.history}
            metrics={state.metrics}
            onSaveDailyMetric={(dateISO, patch) => {
              store.saveDailyMetric(dateISO, patch);
              pushToast(patch.steps !== undefined ? 'Steps saved!' : 'Weight logged!');
            }}
            onDeleteEntry={(id) => {
              store.deleteHistoryEntry(id);
              pushToast('Session removed');
            }}
            onRequestClearAll={() => setClearConfirmOpen(true)}
            onExportJSON={() => {
              exportStateAsJSON(state);
              pushToast('Exported JSON backup');
            }}
            onImportJSON={handleImportFile}
            user={cloudAuth.user}
            syncStatus={cloudAuth.syncStatus}
            lastSyncedAt={cloudAuth.lastSyncedAt}
            onOpenAuth={() => setAuthOpen(true)}
          />
        )}

        {activeTab === 'plan' && (
          <PlanTab
            currentWeek={state.currentWeek}
            onChangeWeek={(week) => {
              store.setCurrentWeek(week);
              pushToast(`Active week set to Week ${week}`);
            }}
            onOpenLevelTest={() => setLevelTestOpen(true)}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Modals & Overlays */}
      <FocusModeModal
        open={focusOpen}
        onClose={() => setFocusOpen(false)}
        workoutTitle={currentWorkout.title}
        remainingSecs={timer.remainingSecs}
        progressRatio={timer.progressRatio}
        phase={timer.phase}
        currentSet={timer.currentSet}
        targetSets={timer.targetSets}
        restRemainingSecs={timer.restRemainingSecs}
        isWakeLockActive={isWakeLockActive}
        exercises={resolvedExercises}
        isChecked={handleIsChecked}
        onToggleCheck={handleToggleCheck}
        onStartPause={timer.startOrPause}
        onNextSet={timer.nextSet}
        onSkipRest={timer.skipRest}
        onReset={timer.reset}
      />

      <WarmupModal
        open={warmupOpen}
        onClose={() => setWarmupOpen(false)}
        soundEnabled={state.soundEnabled}
        voiceEnabled={state.voiceCoach}
      />

      <LevelTestModal
        open={levelTestOpen}
        onClose={() => setLevelTestOpen(false)}
        onApplyLevel={handleApplyLevel}
      />

      <CheckInModal
        open={checkInOpen}
        onClose={() => setCheckInOpen(false)}
        workoutTitle={currentWorkout.title}
        level={state.level}
        elapsedSecs={pendingCheckInStats.elapsedSecs}
        initialSets={pendingCheckInStats.setsCompleted}
        onSave={handleSaveCheckIn}
      />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        user={cloudAuth.user}
        syncStatus={cloudAuth.syncStatus}
        lastSyncedAt={cloudAuth.lastSyncedAt}
        onSignIn={cloudAuth.signIn}
        onRegister={cloudAuth.register}
        onSignOut={cloudAuth.signOut}
        onManualSync={cloudAuth.manualSync}
      />

      <ConfirmModal
        open={clearConfirmOpen}
        title="Clear All Workout History?"
        description="This permanently removes your logged sessions and resets your streak. Export a JSON backup first if you want to keep a copy."
        confirmLabel="Clear History"
        onCancel={() => setClearConfirmOpen(false)}
        onConfirm={() => {
          store.clearHistory();
          setClearConfirmOpen(false);
          pushToast('Workout history cleared');
        }}
      />

      <ToastStack items={toasts} />
    </div>
  );
}

export default App;
