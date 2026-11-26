import { render } from 'preact';
import './styles/tokens.css';
import './styles/ladder.css';
import { App } from './app';
import { loadPianoOnFirstUse } from './audio/piano';
import { keepOffline } from './offline';
import { initLang } from './state';

loadPianoOnFirstUse();
initLang();
render(<App />, document.getElementById('app')!);
keepOffline();
