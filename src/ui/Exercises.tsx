import { contour, EXERCISE_IDS, EXERCISES, type ExerciseId } from '../melody/exercises';
import { settings, t } from '../state';
import { chooseExercise, two } from './actions';

/** An exercise's shape: a dot per note, higher for a higher note. */
export function Contour({ id }: { id: ExerciseId }) {
  return (
    <svg class="contour" width="48" height="26" viewBox="0 0 48 26" aria-hidden="true">
      {contour(EXERCISES[id]).map((p, k) => (
        <circle key={k} cx={p.x} cy={p.y} r="2.2" fill="currentColor" />
      ))}
    </svg>
  );
}

/** One row per sing exercise; the chosen one is lit. `long` says "08 notes" instead of "08". */
export function Exercises({ long, onChoose }: { long: boolean; onChoose?: () => void }) {
  const s = t.value.ladder;
  const chosen = settings.value.exercise;
  return (
    <div class="exercises" role="group" aria-labelledby="exercises-title">
      {EXERCISE_IDS.map((id) => {
        const n = two(EXERCISES[id].length);
        return (
          <button
            key={id}
            type="button"
            class={`row${id === chosen ? ' is-chosen' : ''}`}
            aria-pressed={id === chosen}
            onClick={() => {
              chooseExercise(id);
              onChoose?.();
            }}
          >
            <Contour id={id} />
            <b class="row__name">{s.exercises[id]}</b>
            <span class="row__count tag">{long ? s.notes(n) : n}</span>
          </button>
        );
      })}
    </div>
  );
}
