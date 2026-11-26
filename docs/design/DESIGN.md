---
project: merel
type: design
status: living
updated: 2026-11-26
---
# Design

**In brief.** One lit surface on an ink page: the stage, a ladder of eight rungs spaced by the real pitch interval, with the note in play set huge and climbing it. The stage is paper at rest, blue while the piano plays and red while you sing; colour means whose turn it is, and nothing else. Around it, one list of exercises, one round play button and three settings, in one family, Archivo. The ladder is our notation ([[019-the-ladder]]).

## Where to look

[[design/ladder/_about|The ladder: design sources]] holds the two sources and says which rules what: `ladder/prototype.html` rules how the stage behaves, sounds and moves; the four artboards in `ladder/mockup/` rule everything around it, on a phone and on a desktop. This page holds the rules and the tokens a stylesheet needs; `src/styles/tokens.css` and `src/styles/ladder.css` follow it.

The earlier sources (`assets/merel/`, `assets/signs/`, `mockup/`, and the [style guide canvas](https://claude.ai/artifact/5seqHFaDNWxYoyJ2sa95wY)) describe Merel 0.3 and are no longer used by the app; pitch 4.2 removes the files.

## Tokens

| Token | Value | Use |
|---|---|---|
| ink | #141414 | the ground of every page; text on paper |
| paper | #EFEFEA | text on ink; the stage at rest; the play button; the exercise sheet |
| quiet on ink | #A3A39B | tags, unchosen options, the footnote |
| quiet on paper | #6C6C66 | tags and unchosen options on the sheet |
| hairline | #3A3A36 | rules between rows on ink |
| play | #2443D6 | the stage while the piano plays; text on it is white |
| sing | #E5341C | the stage while you sing; text on it is white |

## Type

One family, Archivo, a variable font with width and weight axes, self-hosted (the Latin file of `@fontsource-variable/archivo`). Three cuts carry everything.

| Role | Cut |
|---|---|
| The word in play, the wordmark MEREL | weight 900 at 62% width, tight tracking; the word in lower case, the wordmark in capitals |
| Names: an exercise, Play, the chosen option | weight 800 at 87% width |
| Tags: LISTEN, EXERCISE, 04 / 08, rung names | weight 700 at 75% width, upper case, tracked 0.14em, 12 to 14 px (rung names 800 at 75%, lower case) |
| Body text | regular width at 500 |

## The stage

- **Rungs.** Eight, do at the bottom, 24 px above the stage's bottom edge. A rung's height above do is its semitones times one unit: 0, 2, 4, 5, 7, 9, 11, 12. The unit is the room up to the top, less 78 px for the top line and 0.76 of the word's size, divided by twelve. Each rung is a thin line with its name, and its letter where the language uses letters (English and Dutch; not French), at the right. The rung in play is 3 px and at full strength; the others are faint lines with labels at 75%.
- **The word.** The name of the note in play, its baseline 5 px above its rung (Archivo's baseline is 0.834 em below the top of a line-height 1 box), at the left. It is 124 px on a phone and 168 px on a desktop, smaller on a short stage. When the note changes it slides to the new rung in 300 ms with `cubic-bezier(.2, .85, .25, 1)`. The hop from mi to fa is half the hop from re to mi; the motion is never replaced by a fade. Under reduced motion it jumps.
- **Top line.** Left, a dot and the phase in a tag: Ready, Listen, Your turn next, Your first note, Breathe in, Sing, Well done, Stopped, or after a tap the rung's letter. Right, a counter: `04 / 08` while a pass runs, `08 notes` at rest. Under it, at most one short sentence.
- **Colour.** Paper with ink text at rest; blue while the piano plays; red while you sing. The change is a 220 ms fade of the whole box.
- **Touch.** A rung is a button and plays its note when tapped. Its tap area runs to the midpoints of its neighbours, so the half steps get about 38 px on a 500 px phone stage. Keys 1 to 8 do the same.

## Around the stage

- **Ground.** Ink, everywhere. The stage is the only lit surface.
- **Top.** The wordmark MEREL at the left. At the right, two quiet tag lines: the key (C major; in French, do majeur) and the speed (66 per minute).
- **Exercises.** A row per exercise: a small dotted contour of its shape (a dot per note, higher for a higher note), its name, its number of notes. The chosen row is paper with ink text (ink with paper text on the sheet).
- **Options.** Plain words; the chosen one is heavier and in square brackets: `Slow [ Easy ] Brisk`. No pills anywhere. Speed (Slow, Easy, Brisk), Do sits on (G, A, C, D), Soft piano (On, Off).
- **Transport.** One round paper disc with a play or stop sign: 76 px on a phone, 112 px on a desktop, where its name and a hint stand beside it (Play, Listen first, then sing; Stop, Your turn, note 5 of 8).
- **Footnote.** "The height difference between steps represents the pitch interval. Mi–fa and ti–do are half steps." Luk's wording, translated, not rephrased; English says ti.
- **Last line.** The three languages and Privacy and about, as quiet tags.

**On a phone** (narrower than 960 px): the top, the stage (as tall as the screen allows, 380 to 520 px), the footnote, then one row with the exercise button and the disc. The exercise button opens a paper sheet from the bottom with the rows and the options; choosing a row closes it.

**On a desktop** (960 px and wider): exercises are the left rail, the stage the middle, the disc and the options the right rail with the footnote and "Keys 1 to 8 play the rungs" at its foot. While a pass runs, both rails fade to 45%; the stage and the disc stay at full strength.

## Sound and time

From the prototype's script; the numbers are a starting point Luk can tune by ear, and live in `src/pass/timeline.ts`.

- A sing exercise is two passes. The piano plays the exercise (blue). One beat of rest (paper). The first note again for two beats at 0.7 (blue). One beat to breathe (red). Then the same notes in time for you to sing (red), with the piano at 0.22, or silent when Soft piano is off.
- Speeds: Slow 50, Easy 66, Brisk 88 notes per minute. A note sounds for 0.94 of a beat and rings out over 0.3 s.
- Do sits on C. G, A and D come from playing the same eight recordings slower or faster.
- A tap on a rung plays its note for 0.9 s and turns the stage blue for 0.8 s.

## Rules

1. **Colour means whose turn it is**: blue the piano, red you. There are no note colours.
2. **The ladder is our notation**: the rungs' spacing shows the whole and half steps, and the word names the note.
3. **Colour is never the only cue**: the phase is always written in the top line, and the disc shows play or stop.
4. **Touch targets at least 44 px**, the rungs' half steps excepted where a short phone leaves less (never under 24 px). Text contrast at least 4.5:1, with one known exception: white on the sing red is 4.34:1.
5. **Only the stage moves**: the word slides, the stage changes colour, the rails fade. Nothing else animates, and under reduced motion nothing slides or fades.

## Icons

The bird is gone from the app and stays as its sign on the home screen and the browser tab ([[019-the-ladder]]). The blackbird's head in profile on a paper tile: a black disc, the orange eye ring and the orange beak, nothing else (Luk, 2026-11-14: the tuft and bow tie were too busy at 16 px). The tile keeps it readable on dark tab bars as well as light ones, down to 16 px. The files are in `assets/icons/`; `preview.png` shows every size on light and dark.

| File | Use |
|---|---|
| `favicon.svg` | the browser tab, modern browsers: `<link rel="icon" href="/favicon.svg" type="image/svg+xml">` |
| `favicon.ico` | fallback with 16, 32 and 48 px: `<link rel="icon" href="/favicon.ico" sizes="any">` |
| `apple-touch-icon.png` | 180 px, iOS home screen: `<link rel="apple-touch-icon" href="/apple-touch-icon.png">` |
| `icon-192.png`, `icon-512.png` | the web app manifest, purpose `any` |
| `icon-maskable-512.png` | the manifest, purpose `maskable`: full-bleed paper, the head inside the safe zone |
| `icon-maskable.svg`, `icon-32.png` | sources and a small PNG for anything else |

They are copied into `public/` as they are (all but the sources and the preview), with the favicon links in `index.html`; the manifest lists them.
