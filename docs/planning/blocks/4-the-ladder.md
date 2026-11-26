---
project: merel
type: block
status: in-cycle
updated: 2026-11-26
---
# Block 4: The ladder

**In brief.** Merel 0.4.0 is a different app under the same name: one ladder of eight rungs, a huge note that climbs it, a piano that leads and a round play button. Everything that examined you is gone. Two pitches, one branch, one pull request at the end.

## Framing

On 26 November Luk tried a standalone prototype of Merel's own brief and found it much better than Merel as released ([[019-the-ladder]]). The released app has a bird, a lesson feed, a staff, a microphone and a judge; the prototype has one stage and does one thing. This block replaces the first with the second, keeps what was worth keeping (the name, the domain, three languages, the recorded piano, the static installable app, the release train), and removes the rest from the code and the docs.

Read first: [[019-the-ladder]], [[design/ladder/_about|the ladder: design sources]], then `docs/design/ladder/prototype.html` and the four artboards in `docs/design/ladder/mockup/`. [[0010-vision]], [[0020-features]], [[DESIGN]] and [[architecture/0010-overview|the overview]] still describe 0.3.0; this block rewrites them.

## Slots

| # | Pitch | Status | What Luk can try at the end |
|---|---|---|---|
| 4.1 | [[4-1-the-ladder\|The ladder]] | in-cycle | The new Merel on a phone and a laptop: five sing exercises, the stage that turns blue and red, the piano, in three languages |
| 4.2 | [[4-2-by-ear-and-a-clean-house\|By ear, and a clean house]] | ready | Find a note by ear with only "higher" or "lower"; and nothing of the old Merel left in the app, the repository or the docs |

## Definition of done

Items marked *(after release)* become true only after Luk merges, bumps and tags; `finish-block` leaves them open.

- [ ] The app is the ladder of [[019-the-ladder]]: the stage behaves as `prototype.html`, the surroundings look as the mockup, on a phone and on a desktop.
- [ ] Five sing exercises and find-the-note by ear work, with the recorded piano, at three speeds, with do on C, G, A or D.
- [ ] English, French and Dutch each have their page; no string is hard-coded; English says ti, French and Dutch say si.
- [ ] Nothing scores, counts or resets; the app never asks for the microphone.
- [ ] The bird, the voice clips, the listening code, the staff, the lesson feed, progress and the scripts that served them are gone from the repository.
- [ ] It still installs as a web app with the blackbird icons it has now, works offline after a first visit, and makes no third-party request.
- [ ] Unit tests and the browser check pass on a desktop and a phone viewport; the build has no errors or warnings; CI is green on the pull request.
- [ ] Every page in `docs/`, and `AGENTS.md`, is true for what was built.
- [ ] *(after release)* `v0.4.0` is live on singwithmerel.com with its GitHub release.

## Test scenario

Luk runs this on the candidate at https://next.singwithmerel.com, after merging and `cz bump --prerelease rc`. About ten minutes, with sound on.

1. On your phone, open the site. An ink page, MEREL at the top left, the paper stage with "do" on the bottom rung, a round play button.
2. Tap rungs from the bottom up. Each plays a piano note and the word jumps to it; mi and fa sit close together, and so do si and the high do.
3. Press play. The stage turns blue, the piano plays the scale, and the word climbs; the counter runs to 08 / 08. Then your first note, a breath, and the stage turns red: sing along with the word. (A person judges: does the climb from mi to fa feel shorter than from re to mi?)
4. Press stop halfway. It stops at once and is ready again.
5. Open the exercise sheet. Choose "In thirds", then "Do mi sol do". Each plays the shape its little contour shows.
6. In the sheet, set Speed to Slow and Soft piano to Off; play. It is slower, and your turn is silent.
7. Choose "Find the note". You hear do, then one note. Tap a wrong rung on purpose: you hear yours, then the one you look for, and it says only higher or lower. Find it. Nothing counted anything.
8. Switch the phone to silent mode and press play. (A person judges: is there still sound, as since the silent-mode fix?)
9. Turn on aeroplane mode and reload. The app opens and plays.
10. On a laptop, open the site. Exercises at the left, the stage in the middle, play and the settings at the right. Press play: both sides fade and the stage stays bright. Keys 1 to 8 play the rungs.
11. Open /fr/ and /nl/. Everything is in that language, and si is si. (A person judges: is the Dutch and the French right?)

## Later

*(Things that turn up during the block and wait for a later one.)*

- The later levels agreed on 14 November (a wider range, rhythm, longer melodies) have no home yet in the ladder.

## What actually happened

*(At the end.)*
