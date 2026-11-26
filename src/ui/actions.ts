import { EXERCISES, type ExerciseId, type Root } from '../melody/exercises';
import { playPass, running, stop, tapRung } from '../pass/player';
import type { Label, Speed, View } from '../pass/timeline';
import { setSettings, settings } from '../state';

/** What the buttons do: the disc, the rungs, the exercise rows and the options. */

const firstStep = () => EXERCISES[settings.value.exercise][0] ?? 0;

export const restView = (label: Label = 'ready'): View => ({ label, phase: 'rest', step: firstStep() });

/** The round disc: play the exercise, or stop it at once. */
export function pressDisc(): void {
  if (running.value) {
    stop(restView('stopped'));
    return;
  }
  const { exercise, speed, root, soft } = settings.value;
  playPass(EXERCISES[exercise], speed, root, soft, restView('done'));
}

export function pressRung(step: number): void {
  tapRung(step, settings.value.root);
}

export function chooseExercise(exercise: ExerciseId): void {
  setSettings({ exercise });
  stop(restView());
}

export function chooseSpeed(speed: Speed): void {
  setSettings({ speed }); // a pass under way keeps its speed
}

export function chooseRoot(root: Root): void {
  setSettings({ root });
  stop(restView());
}

export function chooseSoft(soft: boolean): void {
  setSettings({ soft });
}

/** Keys 1 to 8 play the rungs, unless a modifier is held or the exercise sheet is open. */
export function onKey(e: KeyboardEvent): void {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  if (document.querySelector('dialog[open]')) return;
  const n = Number(e.key);
  if (Number.isInteger(n) && n >= 1 && n <= 8) {
    e.preventDefault();
    pressRung(n - 1);
  }
}

export const two = (n: number) => String(n).padStart(2, '0');
