import { signal } from '@preact/signals';
import { pianoReady, scheduleNote } from '../audio/piano';
import { audioContext, unlock } from '../audio/tone';
import { rateFor, type Root } from '../melody/exercises';
import { NOTE_LENGTH, RELEASE_SECONDS, secondsPerBeat, singPass, type Speed, type View } from './timeline';

/**
 * Plays a pass: the notes on the audio clock, the stage's views on timers at the same moments.
 * Every pass and every tap has its own gain, so Stop silences what is already scheduled at once.
 */

/** What the stage shows. */
export const view = signal<View>({ label: 'ready', phase: 'rest', step: 0 });
/** Whether a pass is running. */
export const running = signal(false);
/** Set when this browser has no Web Audio at all. */
export const noSound = signal(false);

/** A tap lights the stage blue for this long. */
const TAP_LIGHT_MS = 800;
const TAP_SECONDS = 0.9;
/** The first note starts a little after the press, so the first view and the sound line up. */
const LEAD = 0.08;

let timers: ReturnType<typeof setTimeout>[] = [];
let bus: GainNode | null = null;
let run = 0;

function newBus(ac: AudioContext): GainNode {
  const gain = ac.createGain();
  gain.gain.value = 0.9;
  gain.connect(ac.destination);
  bus = gain;
  return gain;
}

function silence(): void {
  run++;
  for (const timer of timers) clearTimeout(timer);
  timers = [];
  const ac = audioContext();
  const old = bus;
  bus = null;
  if (old && ac) {
    try {
      old.gain.setTargetAtTime(0, ac.currentTime, 0.02);
    } catch {
      // already gone
    }
    setTimeout(() => old.disconnect(), 200);
  }
  running.value = false;
}

function context(): AudioContext | null {
  const ac = audioContext();
  if (!ac) {
    noSound.value = true;
    return null;
  }
  unlock();
  return ac;
}

/** Stop at once, and show `next` (the stage at rest). */
export function stop(next: View): void {
  silence();
  view.value = next;
}

/** Play a sing exercise as two passes, blue then red; `done` is what the stage shows after. */
export function playPass(steps: readonly number[], speed: Speed, root: Root, soft: boolean, done: View): void {
  silence();
  const ac = context();
  if (!ac) return;
  running.value = true;
  const mine = run;
  void pianoReady().then(() => {
    if (mine !== run) return;
    const { cues, beats } = singPass(steps, soft);
    const beat = secondsPerBeat(speed);
    const rate = rateFor(root);
    const out = newBus(ac);
    const t0 = ac.currentTime + LEAD;
    for (const cue of cues) {
      const at = cue.at * beat;
      if (cue.note) scheduleNote(cue.note.step, t0 + at, cue.beats * beat * NOTE_LENGTH, cue.note.volume, rate, out, RELEASE_SECONDS);
      timers.push(setTimeout(() => (view.value = cue.view), (at + LEAD) * 1000));
    }
    timers.push(
      setTimeout(() => {
        running.value = false;
        view.value = done;
      }, (beats * beat + LEAD + 0.02) * 1000),
    );
  });
}

/** A tap on a rung: its note, and the stage blue for a moment. A running pass stops; earlier taps ring on. */
export function tapRung(step: number, root: Root): void {
  if (running.value || timers.length) silence();
  view.value = { label: 'tap', phase: 'play', step };
  timers.push(setTimeout(() => (view.value = { ...view.value, phase: 'rest' }), TAP_LIGHT_MS));
  const ac = context();
  if (!ac) return;
  void pianoReady().then(() => {
    const out = ac.createGain();
    out.connect(ac.destination);
    scheduleNote(step, ac.currentTime + 0.02, TAP_SECONDS, 1, rateFor(root), out, RELEASE_SECONDS);
    setTimeout(() => out.disconnect(), (TAP_SECONDS + RELEASE_SECONDS + 0.5) * 1000);
  });
}
