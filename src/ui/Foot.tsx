import { LANGS, pathFor, type Lang } from '../i18n/langs';
import { STRINGS } from '../i18n/strings';
import { applyLang, lang, page, t } from '../state';

/** The quiet last line: the three languages, and privacy and about (or back from it). */
export function Foot() {
  const s = t.value;
  const choose = (e: MouseEvent, next: Lang) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    applyLang(next);
  };
  const privacy = page.value === 'privacy';
  return (
    <footer class="foot tag">
      <nav aria-label={s.languageLabel} class="foot__langs">
        {LANGS.map((l) => (
          <a
            key={l}
            href={pathFor(l, page.value)}
            hrefLang={l}
            lang={l}
            aria-current={l === lang.value ? 'true' : undefined}
            title={STRINGS[l].langName}
            onClick={(e) => choose(e, l)}
          >
            {l.toUpperCase()}
          </a>
        ))}
      </nav>
      <a href={privacy ? pathFor(lang.value) : pathFor(lang.value, 'privacy')}>{privacy ? s.privacy.back : s.privacyLink}</a>
    </footer>
  );
}
