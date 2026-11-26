import { pitchClass, ROOT_IDS } from '../melody/exercises';
import { SPEED_IDS } from '../pass/timeline';
import { settings, t } from '../state';
import { chooseRoot, chooseSoft, chooseSpeed } from './actions';

function Option({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" class={`opt${on ? ' is-on' : ''}`} aria-pressed={on} onClick={onClick}>
      {on && <span aria-hidden="true">[&nbsp;</span>}
      {label}
      {on && <span aria-hidden="true">&nbsp;]</span>}
    </button>
  );
}

function Setting({ id, title, children }: { id: string; title: string; children: preact.ComponentChildren }) {
  return (
    <div class="set" role="group" aria-labelledby={id}>
      <span class="set__title tag" id={id}>
        {title}
      </span>
      <span class="set__opts">{children}</span>
    </div>
  );
}

/** Speed, Do sits on and Soft piano: plain words, the chosen one in brackets (`Slow [ Easy ] Brisk`). */
export function Options({ idPrefix }: { idPrefix: string }) {
  const s = t.value.ladder;
  const { speed, root, soft } = settings.value;
  return (
    <div class="options">
      <Setting id={`${idPrefix}-speed`} title={s.speed}>
        {SPEED_IDS.map((v) => (
          <Option key={v} label={s.speeds[v]} on={v === speed} onClick={() => chooseSpeed(v)} />
        ))}
      </Setting>
      <Setting id={`${idPrefix}-root`} title={s.root}>
        {ROOT_IDS.map((v) => (
          <Option key={v} label={s.pitchNames[pitchClass(v, 0)]} on={v === root} onClick={() => chooseRoot(v)} />
        ))}
      </Setting>
      <Setting id={`${idPrefix}-soft`} title={s.soft}>
        <Option label={s.on} on={soft} onClick={() => chooseSoft(true)} />
        <Option label={s.off} on={!soft} onClick={() => chooseSoft(false)} />
      </Setting>
    </div>
  );
}
