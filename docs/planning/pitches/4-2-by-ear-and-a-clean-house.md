---
project: merel
type: pitch
status: ready
block: 4-the-ladder
created: 2026-11-26
---
# 4.2 By ear, and a clean house

**In brief.** Merel gets its second kind of exercise back, on the ladder: you hear do, then one note, and find its rung; a miss says only higher or lower. Then everything the old Merel needed leaves the repository and the docs. At the end Luk plays find-the-note, and reads docs that describe the app he sees.

## Problem

After 4.1 Merel only leads; it never asks you to listen for a note, which was half of the brief. And the repository still carries a bird, voice clips, a pitch detector, a judge, a staff, progress and the scripts and tests around them, and docs that describe an app that no longer exists.

## Sketch

**Find the note**, as `ask()`, `guess()` and `found()` in `docs/design/ladder/prototype.html`.

- One more row in the exercise list, "Find the note", with its options in brackets: do re mi, do to sol, all eight. Rungs outside the chosen set are faint and do nothing.
- Play: the piano plays do (blue, the word "do" on its rung), then one other note from the set, never the same twice in a row. The word is "?", half-way up; the tag says Which note?.
- Tap the right rung: the word lands on it, the note sounds, the tag says Yes. The disc plays the next one.
- Tap a wrong rung: its name is struck through, you hear your note and then the one you look for, and the word says higher or lower. You try again as often as you like. Nothing is counted, shown or remembered.
- Two smaller outlined discs appear while a note is open: Again plays do and the note once more; Show reveals it.
- The asking and guessing is a small pure state machine with unit tests; the browser check finds a note after one wrong tap.

**A clean house.**

- Remove from the code: `listen/`, `round/`, `progress/`, `audio/voice.ts`, the Merel, staff, lesson, tips, privacy, progress and dev-control components, their styles and tests, and anything else nothing imports any more.
- Remove from the tree: `public/voice/`, `voice/`, `scripts/voice.ts`, `scripts/tune.ts` and what only they use, `tests/e2e/fake-mic.ts`, the `voice` and `tune` commands. `scripts/piano.ts` stays; it borrows WAV reading and pitch measuring from `scripts/voice/`, so move those pieces before deleting the rest. Remove the Kalam and Hanken Grotesk packages.
- Remove from the docs' assets: `docs/design/assets/merel/`, the hand-drawn signs and the wordmark, and the four old artboards in `docs/design/mockup/`. Keep `docs/design/assets/icons/` and the icons in `public/`: the blackbird's head stays Merel's icon ([[019-the-ladder]]), and the rewritten [[DESIGN]] keeps its Icons section.
- Rewrite, so they describe 0.4.0: [[0010-vision]] (the five rules, with the ladder as our notation in place of the staff), [[0020-features]], [[architecture/0010-overview|the overview]], `docs/_about.md`, `AGENTS.md`, `README.md`, and the one privacy sentence in the app, which no longer mentions a microphone. Mark `docs/reference/0010-voice-clips.md` and the decisions [[019-the-ladder]] replaces as superseded; do not delete decisions.
- The service worker precaches the piano and the font, and nothing that is gone.

## Cut line

Find the note with all eight notes and "higher" or "lower"; the smaller sets, Again and Show come next. The clean house is not optional: the block does not end with dead code.

## Out of scope

- New icons, a favicon or a social image: the ones we have stay.
- Melodies of several notes by ear, rhythm, a wider range.
- Any count of right answers, streak, timer or level.

## Risks

- **Deleting too much.** `scripts/piano.ts` and its test lean on `scripts/voice/`; the build plugins and the manifest name files that move. Delete in small commits, with `npm run check`, the browser check and a build after each group.
- **The old progress record.** `merel.v1` stays in people's browsers. We leave it there unread; clearing other keys than our own is not ours to do.
- **Docs that link to what is gone.** Wikilinks to removed pages and decisions must still resolve; superseded decisions stay as files.

## Definition of done

- [ ] Find the note works with the three sets, never repeats a note twice in a row, and tells a miss only higher or lower.
- [ ] Again and Show appear only while a note is open; nothing is counted or stored.
- [ ] The state machine has unit tests; the browser check misses once and then finds the note.
- [ ] No file, package, script, asset or test of the bird, the voice, the microphone, the judge, the staff, the feed or progress remains; `npm run piano` still works.
- [ ] `npm run build` prints no warning; the app installs and works offline; no third-party request; the app never asks for the microphone.
- [ ] Vision, features, the overview, `docs/_about.md`, `AGENTS.md` and `README.md` describe 0.4.0; replaced decisions are marked superseded.
- [ ] Every machine-runnable step of the test scenario passes.

## Test scenario

What Luk runs at the end. Each step: the command or action, then what to see.

1. `npm run check` and `npm run test:e2e`: both pass.
2. `npm run build`: no warning.
3. `npm run dev:phone`, open it on your phone, and choose "Find the note" with "do to sol". Do to sol are bright, la to the high do are faint.
4. Press play. Do sounds, blue; then one note, and the word is "?".
5. Tap a rung you know is wrong. Its name is struck through; you hear two notes; the word says higher or lower. Tap again until you find it: the word lands on the rung and the tag says Yes.
6. Play five more. No number appears anywhere. (A person judges: does a miss feel like help, not like a mark?)
7. With a note open, press Again: do and the note once more. Press Show: it lands on its rung.
8. Tap a faint rung: nothing happens.
9. In the browser's site settings, check that the site has never asked for the microphone.
10. `git ls-files | grep -i -E "voice|merel-|listen|judge|staff"`: only what the docs explain is left.
11. Read `docs/product/0010-vision.md` and `AGENTS.md`. (A person judges: is this the app you just used?)

---

## What actually happened

*(At the end: one paragraph on what landed, what was cut, what surprised us.)*
