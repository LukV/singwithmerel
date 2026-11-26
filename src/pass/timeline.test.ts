import { describe, expect, it } from 'vitest';
import { EXERCISES } from '../melody/exercises';
import { FIRST_NOTE_VOLUME, secondsPerBeat, singPass, SOFT_VOLUME } from './timeline';

describe('a sing pass', () => {
  const { cues, beats } = singPass(EXERCISES.up, true);

  it('plays, rests a beat, gives the first note for two, breathes a beat, then you sing', () => {
    expect(cues.map((c) => c.view.label)).toEqual([
      ...Array<string>(8).fill('listen'),
      'next',
      'first',
      'breathe',
      ...Array<string>(8).fill('sing'),
    ]);
    expect(cues.map((c) => c.at)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
    expect(beats).toBe(20);
  });

  it('is blue while the piano plays, paper for the rest, red from the breath on', () => {
    expect(cues.map((c) => c.view.phase).join(' ')).toBe(
      [...Array<string>(8).fill('play'), 'rest', 'play', 'sing', ...Array<string>(8).fill('sing')].join(' '),
    );
  });

  it('counts the notes in both passes, and not between them', () => {
    expect(cues[3]!.view.count).toEqual({ k: 4, n: 8 });
    expect(cues[8]!.view.count).toBeUndefined();
    expect(cues.at(-1)!.view.count).toEqual({ k: 8, n: 8 });
  });

  it('gives the first note softer, and plays softly while you sing', () => {
    expect(cues[9]!.note).toEqual({ step: 0, volume: FIRST_NOTE_VOLUME });
    expect(cues[0]!.note).toEqual({ step: 0, volume: 1 });
    expect(cues.slice(11).every((c) => c.note?.volume === SOFT_VOLUME)).toBe(true);
  });

  it('leaves your turn silent when Soft piano is off', () => {
    const silent = singPass(EXERCISES.triad, false).cues;
    expect(silent.slice(10).some((c) => c.note)).toBe(false);
    expect(silent.slice(0, 7).every((c) => c.note?.volume === 1)).toBe(true);
  });

  it('starts the first note where the exercise starts', () => {
    const down = singPass(EXERCISES.down, true).cues;
    expect(down[9]!.note!.step).toBe(7);
    expect(down[10]!.view.step).toBe(7);
  });

  it('runs at 50, 66 and 88 notes per minute', () => {
    expect(secondsPerBeat('slow')).toBe(1.2);
    expect(secondsPerBeat('easy')).toBeCloseTo(0.909, 3);
    expect(secondsPerBeat('brisk')).toBeCloseTo(0.682, 3);
  });
});
