import { t } from '../state';
import { Foot } from './Foot';
import { Top } from './Top';

/** Privacy and about, one page per language at /<lang>/privacy/. */
export function Privacy() {
  const p = t.value.privacy;
  return (
    <div class="ladder privacy">
      <Top quiet={false} />
      <main class="privacy__body">
        <h1 class="privacy__title">{p.title}</h1>
        {p.paragraphs.map((text) => (
          <p key={text}>{text}</p>
        ))}
        <h2 class="privacy__title">{p.aboutTitle}</h2>
        {p.about.map((text) => (
          <p key={text}>{text}</p>
        ))}
        <p>
          <a href="https://github.com/LukV/singwithmerel" rel="noopener">
            {p.code}
          </a>
        </p>
      </main>
      <Foot />
    </div>
  );
}
