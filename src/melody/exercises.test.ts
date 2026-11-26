import { describe, expect, it } from 'vitest';
import { contour, EXERCISES, pitchClass, rateFor, SEMITONES } from './exercises';

describe('exercises', () => {
  it('has the number of notes the mockup shows', () => {
    expect(Object.fromEntries(Object.entries(EXERCISES).map(([id, steps]) => [id, steps.length]))).toEqual({
      up: 8,
      down: 8,
      updown: 15,
      thirds: 12,
      triad: 7,
    });
  });

  it('puts the half steps between mi and fa and between si and do', () => {
    const gaps = SEMITONES.slice(1).map((s, i) => s - SEMITONES[i]!);
    expect(gaps).toEqual([2, 2, 1, 2, 2, 2, 1]);
  });

  it('moves do by playing the recordings slower or faster', () => {
    expect(rateFor('C')).toBe(1);
    expect(rateFor('D')).toBeCloseTo(1.1225, 4);
    expect(rateFor('G')).toBeCloseTo(0.7492, 4);
  });

  it('names the pitch of each rung in the key', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((s) => pitchClass('D', s))).toEqual([2, 4, 6, 7, 9, 11, 1, 2]);
    expect(pitchClass('G', 6)).toBe(6);
  });

  it('draws a shape that rises with the notes', () => {
    const up = contour(EXERCISES.up);
    expect(up[0]).toEqual({ x: 3, y: 23 });
    expect(up.at(-1)).toEqual({ x: 45, y: 3 });
    const thirds = contour(EXERCISES.thirds);
    expect(thirds[1]!.y).toBeLessThan(thirds[2]!.y); // mi above re
  });
});
