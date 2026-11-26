/**
 * The ladder's eight notes and the five sing exercises (docs/architecture/decisions/019-the-ladder.md).
 * A step is a rung: 0 for low do to 7 for high do.
 */

/** Semitones above do, per rung: the whole and half steps of the major scale. */
export const SEMITONES = [0, 2, 4, 5, 7, 9, 11, 12] as const;

export const EXERCISE_IDS = ['up', 'down', 'updown', 'thirds', 'triad'] as const;
export type ExerciseId = (typeof EXERCISE_IDS)[number];

export const EXERCISES: Record<ExerciseId, readonly number[]> = {
  up: [0, 1, 2, 3, 4, 5, 6, 7],
  down: [7, 6, 5, 4, 3, 2, 1, 0],
  updown: [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0],
  thirds: [0, 2, 1, 3, 2, 4, 3, 5, 4, 6, 5, 7],
  triad: [0, 2, 4, 7, 4, 2, 0],
};

export function isExercise(value: unknown): value is ExerciseId {
  return typeof value === 'string' && (EXERCISE_IDS as readonly string[]).includes(value);
}

/** Where do sits: the note the recordings are moved to, in semitones from C4. */
export const ROOTS = { G: -5, A: -3, C: 0, D: 2 } as const;
export type Root = keyof typeof ROOTS;
export const ROOT_IDS = ['G', 'A', 'C', 'D'] as const satisfies readonly Root[];

export function isRoot(value: unknown): value is Root {
  return typeof value === 'string' && value in ROOTS;
}

/** The playback rate that moves the C4 to C5 recordings so that do sits on `root`. */
export function rateFor(root: Root): number {
  return 2 ** (ROOTS[root] / 12);
}

/** A pitch class, 0 for C to 11 for B. */
export type PitchClass = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

/** The pitch class (0 is C) of a rung when do sits on `root`. */
export function pitchClass(root: Root, step: number): PitchClass {
  return ((((ROOTS[root] + SEMITONES[step]!) % 12) + 12) % 12) as PitchClass;
}

/**
 * The exercise's shape for its row: one dot per note, left to right, higher for a higher note,
 * inside a 48 by 26 box with 3 px of margin.
 */
export function contour(steps: readonly number[], width = 48, height = 26, margin = 3): { x: number; y: number }[] {
  const n = steps.length;
  return steps.map((step, k) => ({
    x: round(margin + (n === 1 ? 0 : (k * (width - 2 * margin)) / (n - 1))),
    y: round(height - margin - (SEMITONES[step]! * (height - 2 * margin)) / 12),
  }));
}

const round = (v: number) => Math.round(v * 10) / 10;
