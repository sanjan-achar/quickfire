import { CheckCircle2, Flame, Pause, Play, RotateCcw, SkipForward, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { WARMUP_MOVES } from '../data/workouts';
import { playChime, speakCue, unlockAudio } from '../utils/audio';

interface WarmupModalProps {
  open: boolean;
  onClose: () => void;
  soundEnabled: boolean;
  voiceEnabled: boolean;
}

export function WarmupModal({ open, onClose, soundEnabled, voiceEnabled }: WarmupModalProps) {
  const [moveIdx, setMoveIdx] = useState(0);
  const [secsLeft, setSecsLeft] = useState(WARMUP_MOVES[0].durationSecs);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);

  // Reset when opened
  useEffect(() => {
    if (open) {
      setMoveIdx(0);
      setSecsLeft(WARMUP_MOVES[0].durationSecs);
      setRunning(false);
      setDone(false);
    } else {
      setRunning(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open || !running || done) return;
    const id = window.setInterval(() => {
      setSecsLeft((prev) => {
        if (prev > 1) {
          if (prev <= 4) playChime('tick', soundEnabled);
          return prev - 1;
        }
        // Advance to next move
        if (moveIdx < WARMUP_MOVES.length - 1) {
          const next = moveIdx + 1;
          setMoveIdx(next);
          playChime('nextSet', soundEnabled);
          speakCue(`Next: ${WARMUP_MOVES[next].name}`, voiceEnabled);
          return WARMUP_MOVES[next].durationSecs;
        }
        setRunning(false);
        setDone(true);
        playChime('finish', soundEnabled);
        speakCue('Warm-up complete. Ready for Set 1!', voiceEnabled);
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [open, running, done, moveIdx, soundEnabled, voiceEnabled]);

  if (!open) return null;

  const currentMove = WARMUP_MOVES[moveIdx];
  const progressPct = done
    ? 100
    : ((moveIdx + (1 - secsLeft / currentMove.durationSecs)) / WARMUP_MOVES.length) * 100;

  const handleToggle = () => {
    unlockAudio();
    if (done) {
      setMoveIdx(0);
      setSecsLeft(WARMUP_MOVES[0].durationSecs);
      setDone(false);
      setRunning(true);
      playChime('start', soundEnabled);
      speakCue(`Starting warm-up: ${WARMUP_MOVES[0].name}`, voiceEnabled);
      return;
    }
    const nextRun = !running;
    setRunning(nextRun);
    if (nextRun) {
      playChime('start', soundEnabled);
      speakCue(currentMove.name, voiceEnabled);
    }
  };

  const handleSkip = () => {
    unlockAudio();
    if (moveIdx < WARMUP_MOVES.length - 1) {
      const next = moveIdx + 1;
      setMoveIdx(next);
      setSecsLeft(WARMUP_MOVES[next].durationSecs);
      playChime('nextSet', soundEnabled);
    } else {
      setRunning(false);
      setDone(true);
      setSecsLeft(0);
      playChime('finish', soundEnabled);
    }
  };

  const handleReset = () => {
    setRunning(false);
    setDone(false);
    setMoveIdx(0);
    setSecsLeft(WARMUP_MOVES[0].durationSecs);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs md:items-center md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="2-Minute Bonus Warm-Up"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up safe-pb w-full max-w-md rounded-t-3xl border p-5 md:rounded-3xl"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mx-auto mb-3 h-1 w-10 rounded-full md:hidden"
          style={{ backgroundColor: 'var(--border-strong)' }}
        />

        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--amber-soft)', color: 'var(--amber)' }}
            >
              <Flame className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold leading-tight">2-Min Bonus Warm-Up</h3>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                4 guided moves × 30 seconds
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{ backgroundColor: 'var(--elevated)', color: 'var(--muted)' }}
            aria-label="Close warm-up"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Overall progress bar */}
        <div className="mb-4 h-2 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--elevated)' }}>
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%`, backgroundColor: done ? 'var(--emerald)' : 'var(--amber)' }}
          />
        </div>

        {/* Active move hero */}
        <div
          className="mb-4 rounded-2xl border p-5 text-center"
          style={{
            backgroundColor: done ? 'var(--emerald-soft)' : 'var(--elevated)',
            borderColor: done ? 'rgba(40,199,111,0.35)' : 'var(--border)',
          }}
        >
          {done ? (
            <>
              <CheckCircle2 className="mx-auto mb-2 h-10 w-10" style={{ color: 'var(--emerald)' }} />
              <div className="text-lg font-bold" style={{ color: 'var(--emerald)' }}>
                Warm &amp; Ready!
              </div>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                Close this modal and hit Start on your 15:00 Quickfire clock.
              </p>
            </>
          ) : (
            <>
              <div className="tabular-nums text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--amber)' }}>
                Move {moveIdx + 1} of {WARMUP_MOVES.length}
              </div>
              <div className="mt-1 text-xl font-bold">{currentMove.name}</div>
              <div className="tabular-nums my-2 text-5xl font-extrabold leading-none">
                {String(secsLeft).padStart(2, '0')}s
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                {currentMove.cue}
              </p>
            </>
          )}
        </div>

        {/* Move list chips */}
        <div className="mb-4 grid grid-cols-2 gap-1.5">
          {WARMUP_MOVES.map((m, idx) => {
            const active = !done && idx === moveIdx;
            const completed = done || idx < moveIdx;
            return (
              <button
                key={m.name}
                type="button"
                onClick={() => {
                  setDone(false);
                  setMoveIdx(idx);
                  setSecsLeft(m.durationSecs);
                }}
                className="flex min-h-[38px] items-center justify-between gap-1 rounded-xl border px-2.5 text-left text-[11px] font-semibold"
                style={
                  active
                    ? { backgroundColor: 'var(--amber-soft)', borderColor: 'var(--amber)', color: 'var(--amber)' }
                    : completed
                    ? { backgroundColor: 'var(--emerald-soft)', borderColor: 'rgba(40,199,111,0.3)', color: 'var(--emerald)' }
                    : { backgroundColor: 'var(--elevated)', borderColor: 'var(--border)', color: 'var(--muted)' }
                }
              >
                <span className="truncate">{idx + 1}. {m.name}</span>
                <span className="tabular-nums shrink-0 opacity-80">30s</span>
              </button>
            );
          })}
        </div>

        {/* Controls */}
        <div className="grid grid-cols-12 gap-2">
          <button
            type="button"
            onClick={handleToggle}
            className="qf-btn-primary col-span-6 flex min-h-[48px] items-center justify-center gap-2 rounded-2xl text-sm font-bold"
          >
            {running ? <Pause className="h-4 w-4 fill-white" /> : <Play className="h-4 w-4 fill-white" />}
            <span>{done ? 'Restart' : running ? 'Pause' : 'Start Warm-Up'}</span>
          </button>
          <button
            type="button"
            onClick={handleSkip}
            disabled={done}
            className="col-span-4 flex min-h-[48px] items-center justify-center gap-1 rounded-2xl border text-xs font-bold disabled:opacity-40"
            style={{ backgroundColor: 'var(--elevated)', borderColor: 'var(--border-strong)' }}
          >
            <SkipForward className="h-4 w-4" />
            <span>Next</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="col-span-2 flex min-h-[48px] items-center justify-center rounded-2xl border"
            style={{ backgroundColor: 'var(--coral-soft)', borderColor: 'rgba(234,84,85,0.25)', color: 'var(--coral)' }}
            aria-label="Reset warm-up"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
