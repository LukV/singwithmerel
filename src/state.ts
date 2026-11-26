import { computed, signal } from '@preact/signals';
import { STRINGS } from './i18n/strings';
import { pageFromPath, pathFor, pickLang, type Lang, type Page } from './i18n/langs';
import { pageMeta } from './i18n/meta';
import { readSettings, saveSettings, type Settings } from './settings';

/** The language on screen. */
export const lang = signal<Lang>('en');
export const t = computed(() => STRINGS[lang.value]);

/** The page on screen, from the path. */
export const page = signal<Page>(typeof location === 'undefined' ? 'lesson' : pageFromPath(location.pathname));

/** What you chose, kept in step with local storage (./settings.ts). */
export const settings = signal<Settings>(readSettings());

export function setSettings(next: Partial<Settings>): void {
  settings.value = { ...settings.value, ...next };
  saveSettings(settings.value);
}

/** Pick the language at load, store it, and put it in the path. */
export function initLang(): void {
  const chosen = pickLang(location.pathname, settings.value.lang, navigator.languages ?? [navigator.language]);
  applyLang(chosen, 'replace');
}

export function applyLang(next: Lang, history: 'push' | 'replace' | 'none' = 'push'): void {
  lang.value = next;
  if (settings.value.lang !== next) setSettings({ lang: next });
  document.documentElement.lang = next;
  document.title = page.value === 'privacy' ? pageMeta[next].privacyTitle : pageMeta[next].title;
  const path = pathFor(next, page.value);
  if (history !== 'none' && location.pathname !== path) {
    const url = path + location.search + location.hash;
    if (history === 'push') window.history.pushState(null, '', url);
    else window.history.replaceState(null, '', url);
  }
}
