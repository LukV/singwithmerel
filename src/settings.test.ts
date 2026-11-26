import { describe, expect, it } from 'vitest';
import { DEFAULTS, parseSettings } from './settings';

describe('settings', () => {
  it('starts with Up the scale, Easy, do on C, the soft piano on', () => {
    expect(parseSettings(null)).toEqual(DEFAULTS);
  });

  it('reads what was chosen', () => {
    const saved = { exercise: 'thirds', speed: 'brisk', root: 'G', soft: false, lang: 'nl' };
    expect(parseSettings(JSON.stringify(saved))).toEqual(saved);
  });

  it('falls back value by value on anything it does not know', () => {
    expect(parseSettings(JSON.stringify({ exercise: 'find8', speed: 66, root: 'F', soft: 'yes', lang: 'de' }))).toEqual(DEFAULTS);
    expect(parseSettings('{broken')).toEqual(DEFAULTS);
    expect(parseSettings('[]')).toEqual(DEFAULTS);
  });
});
