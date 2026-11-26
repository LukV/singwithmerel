import { useEffect } from 'preact/hooks';
import { langFromPath, pageFromPath } from './i18n/langs';
import { stop } from './pass/player';
import { applyLang, page } from './state';
import { restView } from './ui/actions';
import { Ladder } from './ui/Ladder';
import { Privacy } from './ui/Privacy';

export function App() {
  useEffect(() => {
    stop(restView());
    const onPop = () => {
      page.value = pageFromPath(location.pathname);
      const fromPath = langFromPath(location.pathname);
      if (fromPath) applyLang(fromPath, 'none');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  return page.value === 'privacy' ? <Privacy /> : <Ladder />;
}
