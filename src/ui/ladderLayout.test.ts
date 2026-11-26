import { describe, expect, it } from 'vitest';
import { layout, wordSize, wordTop } from './ladderLayout';

describe('the ladder layout', () => {
  it('matches the phone mockup: a 500 px stage, rungs from 476 to 172', () => {
    const { rungs, unit } = layout(500, 124);
    expect(rungs[0]!.y).toBe(476);
    expect(rungs[7]!.y).toBeCloseTo(172, 0);
    expect(rungs[3]!.y).toBeCloseTo(349, 0); // fa
    expect(unit).toBeCloseTo(25.3, 1);
  });

  it('matches the desktop mockup: a 720 px stage with a 168 px word', () => {
    expect(wordSize(720, true)).toBe(168);
    const { rungs } = layout(720, 168);
    expect(rungs[0]!.y).toBe(696);
    expect(rungs[7]!.y).toBeCloseTo(206, 0);
  });

  it('sets the word on its rung as the mockup does', () => {
    const { bottom, unit } = layout(500, 124);
    expect(wordTop(bottom, unit, 5, 124)).toBeCloseTo(241, 0); // fa
  });

  it('gives each rung the room to its neighbours, and the half steps about 34 px on a phone', () => {
    const { rungs } = layout(500, 124);
    for (let i = 1; i < rungs.length; i++) expect(rungs[i]!.bottom).toBe(rungs[i - 1]!.top);
    expect(rungs[0]!.bottom).toBe(500);
    const mi = rungs[2]!;
    expect(mi.bottom - mi.top).toBeGreaterThan(34);
    const si = rungs[6]!;
    expect(si.bottom - si.top).toBeGreaterThan(34);
  });

  it('keeps every rung tappable on a short phone stage', () => {
    const height = 380;
    const { rungs } = layout(height, wordSize(height, false));
    for (const r of rungs) expect(r.bottom - r.top).toBeGreaterThanOrEqual(24);
  });
});
