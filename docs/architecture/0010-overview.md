---
project: merel
type: architecture
status: draft
updated: 2026-11-26
---
# Overview

**In brief.** Merel is a static, installable web app (a PWA): HTML, CSS, JavaScript, fonts and audio clips, served over HTTPS at singwithmerel.com ([[010-hosting]]). Everything runs in the browser: the melody generator, the clip player, the pitch detector and the progress store. There is no server, no database and no third-party call at runtime. The stack is [[012-stack]].

Since pitch 4.1 the app is the ladder ([[019-the-ladder]]): `ui/Ladder.tsx` is mounted, and the lesson, the instrument, Merel, the microphone and progress are not. Their code (`round/`, `listen/`, `progress/`, `audio/voice.ts`, the old `ui/` components, `legacy-state.ts`) is still in the tree, and the sections below on rounds, voice evaluation and progress still describe it; pitch 4.2 removes that code and rewrites this page.

## Stack

| Part | Choice | Why |
|---|---|---|
| Build | Vite + TypeScript | static output, fast, what Claude Code knows well |
| UI | Preact with signals | small bundle on a phone; Merel and the staff are SVG |
| Install, offline | a web app manifest and a small service worker written by the build (`build/service-worker.ts`) | keeps the app and all clips at the first visit; no plugin to follow |
| Audio out | Web Audio API, one AudioContext | sample-accurate scheduling of clips; the keys play recorded piano notes ([[013-piano-samples]]) |
| Audio in | getUserMedia + an AudioWorklet | microphone frames off the main thread |
| Pitch | YIN, our own small implementation (`src/listen/yin.ts`), in the AudioWorklet ([[015-pitch-detector]]) | no AI, no dependency, runs on the device; the same code checks Merel's clips |
| Hosting | S3 (eu-north-1) and CloudFront behind Route 53 ([[010-hosting]]); the setup is in `deploy/README.md` | the domain is already in Route 53 |
| CI and deploy | GitHub Actions: checks on every push; a release tag deploys through OIDC, candidates to next.singwithmerel.com | no keys in GitHub; only a tag goes live |
| Versions | semantic versioning, Conventional Commits, commitizen ([[011-versions-and-releases]]) | a changelog and real releases |

## Modules

```
src/
  main.tsx, app.tsx  # entry point; the ladder, or privacy and about
  state.ts    # the app's signals: language, page, settings
  settings.ts # the merel.settings record: exercise, speed, where do sits, soft piano, language
  melody/     # the scale; exercises.ts: the rungs' semitones, the five sing exercises, do on G, A, C or D; pure, tested
  pass/       # timeline.ts: a sing exercise as timed cues (pure, tested); player.ts: plays them on the audio clock, stops at once
  audio/      # the AudioContext and the page's audio session, the plain tone, the piano notes with start, length, volume and rate
  round/      # one round as a small state machine (round.ts), and the controller that plays it
  listen/     # YIN, the pitch tracker and its worklet, the microphone, the mild judge, Merel listening while Sing is on
  progress/   # the merel.v1 record in local storage, levels and dots, the progress code
  i18n/       # languages and paths; EN, FR, NL strings and note names, one file each
  ui/         # Ladder (the screen), Stage, Exercises, Options, Disc, Sheet, Top, Foot, Privacy; ladderLayout.ts: where the rungs sit (pure, tested)
  styles/     # tokens.css (the tokens of DESIGN.md, Archivo) and ladder.css
  offline.ts  # registers the service worker
  install.ts  # the install prompt, and whether Merel runs from the home screen
build/        # Vite plugins: a static page per language, the service worker; design SVGs cleaned on import
public/       # the icons, the manifest, robots.txt; voice/ holds Merel's clips and their list, voice.json; piano/ the eight piano notes
voice/        # the clips' WAV sources, never published; npm run voice checks and converts them; make/ is how they are made
scripts/      # npm run voice: reads WAV, measures pitch (YIN), converts to AAC; npm run piano makes the piano notes; npm run tune labels recordings and prints what the judge finds in them
deploy/       # the one-time AWS setup, the upload, the CloudFront path function and response headers
```

**Pages and languages.** The build writes `/en/`, `/fr/` and `/nl/` as static pages, each with its `lang`, title and description, the privacy and about page in each (`/en/privacy/`), and a `/` that runs the same app. On load the app picks the language (the path, then the stored choice, then the browser), stores it in `merel.settings` and moves to its path; the language links in the last line do the same without a reload, and stays on the page it is on.

