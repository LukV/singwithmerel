import { expect, test, type Page } from '@playwright/test';

// Counts the piano recordings and plain tones the page starts, and any request for the microphone.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __recordings: number[]; __tones: number; __mic: number };
    w.__recordings = [];
    w.__tones = 0;
    w.__mic = 0;
    const play = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (this: AudioBufferSourceNode, ...args: [number?, number?, number?]) {
      w.__recordings.push(Math.round((this.buffer?.duration ?? 0) * 10) / 10);
      return play.apply(this, args);
    };
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (this: OscillatorNode, ...args: [number?]) {
      w.__tones++;
      return start.apply(this, args);
    };
    if (navigator.mediaDevices) {
      navigator.mediaDevices.getUserMedia = () => {
        w.__mic++;
        return Promise.reject(new Error('no'));
      };
    }
  });
});

const stage = (page: Page) => page.getByRole('region', { name: 'The scale as a ladder' });
const word = (page: Page) => page.locator('.stage__word');
const recordings = (page: Page) => page.evaluate(() => (window as unknown as { __recordings: number[] }).__recordings.length);

test('the ladder: eight rungs spaced by semitones, and a tap plays the piano', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.getByRole('heading', { name: 'Merel' })).toBeVisible();
  await expect(stage(page).locator('.rung')).toHaveCount(8);
  await expect(word(page)).toHaveText('do');
  await expect(page.locator('.stage__count')).toHaveText('08 notes');

  // Mi to fa is half of re to mi; ti to do half of la to ti.
  const ys = await stage(page)
    .locator('.rung__bar')
    .evaluateAll((bars) => bars.map((b) => b.getBoundingClientRect().top));
  const gap = (a: number, b: number) => ys[a]! - ys[b]!;
  expect(gap(2, 3) / gap(1, 2)).toBeCloseTo(0.5, 1);
  expect(gap(6, 7) / gap(5, 6)).toBeCloseTo(0.5, 1);

  await stage(page).getByRole('button', { name: 'sol, G' }).click();
  await expect(word(page)).toHaveText('sol');
  await expect(stage(page)).toHaveAttribute('data-phase', 'play');
  await expect(page.locator('.stage__phase')).toHaveText('G');
  await expect.poll(() => recordings(page)).toBe(1);
  await expect(stage(page)).toHaveAttribute('data-phase', 'rest');

  // The word sits by its baseline on its rung, a few pixels above the line.
  await page.waitForTimeout(400);
  const { baseline, line } = await page.evaluate(() => {
    const probe = document.createElement('span');
    probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    document.querySelector('.stage__word')!.append(probe);
    const baseline = probe.getBoundingClientRect().top;
    probe.remove();
    return { baseline, line: document.querySelector('.rung.is-now .rung__bar')!.getBoundingClientRect().top };
  });
  expect(line - baseline).toBeGreaterThan(1);
  expect(line - baseline).toBeLessThan(9);
});

test('play Up the scale: blue while the piano plays, then red, and Stop stops at once', async ({ page }) => {
  await page.goto('/en/');
  await page.getByRole('button', { name: 'Play' }).click();
  await expect(stage(page)).toHaveAttribute('data-phase', 'play');
  await expect(page.locator('.stage__phase')).toHaveText('Listen');
  await expect(page.locator('.stage__count')).toHaveText('04 / 08', { timeout: 6000 });
  await expect(page.locator('.stage__phase')).toHaveText('Your first note', { timeout: 10_000 });
  await expect(stage(page)).toHaveAttribute('data-phase', 'sing', { timeout: 5000 });
  await expect(page.locator('.stage__phase')).toHaveText('Sing', { timeout: 3000 });
  // Eight notes, the first again, and the soft piano under your turn.
  await expect.poll(() => recordings(page)).toBeGreaterThanOrEqual(10);

  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(stage(page)).toHaveAttribute('data-phase', 'rest');
  await expect(page.locator('.stage__phase')).toHaveText('Stopped');
  await expect(word(page)).toHaveText('do');
  const after = await recordings(page);
  await page.waitForTimeout(1500);
  expect(await recordings(page)).toBe(after);
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { __mic: number }).__mic)).toBe(0);
});

test('choose an exercise and the options; they are remembered', async ({ page, isMobile }) => {
  await page.goto('/en/');
  if (isMobile) {
    await page.getByRole('button', { name: /Exercise/ }).click();
    const sheet = page.getByRole('dialog');
    await expect(sheet.locator('.row')).toHaveCount(5);
    await sheet.getByRole('button', { name: /Up and down/ }).click();
    await expect(sheet).toBeHidden();
    await page.getByRole('button', { name: /Exercise/ }).click();
  } else {
    await page.getByRole('button', { name: /Up and down/ }).click();
  }
  await expect(page.locator('.stage__count')).toHaveText('15 notes');
  const options = isMobile ? page.getByRole('dialog') : page.locator('.rail--right');
  await options.getByRole('group', { name: 'Speed' }).getByRole('button', { name: 'Brisk' }).click();
  await options.getByRole('group', { name: 'Do sits on' }).getByRole('button', { name: 'G' }).click();
  await options.getByRole('group', { name: 'Soft piano' }).getByRole('button', { name: 'Off' }).click();
  await expect(options.getByRole('button', { name: 'Brisk' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.top__key')).toHaveText(/G major\s*88 per minute/);
  await expect(stage(page).getByRole('button', { name: 'sol, D' })).toBeAttached();

  await page.reload();
  await expect(page.locator('.top__key')).toHaveText(/G major\s*88 per minute/);
  await expect(page.locator('.stage__count')).toHaveText('15 notes');
});

test('keys 1 to 8 play the rungs; Tab reaches every control', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a keyboard on a desktop');
  await page.goto('/en/');
  await page.keyboard.press('5');
  await expect(word(page)).toHaveText('sol');
  await page.keyboard.press('8');
  await expect(word(page)).toHaveText('do');
  await expect(page.locator('.rung').nth(7)).toHaveClass(/is-now/);

  const reached = new Set<string>();
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    reached.add(await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent ?? ''));
  }
  for (const name of ['do, C', 'do high, C', 'Play', 'Up the scale08', 'Brisk', 'Off']) expect([...reached]).toContain(name);
});

test('French and Dutch: their names, and si', async ({ page }) => {
  await page.goto('/fr/');
  await expect(page.locator('.rung__label').nth(1)).toHaveText('ré');
  await expect(page.locator('.rung__label').nth(6)).toHaveText('si');
  await expect(page.locator('.rung__label i')).toHaveCount(0);
  await expect(page.locator('.top__key')).toContainText('do majeur');
  await expect(page.locator('.footnote')).toContainText('Mi–fa et si–do sont des demi-tons.');

  await page.goto('/nl/');
  await expect(page.locator('.rung__label').nth(6)).toHaveText('siB');
  await expect(page.locator('.stage__msg')).toHaveText('Tik op een sport om ze te horen, of druk op afspelen.');
  await expect(page.locator('.footnote')).toContainText('halve tonen');
});

test.describe('on a phone', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('the mockup: stage, footnote, exercise and play, nothing wider than the phone', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('.disc')).toBeInViewport();
    await expect(page.locator('.pick')).toBeInViewport();
    const box = await stage(page).boundingBox();
    expect(box?.height).toBe(500);
    // Every rung can be tapped: about 34 px for the half steps.
    const heights = await stage(page)
      .locator('.rung')
      .evaluateAll((rungs) => rungs.map((r) => r.getBoundingClientRect().height));
    for (const h of heights) expect(h).toBeGreaterThanOrEqual(34);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });
});
