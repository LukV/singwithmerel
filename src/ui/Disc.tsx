import { running, view } from '../pass/player';
import { t } from '../state';
import { pressDisc } from './actions';

/** What the disc says: Play, Stop while a pass runs, Again after one. */
export function discName(): string {
  const s = t.value.ladder;
  return running.value ? s.stop : view.value.label === 'done' ? s.again : s.play;
}

/** The one round play and stop button: 76 px on a phone, 112 px on a desktop. */
export function Disc() {
  const name = discName();
  return (
    <button type="button" class="disc" aria-label={name} onClick={pressDisc}>
      <svg viewBox="0 0 26 26" aria-hidden="true">
        {running.value ? <rect x="6" y="6" width="14" height="14" rx="1.5" fill="currentColor" /> : <path d="M8 4.5v17l14-8.5z" fill="currentColor" />}
      </svg>
    </button>
  );
}
