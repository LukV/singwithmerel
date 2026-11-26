---
project: merel
type: design
status: living
updated: 2026-11-26
---
# The ladder: design sources

**In brief.** Two sources describe the new Merel ([[019-the-ladder]]), and each rules its own half. `prototype.html` is a working page: it rules how the stage behaves, sounds and moves. `mockup/` holds four artboards: they rule everything around the stage, on a phone and on a desktop. Where the two differ, the stage follows the prototype and the surroundings follow the mockup. [[DESIGN]] still describes Merel as released; pitch 4.1 rewrites it from this page.

## Where to look

| Path | What | Use |
|---|---|---|
| `prototype.html` | the working prototype, one file, plain JavaScript | open it in a browser to see and hear the stage; read its script for timing, geometry and the by-ear exercise. It loads `piano/<pitch>.mp3` beside it, which is not copied here, so on its own it falls back to a plain tone; in the app the notes are `public/piano/*.m4a` |
| `mockup/Main.dc.html` | phone, listening | the practice screen |
| `mockup/MobileSheet.dc.html` | phone, the exercise sheet open | what the exercise button opens |
| `mockup/Desktop.dc.html` | desktop, ready | rails left and right of the stage |
| `mockup/DesktopSing.dc.html` | desktop, singing | the rails fade while you sing |

The artboards need the canvas runtime to render, so they do not open on their own: read them for layout, sizes, colours and copy. The canvas is public: [Merel mockup](https://claude.ai/artifact/SnCbvxAnMZvQvujq7aAX6Z). The live prototype is [Merel](https://claude.ai/artifact/X9zzycvyzYFd9orpD6W4Hu), private to Luk unless he shares it. The prototype's own surroundings (paper page, pills, an inline settings panel, "By ear" as an exercise name) are superseded by the mockup. So is its header: the app is called Merel.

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

Colour means whose turn it is, and nothing else. There are no note colours.

## Type

One family, Archivo, as a variable font with the width and weight axes, self-hosted like the fonts before it. Three cuts carry everything. The word in play: weight 900 at 62% width, tight tracking, lower case. Names (an exercise, Play): weight 800 at 87% width. Tags (LISTEN, EXERCISE, 04 / 08): weight 700 at 75% width, upper case, tracked 0.14em, 12 to 14 px. Body text is the regular width at 500.

## The stage

The stage is one box. At rest it is paper with ink text; while the piano plays it is blue; while you sing it is red. The change is a 220 ms fade of the whole box.

- **Rungs.** Eight, do at the bottom. A rung's height above do is its semitones times one unit: 0, 2, 4, 5, 7, 9, 11, 12. The unit is whatever fits: the room between the bottom rung and the top, less the height of the word, divided by twelve (`layout()` in the prototype). Each rung is a thin line with its name and letter at the right. The rung in play is thicker and at full strength.
- **The word.** The name of the note in play, with its baseline on its rung, at the left. When the note changes it slides to the new rung in 300 ms with `cubic-bezier(.2, .85, .25, 1)`. The hop from mi to fa is half the hop from re to mi; that is the point of the whole design, so the motion is never replaced by a fade. With reduced motion it jumps.
- **Top line.** Left, a dot and the phase in a tag: Ready, Listen, Your turn next, Your first note, Breathe in, Sing, Well done. Right, a counter: `04 / 08` while a pass runs, `08 notes` at rest. Under it, at most one short sentence.
- **Touch.** A rung plays its note when tapped. Its tap area runs to the midpoints of its neighbours, so the half steps still get about 34 px on a phone. Keys 1 to 8 do the same.

## Around the stage

- **Ground.** Ink, everywhere. The stage is the only lit surface.
- **Top.** The wordmark MEREL at the left, in the word's cut, upper case. At the right, two quiet tag lines: the key and the speed.
- **Exercises.** A row per exercise: a small dotted contour of its shape, its name, its number of notes. The chosen row is paper with ink text. On a desktop the rows are the left rail. On a phone one button under the stage shows the current exercise and opens a paper sheet with the same rows.
- **Options.** Plain words; the chosen one is in square brackets and heavier: `Slow [ Easy ] Brisk`. No pills anywhere.
- **Transport.** Round. One paper disc with a play or stop sign: 76 px on a phone, 112 px on a desktop. By ear adds two smaller outlined discs, Again and Show, as in the prototype.
- **While you practise.** On a desktop both rails fade to 45% while a pass runs; the stage and the stop button stay at full strength.
- **Footnote.** "The height difference between steps represents the pitch interval. Mi–fa and si–do are half steps." Luk's wording; it is translated, not rephrased.

## Sound and time

Taken from the prototype's script; the numbers are a starting point Luk can tune by ear.

- A sing exercise is two passes. The piano plays the exercise (blue). One beat of rest. The first note again for two beats, a little softer. One beat to breathe (the stage is already red). Then the same notes in time for you to sing (red), with the piano at about a fifth of its volume, or silent when "Soft piano" is off.
- Speeds: Slow 50, Easy 66, Brisk 88 notes per minute. A note sounds for 0.94 of a beat and rings out over 0.3 s.
- Do sits on C. G, A and D come from playing the same eight recordings at another speed.
- A tap on a rung plays its note for 0.9 s and turns the stage blue for 0.8 s.
