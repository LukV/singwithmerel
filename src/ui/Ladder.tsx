import { useEffect, useState } from 'preact/hooks';
import { running, view } from '../pass/player';
import { settings, t } from '../state';
import { onKey } from './actions';
import { Disc, discName } from './Disc';
import { Contour, Exercises } from './Exercises';
import { Foot } from './Foot';
import { Options } from './Options';
import { Sheet } from './Sheet';
import { Stage } from './Stage';
import { Top } from './Top';
import { useMedia } from './useMedia';

/** Rails left and right of the stage from this width; one column with the sheet below it. Keep in step with ladder.css. */
export const WIDE = '(min-width: 960px)';

/** The practice screen (docs/design/ladder/_about.md#Around the stage). */
export function Ladder() {
  const wide = useMedia(WIDE);
  const [sheet, setSheet] = useState(false);
  const s = t.value.ladder;

  useEffect(() => {
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    if (wide) setSheet(false);
  }, [wide]);

  const footnote = <p class="footnote">{s.footnote}</p>;

  if (wide) {
    const v = view.value;
    const hint = !running.value
      ? s.playHint
      : v.label === 'listen' && v.count
        ? s.listenHint(v.count.k, v.count.n)
        : v.label === 'sing' && v.count
          ? s.singHint(v.count.k, v.count.n)
          : s.labels[v.label];
    return (
      <div class={`ladder ladder--wide${running.value ? ' is-running' : ''}`}>
        <Top />
        <div class="ladder__columns">
          <nav class="rail rail--left fades" aria-labelledby="exercises-title">
            <span class="tag rail__title" id="exercises-title">
              {s.sing}
            </span>
            <Exercises long={false} />
          </nav>
          <main class="ladder__stage">
            <Stage wide />
          </main>
          <div class="rail rail--right">
            <div class="transport">
              <Disc />
              <div class="transport__words">
                <span class="transport__name" aria-hidden="true">
                  {discName()}
                </span>
                <span class="tag transport__hint">{hint}</span>
              </div>
            </div>
            <div class="fades">
              <Options idPrefix="rail" />
            </div>
            <div class="rail__end fades">
              {footnote}
              <span class="tag">{s.keysHint}</span>
            </div>
          </div>
        </div>
        <Foot />
      </div>
    );
  }

  return (
    <div class="ladder ladder--narrow">
      <Top />
      <main class="ladder__stage">
        <Stage wide={false} />
        {footnote}
      </main>
      <div class="bar">
        <button type="button" class="pick" aria-haspopup="dialog" aria-expanded={sheet} onClick={() => setSheet(true)}>
          <Contour id={settings.value.exercise} />
          <span class="pick__words">
            <span class="tag pick__tag">{s.exercise}</span>
            <span class="pick__name">
              {s.exercises[settings.value.exercise]}
              <svg width="13" height="8" viewBox="0 0 14 9" aria-hidden="true">
                <path d="M1 1l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" />
              </svg>
            </span>
          </span>
        </button>
        <Disc />
      </div>
      <Foot />
      <Sheet open={sheet} onClose={() => setSheet(false)} />
    </div>
  );
}
