import { useCallback, useEffect, useRef, useState } from 'react';
import type { RestPreset } from '../types';
import { cancelSpeech, playChime, speakCue, unlockAudio } from '../utils/audio';

export type TimerPhase = 'idle' | 'running' | 'rest' | 'paused' | 'finished';

interface UseTimerOptions {
  isMicro: boolean;
  restPreset: RestPreset;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  workoutTitle: string;
  onFinish: (stats: { elapsedSecs: number; setsCompleted: number }) => void;
}

export function useTimer({
  isMicro,
  restPreset,
  soundEnabled,
  voiceEnabled,
  workoutTitle,
  onFinish,
}: UseTimerOptions) {
  const totalSecs = isMicro ? 5 * 60 : 15 * 60;
  const targetSets = isMicro ? 1 : 3;

  const [remainingSecs, setRemainingSecs] = useState(totalSecs);
  const [phase, setPhase] = useState<TimerPhase>('idle');
  const [currentSet, setCurrentSet] = useState(1);
  const [restRemainingSecs, setRestRemainingSecs] = useState(0);

  // Refs keep interval callbacks 100% pure (no side effects inside React state updaters)
  const remainingRef = useRef(totalSecs);
  const restRef = useRef(0);
  const phaseRef = useRef<TimerPhase>('idle');
  const currentSetRef = useRef(1);
  const halfwayFiredRef = useRef(false);
  const tenSecFiredRef = useRef(false);
  const resumePhaseRef = useRef<'running' | 'rest'>('running');

  const onFinishRef = useRef(onFinish);
  const soundRef = useRef(soundEnabled);
  const voiceRef = useRef(voiceEnabled);
  const restPresetRef = useRef(restPreset);
  const totalSecsRef = useRef(totalSecs);
  const workoutTitleRef = useRef(workoutTitle);

  useEffect(() => { onFinishRef.current = onFinish; }, [onFinish]);
  useEffect(() => { soundRef.current = soundEnabled; }, [soundEnabled]);
  useEffect(() => { voiceRef.current = voiceEnabled; }, [voiceEnabled]);
  useEffect(() => { restPresetRef.current = restPreset; }, [restPreset]);
  useEffect(() => { totalSecsRef.current = totalSecs; }, [totalSecs]);
  useEffect(() => { workoutTitleRef.current = workoutTitle; }, [workoutTitle]);
  useEffect(() => { remainingRef.current = remainingSecs; }, [remainingSecs]);
  useEffect(() => { restRef.current = restRemainingSecs; }, [restRemainingSecs]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { currentSetRef.current = currentSet; }, [currentSet]);

  // Reset cleanly when 5-Min Micro toggles while idle/finished
  useEffect(() => {
    if (phaseRef.current === 'idle' || phaseRef.current === 'finished') {
      remainingRef.current = totalSecs;
      restRef.current = 0;
      currentSetRef.current = 1;
      halfwayFiredRef.current = false;
      tenSecFiredRef.current = false;
      setRemainingSecs(totalSecs);
      setRestRemainingSecs(0);
      setCurrentSet(1);
      setPhase('idle');
    }
  }, [totalSecs]);

  // Main 1-second tick loop (strict-mode safe)
  useEffect(() => {
    if (phase !== 'running' && phase !== 'rest') return;

    const id = window.setInterval(() => {
      const nextMain = Math.max(0, remainingRef.current - 1);
      remainingRef.current = nextMain;
      setRemainingSecs(nextMain);

      const halfMark = Math.floor(totalSecsRef.current / 2);
      if (!halfwayFiredRef.current && nextMain === halfMark && nextMain > 30) {
        halfwayFiredRef.current = true;
        playChime('tick', soundRef.current);
        speakCue('Halfway there. Keep your form crisp and steady.', voiceRef.current);
      }

      if (!tenSecFiredRef.current && nextMain === 10) {
        tenSecFiredRef.current = true;
        playChime('tick', soundRef.current);
        speakCue('Ten seconds left. Finish strong!', voiceRef.current);
      }

      if (nextMain === 0) {
        window.clearInterval(id);
        restRef.current = 0;
        phaseRef.current = 'finished';
        setRestRemainingSecs(0);
        setPhase('finished');
        playChime('finish', soundRef.current);
        speakCue('Time! Workout complete. Great consistency today.', voiceRef.current);
        onFinishRef.current({
          elapsedSecs: totalSecsRef.current,
          setsCompleted: currentSetRef.current,
        });
        return;
      }

      if (phaseRef.current === 'rest') {
        const nextRest = Math.max(0, restRef.current - 1);
        restRef.current = nextRest;
        setRestRemainingSecs(nextRest);

        if (nextRest <= 3 && nextRest >= 1) {
          playChime('tick', soundRef.current);
        }
        if (nextRest === 0) {
          phaseRef.current = 'running';
          setPhase('running');
          playChime('restEnd', soundRef.current);
          speakCue(`Rest complete. Begin set ${currentSetRef.current}.`, voiceRef.current);
        }
      }
    }, 1000);

    return () => window.clearInterval(id);
  }, [phase]);

  const startOrPause = useCallback(() => {
    unlockAudio();
    const currentPhase = phaseRef.current;

    if (currentPhase === 'running' || currentPhase === 'rest') {
      resumePhaseRef.current = currentPhase;
      phaseRef.current = 'paused';
      setPhase('paused');
      cancelSpeech();
      return;
    }

    if (currentPhase === 'paused') {
      phaseRef.current = resumePhaseRef.current;
      setPhase(resumePhaseRef.current);
      playChime('start', soundRef.current);
      return;
    }

    if (currentPhase === 'finished') {
      remainingRef.current = totalSecsRef.current;
      restRef.current = 0;
      currentSetRef.current = 1;
      halfwayFiredRef.current = false;
      tenSecFiredRef.current = false;
      setRemainingSecs(totalSecsRef.current);
      setRestRemainingSecs(0);
      setCurrentSet(1);
    }

    phaseRef.current = 'running';
    setPhase('running');
    playChime('start', soundRef.current);
    const intro =
      currentSetRef.current === 1
        ? `Starting ${workoutTitleRef.current}. Set 1, half-speed warm-up.`
        : `Starting set ${currentSetRef.current}.`;
    speakCue(intro, voiceRef.current);
  }, []);

  const nextSet = useCallback(() => {
    unlockAudio();
    const upcoming = currentSetRef.current + 1;
    currentSetRef.current = upcoming;
    setCurrentSet(upcoming);

    const preset = restPresetRef.current;
    if (preset > 0 && remainingRef.current > preset && phaseRef.current !== 'finished') {
      restRef.current = preset;
      phaseRef.current = 'rest';
      setRestRemainingSecs(preset);
      setPhase('rest');
      playChime('restStart', soundRef.current);
      speakCue(`Nice set! Rest for ${preset} seconds. Set ${upcoming} is next.`, voiceRef.current);
    } else {
      restRef.current = 0;
      setRestRemainingSecs(0);
      if (phaseRef.current === 'idle' || phaseRef.current === 'rest') {
        phaseRef.current = 'running';
        setPhase('running');
      }
      playChime('nextSet', soundRef.current);
      speakCue(`Set ${upcoming}. Let's go.`, voiceRef.current);
    }
  }, []);

  const skipRest = useCallback(() => {
    unlockAudio();
    restRef.current = 0;
    phaseRef.current = 'running';
    setRestRemainingSecs(0);
    setPhase('running');
    playChime('restEnd', soundRef.current);
    speakCue(`Starting set ${currentSetRef.current}.`, voiceRef.current);
  }, []);

  const reset = useCallback(() => {
    cancelSpeech();
    remainingRef.current = totalSecsRef.current;
    restRef.current = 0;
    currentSetRef.current = 1;
    phaseRef.current = 'idle';
    halfwayFiredRef.current = false;
    tenSecFiredRef.current = false;
    setRemainingSecs(totalSecsRef.current);
    setRestRemainingSecs(0);
    setCurrentSet(1);
    setPhase('idle');
  }, []);

  const elapsedSecs = Math.max(0, totalSecs - remainingSecs);
  const progressRatio = totalSecs > 0 ? Math.max(0, Math.min(1, remainingSecs / totalSecs)) : 0;
  const isActive = phase === 'running' || phase === 'rest';

  return {
    totalSecs,
    targetSets,
    remainingSecs,
    elapsedSecs,
    progressRatio,
    phase,
    isActive,
    currentSet,
    setCurrentSet,
    restRemainingSecs,
    startOrPause,
    nextSet,
    skipRest,
    reset,
  };
}