**Offline.** After the build, `build/service-worker.ts` writes `dist/sw.js` with the list of every file (pages, script, style, woff2 fonts, icons, the clips) and a version made from their contents. At the first visit the worker keeps them all. Pages come from the network when there is one, so the next start shows a new release, and from the kept copy when there is none; everything else comes from the kept copy first. A new build is a new cache, fetched in the background, which then replaces the old one. The app asks for an update each time it comes back into view. When a new release takes over a page that is already open, the page reloads itself: at once if no pass is under way, otherwise when the pass ends or the app goes to the background. So an installed app that is only ever resumed, never closed, still moves on; the settings are on the device, so the reload loses nothing.

**Serving.** CloudFront serves a private S3 bucket per site, with a small function on every request (`deploy/paths.js`): www moves to the bare domain, `/fr` moves to `/fr/`, and a folder serves its `index.html`. Every response carries the headers in `deploy/headers.json`: HSTS, a content security policy that allows only our own host, no framing, no referrer; next.singwithmerel.com adds `noindex`. `vite preview` sends the same headers, so the browser check runs under the same rules. Hashed files are cached for a year; everything else is checked on every visit.

**Drawings.** Merel, the wordmark and the clef are imported from `docs/design/assets/` and cleaned at build time. Hand-drawn lines (the staff, the lesson path, underlines) are drawn per size from a seeded wobble, never stretched; the staff measures its box and places everything in multiples of half a line space.

## One round in code

1. A singing card has Listen and Sing ([[018-listen-and-sing]]); `round` takes the card's notes from `melody`: a fixed scale, or a random shape, kept until it is sung, then a new one, never the one before.
2. **Listen:** `audio` loads the named clips (or "du" in recognition) and schedules them a beat apart at 90 per minute on the audio clock; a clip that is missing or does not decode is a plain tone at its pitch. The controller follows the audio clock frame by frame, so the staff marks the note that sounds; Merel sings. On a singing card this is a `preview` round, which counts for nothing. In recognition, Listen starts the round (`hear`), and the answers move the state machine; the round completes when the third note is found.
3. **Sing** on starts a `turn` round. When Merel does not listen, Sing off (`finished`) completes it.
4. **Merel listening:** if he never asked, the card asks first (`merel.mic` in local storage keeps the answer). Then `listen/mic.ts` opens the microphone with echo cancelling, noise suppression and automatic gain off, into the one AudioContext and through the pitch worklet; the worklet posts a frame (pitch, clarity, level) about every 10 ms. `listen/listening.ts` skips the first 0.25 s, anything while Merel sings Listen, and a pressed key's note for 2 s, calms the voice for the dot (a median of five frames), and gives each frame to the judge. A frame that finds a note moves the round on (`sung`), and Merel nods; the last one completes it, and Sing turns off. A wrong note held moves it too (`wrong`): the notes stay, and the card says to try the next note again. A long silence (`missed`) empties the notes, and the card says to sing again from do. After two of either, Listen is offered; Listen while Sing is on (`again`) empties the notes, and you sing from do after it. While a key rings, the tone you sing starts afresh. When Sing is off, the microphone is closed.
5. If the microphone is refused, missing or fails, the round gets `deaf`: you sing on your own, and Sing off completes it.
6. `progress` fills a dot and saves the record; at five dots the level is done, Merel bows, the next level opens and the lesson scrolls to it.

## Voice evaluation

