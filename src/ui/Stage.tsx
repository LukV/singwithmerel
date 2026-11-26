import { EXERCISES, pitchClass, SEMITONES } from '../melody/exercises';
import { noSound, running, view } from '../pass/player';
import { settings, t } from '../state';
import { pressRung, two } from './actions';
import { layout, wordSize, wordTop } from './ladderLayout';
import { useSize } from './useSize';

/**
 * The stage (docs/design/ladder/_about.md#The stage): eight rungs spaced by semitones, the word
 * in play on its rung, the phase and the counter on the top line, one sentence under it. Paper at
 * rest, blue while the piano plays, red while you sing.
 */
export function Stage({ wide }: { wide: boolean }) {
  const [ref, size] = useSize<HTMLElement>();
  const strings = t.value;
  const s = strings.ladder;
  const v = view.value;
  const { root, exercise } = settings.value;
  const n = EXERCISES[exercise].length;

  const fs = wordSize(size.height, wide);
  const { rungs, unit, bottom } = layout(size.height, fs);
  const pitch = (step: number) => (strings.showLetters ? s.pitchNames[pitchClass(root, step)] : null);
  const name = (step: number) => strings.noteNames[step]!;

  const label = v.label === 'tap' ? s.tapped(name(v.step), pitch(v.step), v.step === 7) : s.labels[v.label];
  const count = v.count ? `${two(v.count.k)} / ${two(v.count.n)}` : !running.value && v.label !== 'done' ? s.notes(two(n)) : '';
  const msg = noSound.value ? s.noSound : v.label === 'ready' ? s.ready : v.label === 'done' ? s.done : '';
  const word = name(v.step);

  return (
    <section ref={ref} class={`stage${wide ? ' stage--wide' : ''}`} data-phase={v.phase} aria-label={s.stageLabel}>
      {size.height > 0 &&
        rungs.map((r, i) => (
          <button
            key={i}
            type="button"
            class={`rung${i === v.step ? ' is-now' : ''}`}
            style={{ top: `${r.top}px`, height: `${r.bottom - r.top}px` }}
            aria-label={s.rung(name(i), pitch(i), i === 7)}
            onClick={() => pressRung(i)}
          >
            <span class="rung__bar" style={{ top: `${r.y - r.top}px` }} />
            <span class="rung__label" style={{ top: `${r.y - r.top}px` }} aria-hidden="true">
              {name(i)}
              {pitch(i) && <i>{pitch(i)}</i>}
            </span>
          </button>
        ))}
      {size.height > 0 && (
        <div
          class="stage__word"
          aria-hidden="true"
          style={{ fontSize: `${fs}px`, transform: `translateY(${wordTop(bottom, unit, SEMITONES[v.step]!, fs).toFixed(1)}px)` }}
        >
          {word}
        </div>
      )}
      <div class="stage__top">
        <span class="stage__phase tag" aria-live="polite">
          {label}
        </span>
        <span class="stage__count tag">{count}</span>
      </div>
      <p class="stage__msg" aria-live="polite">
        {msg}
      </p>
    </section>
  );
}
