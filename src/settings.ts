import { isExercise, isRoot, type ExerciseId, type Root } from './melody/exercises';
import { isSpeed, type Speed } from './pass/timeline';
import { isLang, type Lang } from './i18n/langs';

/**
 * What you chose, remembered in this browser under `merel.settings`: the exercise, the speed,
 * where do sits, whether the piano plays softly while you sing, and the language. Nothing else is
 * kept. The progress record of Merel 0.3 (`merel.v1`) is left where it is and no longer read.
 */
export interface Settings {
  exercise: ExerciseId;
  speed: Speed;
  root: Root;
  soft: boolean;
  lang: Lang | null;
}

export const SETTINGS_KEY = 'merel.settings';

export const DEFAULTS: Settings = { exercise: 'up', speed: 'easy', root: 'C', soft: true, lang: null };

/** Whatever is stored, read safely: an unknown or broken value falls back to the default. */
export function parseSettings(raw: string | null): Settings {
  let v: Record<string, unknown> = {};
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (parsed && typeof parsed === 'object') v = parsed as Record<string, unknown>;
  } catch {
    // a broken record: the defaults
  }
  return {
    exercise: isExercise(v.exercise) ? v.exercise : DEFAULTS.exercise,
    speed: isSpeed(v.speed) ? v.speed : DEFAULTS.speed,
    root: isRoot(v.root) ? v.root : DEFAULTS.root,
    soft: typeof v.soft === 'boolean' ? v.soft : DEFAULTS.soft,
    lang: isLang(v.lang) ? v.lang : null,
  };
}

export function readSettings(): Settings {
  try {
    return parseSettings(globalThis.localStorage?.getItem(SETTINGS_KEY) ?? null);
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // storage blocked: the choices last until the page closes
  }
}
