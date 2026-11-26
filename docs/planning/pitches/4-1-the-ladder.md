---
project: merel
type: pitch
status: in-cycle
block: 4-the-ladder
created: 2026-11-26
started: 2026-11-26
---
# 4.1 The ladder

**In brief.** The app becomes the ladder: the stage, five sing exercises, the recorded piano, the round play button, the exercise list and three settings, in three languages, on a phone and on a desktop. At the end Luk opens Merel and it is the new one; the old screen is no longer reachable.

## Problem

Merel as released asks a beginner to follow a feed of cards, read a staff, grant a microphone and be judged. Luk's prototype of 26 November does one thing, and he prefers it ([[019-the-ladder]]). The prototype is one HTML file on claude.ai: it has no languages, is not installable, and its surroundings are not the design.

## Sketch

Two sources, each ruling its half ([[design/ladder/_about|the ladder: design sources]]): the stage behaves as `docs/design/ladder/prototype.html`; everything around it looks as the four artboards in `docs/design/ladder/mockup/`. Port the behaviour, not the code: the prototype is plain script in one file, and the app stays Preact, signals and TypeScript ([[012-stack]]).

- **Scale and exercises**, pure and tested, in `melody/`: the eight notes with their semitones, and five exercises as lists of steps: up, down, up and down, in thirds, do mi sol do.
- **A pass as a timeline.** One function turns an exercise, a speed and the soft-piano setting into timed events (note, volume, phase, word, counter), as `startSing()` does in the prototype. It is pure, so the timing is unit-tested. A small player schedules the notes on the audio clock and the views on timers, and can stop at once.
- **Sound.** `audio/piano.ts` and `audio/tone.ts` stay and gain what the prototype's `note()` has: a start time, a length with a release, a volume, and a playback rate for do on G, A or D. The clips stay `public/piano/*.m4a`. The fix for iPhone silent mode on `fix/silent-mode` is not on `main` yet: ask Luk whether to merge it first, and keep what it does in the new audio path either way.
- **The stage** as one component: rungs laid out from the semitones, the word on its rung with the slide, the phase tag, the counter, the sentence, the three grounds. Rungs are buttons; keys 1 to 8 play them.
- **Around it**, from the mockup: ink ground, the MEREL wordmark, the key and speed at the top right; exercise rows with their dotted contour; bracketed options for Speed, Do sits on and Soft piano; the round play and stop disc. On a phone, one exercise button under the stage opens the paper sheet. On a desktop, exercises are the left rail and transport and settings the right rail, and both fade while a pass runs.
- **Languages.** Every string in `i18n/`, per language; the pages `/`, `/en/`, `/fr/` and `/nl/` stay. English says ti; French and Dutch say si. Luk's footnote sentence is translated, not rephrased.
- **Settings** (exercise, speed, do, soft piano) are remembered in the browser under a new key. The old `merel.v1` progress record is left alone and no longer read.
- **Type and tokens.** Archivo as a self-hosted variable font; the tokens of the design page replace `tokens.css`. Kalam and Hanken Grotesk go.
- **The old screen** (lesson, instrument, staff, Merel, the microphone flow) is no longer mounted. Deleting its code, assets and scripts is pitch 4.2; this pitch only removes what stands in the way.

## Cut line

The stage with the five sing exercises, the piano and the play button, in three languages, laid out for a phone. The desktop rails come next; remembered settings last.

## Out of scope

- Find the note by ear, and the Again and Show buttons: pitch 4.2.
- Deleting dead code, assets, scripts and their tests, and rewriting the product and architecture pages: pitch 4.2.
- New icons or a favicon: the blackbird icons and the manifest stay as they are ([[019-the-ladder]]).
- A light theme, more exercises, other scales, any score or progress.

## Risks

- **Fitting the stage.** The unit between rungs comes from the room the stage has. On a short phone the half steps get close; the stage must keep the word clear of the top line and every rung tappable. The prototype's `layout()` is the reference, and the stage height on a phone is the number to tune.
- **The slide and the type.** The word sits by its baseline, which depends on Archivo's metrics; the prototype uses 0.834 em. Check it in the browser check with a picture, not by eye alone.
- **First sound on iPhone.** The piano decodes after the first touch; the prototype waits up to 600 ms and then falls back to the plain tone. Keep that, and the silent-mode behaviour.
- **Translations.** Claude Code writes French and Dutch; Luk judges them in the scenario.

## Definition of done

- [ ] `/`, `/en/`, `/fr/` and `/nl/` show the ladder; nothing of the old screen is reachable.
- [ ] The five sing exercises play as two passes, blue then red, with the first note and the breath between, and stop at once on Stop.
- [ ] Rungs are spaced by semitones; the word slides to its rung; reduced motion makes it jump.
- [ ] Speed, Do sits on and Soft piano work and are remembered; the key and speed show at the top right.
- [ ] Phone and desktop follow the mockup: sheet on a phone, rails on a desktop, rails fade during a pass.
- [ ] Rungs, rows, options and the disc are real buttons, reachable by keyboard, with a visible focus; text passes 4.5:1.
- [ ] The timeline and the layout maths have unit tests; the browser check plays "Up the scale" on a desktop and a phone viewport and sees the stage turn blue, then red.
- [ ] The build has no errors or warnings; it installs with the icons it has now and works offline; no third-party request.
- [ ] `DESIGN.md` is rewritten from the design page; the docs this pitch made wrong are true again, or named for 4.2.
- [ ] Every machine-runnable step of the test scenario passes.

## Test scenario

What Luk runs at the end. Each step: the command or action, then what to see.

1. `npm run check`: types, lint and unit tests pass.
2. `npm run test:e2e`: the browser check passes on both viewports.
3. `npm run dev:phone`, and open the address on your phone. An ink page, MEREL at the top left, "do" on the bottom rung of a paper stage, a round play button.
4. Tap each rung, bottom to top. A piano note each, and the word jumps to the rung. (A person judges: are mi and fa, and si and do, clearly closer than the rest?)
5. Press play. Blue, the scale, the counter to 08 / 08; your first note; a breath; red, and the notes pass again softly while you sing.
6. Press play again and then stop on the fourth note. Silence at once; the stage is paper again.
7. Tap the exercise button. A paper sheet with five rows, each with a small dotted shape. Choose "Up and down": the sheet closes and the counter says 15 notes. Play it.
8. In the sheet: Speed to Brisk, Do sits on to G, Soft piano to Off. Play: faster, lower, and your turn is silent. Reload: the choices are still there.
9. On a laptop, `npm run dev` and http://localhost:5173. Exercises left, stage in the middle, play and settings right. Press play: both sides fade. Keys 1 to 8 play the rungs; Tab reaches every control.
10. Open /fr/ and /nl/. (A person judges: is every line in the right language, and does it read well?)

---

## What actually happened

*(At the end: one paragraph on what landed, what was cut, what surprised us.)*
