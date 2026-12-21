let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtor();
  }
  return sharedAudioCtx;
}

/** Must be invoked inside a user gesture handler to unlock audio on iOS Safari */
export function unlockAudio(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    // Silent tiny buffer ping helps reliably unlock iOS Web Audio
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // Ignore audio unlock errors on restricted browsers
  }
}

function playTone(
  freq: number,
  durationSec = 0.14,
  type: OscillatorType = 'sine',
  volume = 0.12,
  delaySec = 0
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const startAt = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + durationSec + 0.02);
  } catch {
    // Safe no-op
  }
}

export type ChimeKind = 'start' | 'tick' | 'nextSet' | 'restStart' | 'restEnd' | 'finish' | 'check';

export function playChime(kind: ChimeKind, enabled: boolean): void {
  if (!enabled) return;
  switch (kind) {
    case 'start':
      playTone(523.25, 0.11, 'triangle', 0.12, 0);
      playTone(659.25, 0.16, 'triangle', 0.12, 0.1);
      break;
    case 'check':
      playTone(698.46, 0.07, 'sine', 0.06, 0);
      break;
    case 'tick':
      playTone(880, 0.06, 'sine', 0.07, 0);
      break;
    case 'nextSet':
      playTone(587.33, 0.11, 'triangle', 0.13, 0);
      playTone(783.99, 0.17, 'triangle', 0.13, 0.1);
      break;
    case 'restStart':
      playTone(440, 0.15, 'sine', 0.11, 0);
      playTone(392, 0.2, 'sine', 0.1, 0.12);
      break;
    case 'restEnd':
      playTone(523.25, 0.1, 'triangle', 0.12, 0);
      playTone(659.25, 0.1, 'triangle', 0.12, 0.09);
      playTone(783.99, 0.18, 'triangle', 0.13, 0.18);
      break;
    case 'finish':
      playTone(523.25, 0.14, 'triangle', 0.14, 0);
      playTone(659.25, 0.14, 'triangle', 0.14, 0.12);
      playTone(783.99, 0.14, 'triangle', 0.14, 0.24);
      playTone(1046.5, 0.38, 'triangle', 0.15, 0.36);
      break;
  }
}

export function speakCue(text: string, enabled: boolean): void {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.02;
    utterance.pitch = 1.0;
    utterance.volume = 0.92;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on unsupported environments
  }
}

export function cancelSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}
