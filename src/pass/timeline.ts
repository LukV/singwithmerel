/**
 * A sing exercise as a timeline, as the prototype's `startSing()` does it
 * (docs/design/ladder/prototype.html, docs/design/ladder/_about.md#Sound and time):
 * the piano plays the exercise (blue), one beat of rest, the first note again for two beats a
 * little softer, one beat to breathe (already red), then the same notes in time for you to sing
 * (red) with the piano soft or silent. Pure: times are in beats, the player turns them into seconds.
 */

/** Whose turn it is: the stage is paper at rest, blue while the piano plays, red while you sing. */
export type Phase = 'rest' | 'play' | 'sing';

/** The tag at the top left of the stage. */
export type Label = 'ready' | 'listen' | 'next' | 'first' | 'breathe' | 'sing' | 'done' | 'stopped' | 'tap';

export interface View {
  label: Label;
  phase: Phase;
  /** The rung the word sits on. */
  step: number;
  /** Note `k` (from 1) of `n`, while a pass runs. */
  count?: { k: number; n: number };
}

export interface Cue {
  /** When, in beats from the start. */
  at: number;
  /** How long, in beats. */
  beats: number;
  /** A note to play from `at`, at a volume from 0 to 1. */
  note?: { step: number; volume: number };
  view: View;
}

/** The piano while you sing: about a fifth of its volume, or silent. */
export const SOFT_VOLUME = 0.22;
/** Your first note, given again after the piano's pass. */
export const FIRST_NOTE_VOLUME = 0.7;
/** A note sounds for this part of its beat; then it rings out (RELEASE_SECONDS). */
export const NOTE_LENGTH = 0.94;
export const RELEASE_SECONDS = 0.3;

export function singPass(steps: readonly number[], softPiano: boolean): { cues: Cue[]; beats: number } {
  const n = steps.length;
  const first = steps[0] ?? 0;
  const cues: Cue[] = [];
  let at = 0;
  const add = (beats: number, view: View, note?: Cue['note']) => {
    cues.push({ at, beats, view, ...(note ? { note } : {}) });
    at += beats;
  };
  steps.forEach((step, k) => add(1, { label: 'listen', phase: 'play', step, count: { k: k + 1, n } }, { step, volume: 1 }));
  add(1, { label: 'next', phase: 'rest', step: first });
  add(2, { label: 'first', phase: 'play', step: first }, { step: first, volume: FIRST_NOTE_VOLUME });
  add(1, { label: 'breathe', phase: 'sing', step: first });
  const guide = softPiano ? SOFT_VOLUME : 0;
  steps.forEach((step, k) =>
    add(1, { label: 'sing', phase: 'sing', step, count: { k: k + 1, n } }, guide > 0 ? { step, volume: guide } : undefined),
  );
  return { cues, beats: at };
}

/** The speeds, in notes per minute. */
export const SPEEDS = { slow: 50, easy: 66, brisk: 88 } as const;
export type Speed = keyof typeof SPEEDS;
export const SPEED_IDS = ['slow', 'easy', 'brisk'] as const satisfies readonly Speed[];

export function isSpeed(value: unknown): value is Speed {
  return typeof value === 'string' && value in SPEEDS;
}

export const secondsPerBeat = (speed: Speed) => 60 / SPEEDS[speed];
