import { pitchClass } from '../melody/exercises';
import { SPEEDS } from '../pass/timeline';
import { settings, t } from '../state';

/** The wordmark at the left; the key and the speed at the right. */
export function Top({ quiet = true }: { quiet?: boolean }) {
  const s = t.value.ladder;
  const { root, speed } = settings.value;
  return (
    <header class="top">
      <h1 class="wordmark">Merel</h1>
      {quiet && (
        <p class="top__key tag">
          {s.key(s.pitchNames[pitchClass(root, 0)])}
          <br />
          {s.perMinute(SPEEDS[speed])}
        </p>
      )}
    </header>
  );
}
