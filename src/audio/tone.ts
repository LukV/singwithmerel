import { playbackSession } from './session';

/**
 * One AudioContext for the whole app, and a plain tone that stands in for a piano note that has
 * not loaded. Browsers, iOS Safari first, only allow sound after a tap: `unlock()` is called from
 * every press of play and every rung, inside a user gesture. The context's first use also sets the
 * page's audio session to playback, so an iPhone in silent mode still sounds (./session.ts).
 */

let context: AudioContext | null = null;

export function audioContext(): AudioContext | null {
  if (context) return context;
  const AC: typeof AudioContext | undefined =
    globalThis.AudioContext ?? (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  playbackSession();
  context = new AC();
  return context;
}

export function unlock(): void {
  const ac = audioContext();
  if (ac && ac.state !== 'running') void ac.resume().catch(() => undefined);
}

/**
 * A soft triangle tone from `start` (audio clock) for `seconds`, at `volume` (1 is the usual
 * level), into `out` or the speakers; returns the source to stop it.
 */
export function scheduleTone(
  freq: number,
  start: number,
  seconds: number,
  volume = 1,
  out?: AudioNode,
): AudioScheduledSourceNode | null {
  const ac = audioContext();
  if (!ac || volume <= 0) return null;
  const level = 0.25 * volume;
  const t = Math.max(start, ac.currentTime);
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(level, t + 0.03);
  gain.gain.setValueAtTime(level, t + Math.max(0.05, seconds - 0.12));
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds + 0.15);
  osc.connect(gain);
  gain.connect(out ?? ac.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.2);
  return osc;
}

/** A tone now, for a key press. */
export function playTone(freq: number, seconds = 0.6): void {
  const ac = audioContext();
  if (!ac) return;
  unlock();
  scheduleTone(freq, ac.currentTime, seconds);
}