**Hearing.** The microphone's sound goes to an AudioWorklet that halves the sample rate (to 22 or 24 kHz), and every 240 samples (10 ms) runs YIN on the last 1536 (about 64 ms), between 50 Hz (a bass's low do) and 1100 Hz (a child's high notes); the page gets the pitch and the level, never the sound ([[015-pitch-detector]]). `npm run tune` runs the same code over recordings.

**The mild judge** (`listen/judge.ts`, `judgeFor`) turns the frames into notes found. It judges the step, not the note ([[017-judge-the-step]]):

- **Where you start** ([[016-movable-do]]). The first pitch of a try held 0.2 s, wobbling less than 60 cents, is the melody's first note, wherever it is.
- **The step.** After it, the judge keeps where the note found last was sung (the median of its frames while you stay on it) and looks at the step from there to each pitch you sing. The next note counts when the step goes its way, from half its size to 200 cents past it, or half its size past it for a leap: a whole step from 100 to 400 cents, a half step from 50 to 300, do to sol from 350 to 1050. An octave either way is the same note, so a bass and a child both sing it. A drift, a squeezed step or a stretched one does not add up: every step starts from where you are.
- **Still on the note.** Within 100 cents of the note found last, and nearer to it than to the step, you are still on it, or singing it again after a pause; held 0.2 s again, the next step starts from where you sing it now. Right after a note, the next counts only once you move nearer to it, or pause, so one long tone is not two notes.
- **Hold.** A note is found once you have been on the step for 0.2 s in all; a pause or a wobble under 0.15 s does not break it. Sound under the level gate is silence.
- **A wrong note** is a steady tone held 0.2 s that is on no step and not on the note found last: the wrong way, too far, or too short a step. It is said, and resets nothing: the judge waits for the step. Notes come in order; rhythm is not judged.
- **A miss.** 3 s of silence after singing ends the try, and the next starts from do; Merel singing Listen does too.
- **Sing-along is never judged**: Merel's voice reaches the microphone too. Headphones solve it; the app suggests them.

The numbers live in one object, `JUDGE`, with why each was chosen.

**Tuning.** Recordings of a child, a woman and a man (scale up, scale down, do mi sol, and an off-key take) sit in `tuning/`, never committed. They are untrained and were sung without hearing Merel, each in the singer's own key, so `npm run tune` first measures and labels them: each note matched to the note meant, the key of the take, and how far off each note is in that key (`npm run tune -- --label` writes `tuning/labels.json`, to correct by hand). It then judges each take as sung, its first note as do, and measures each step from the note before: a step is wrong when the judge's rule would not count it. The judge must find every note of a take with no wrong step, stop at a wrong step while it is sung (a step within 30 cents of an edge may go either way), and complete no off-key take.

| Release | A round completes when | Fallback |
|---|---|---|
| 0.1.0 | you sang along to the end | none needed |
| 0.2.0 | Your turn found every note, mildly | the 0.1.0 rule |
| 0.3.0 | Sing found every note, by its step | Sing turned off, on your word ([[018-listen-and-sing]]) |

Microphone refused, missing or failing: you sing on your own, turning Sing off counts the round, and the app says so once ([[014-your-turn-earns-the-dot]], [[018-listen-and-sing]]).

## Progress

Stored under one local-storage key, `merel.v1`:

```json
{
  "version": 1,
  "lang": "nl",
  "levels": { "1": { "dots": 5, "done": true }, "2": { "dots": 2 } },
  "skipped": [],
  "updated": "2026-11-14T08:00:00Z"
}
```

Safari deletes a site's stored data after about seven days without a visit unless the app was installed to the home screen. So the app invites installing after the first completed level, once, where it can be done (Safari on an iPhone or iPad, or a browser that offers to install), and offers a short progress code to copy and paste back: the levels and skipped levels of the record above, compressed with deflate-raw and base64url-encoded, behind `m1.` (or `m0.` uncompressed, for a browser without compression). A damaged code is turned down with a message; it never touches the progress.

## Device notes

- Audio starts only after a tap: Start creates and resumes the AudioContext.
- Silent mode on an iPhone mutes web audio by default. From iOS 17 the page sets its audio session to "playback" (`audio/session.ts`), as a video does, so Merel sounds in silent mode too; while the microphone is open the session is "auto", which the browser makes play-and-record. Older iPhones stay muted, so on an iPhone the first screen says so in one line, and every phone gets a line about headphones.
- Bluetooth headphones add delay: fine for listening and judging, sing-along may feel slightly late. A Bluetooth headset may switch to its own, poorer microphone while Merel listens; Merel does not fight it.
- The microphone works only on a secure page: the live site, `localhost`, or `npm run dev:phone` (HTTPS with a certificate of its own, which the phone warns about once). Plain `npm run dev -- --host` reaches a phone without the microphone, and Merel works as in 0.1.0 there.
- Eight keys on a 390 px phone are about 43 px each, at the limit for touch; test early.

## Privacy

The microphone is asked for only the first time you press Sing, with one sentence on why, and is open only while Sing is on. The sound is analysed in the worklet as it comes and dropped; only pitch and level reach the page, and nothing is kept. The response headers allow the microphone for our own origin only (`Permissions-Policy: microphone=(self)`). No analytics, no cookies, fonts self-hosted, no request to any host but our own; the content security policy enforces it. CloudFront keeps no access logs. The privacy and about page says the same to the user.
