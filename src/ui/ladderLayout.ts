import { SEMITONES } from '../melody/exercises';

/**
 * Where the rungs sit on a stage of a given height, as the prototype's `layout()`:
 * do sits 24 px above the bottom, and a rung's height above do is its semitones times one unit,
 * the room up to the top less the top line and most of the word, divided by twelve.
 * Each rung's tap area runs to the midpoints between it and its neighbours.
 */

export interface Rung {
  /** The line, from the top of the stage. */
  y: number;
  /** The tap area. */
  top: number;
  bottom: number;
}

/** Room above the top rung for the top line and the sentence, before the word's share. */
export const TOP_LINE = 78;
const BOTTOM_ROOM = 24;
/** The part of the word's size it needs above the top rung. */
const WORD_ROOM = 0.76;
/** Archivo's baseline, below the top of a line-height 1 box, in em. */
export const BASELINE = 0.834;
const ABOVE_TOP_RUNG = 26;

export function wordSize(height: number, wide: boolean): number {
  return Math.round(wide ? Math.min(168, height * 0.233) : Math.min(124, height * 0.248));
}

export function layout(height: number, size: number): { unit: number; bottom: number; rungs: Rung[] } {
  const bottom = height - BOTTOM_ROOM;
  const unit = (bottom - (TOP_LINE + size * WORD_ROOM)) / 12;
  const ys = SEMITONES.map((s) => bottom - s * unit);
  const rungs = ys.map((y, i) => ({
    y,
    top: i === ys.length - 1 ? y - ABOVE_TOP_RUNG : (y + ys[i + 1]!) / 2,
    bottom: i === 0 ? height : (y + ys[i - 1]!) / 2,
  }));
  return { unit, bottom, rungs };
}

/** The top of the word's box, so its baseline sits on the line `semitones` above do. */
export function wordTop(bottom: number, unit: number, semitones: number, size: number): number {
  return bottom - semitones * unit - BASELINE * size - 5;
}
