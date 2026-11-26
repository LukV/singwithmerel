import { SCALE } from '../melody/scale';
import { audioContext, playTone, scheduleTone, unlock } from './tone';

/**
 * The ladder's sound: a grand piano, one short recording per rung in public/piano/
 * (made by `npm run piano`, docs/architecture/decisions/013-piano-samples.md). The notes load at the
 * first touch or key press; one that cannot be loaded or decoded plays the plain tone instead.
 */

const notes = new Map<string, Promise<AudioBuffer | null>>();
const ready = new Map<string, AudioBuffer>();

function load(pitch: string): Promise<AudioBuffer | null> {
  let note = notes.get(pitch);
  if (!note) {
    note = (async () => {
      const ac = audioContext();
      if (!ac || typeof fetch !== 'function') return null;
      try {
        const res = await fetch(`/piano/${pitch}.m4a`);
        const type = res.headers.get('content-type') ?? '';
        if (!res.ok || type.startsWith('text/')) return null;
        const buffer = await ac.decodeAudioData(await res.arrayBuffer());
        ready.set(pitch, buffer);
        return buffer;
      } catch {
        return null; // the tone stands in
      }
    })();
    notes.set(pitch, note);
  }
  return note;
}

/** Load the eight notes in the background, so the first key press already sounds like a piano. */
export function preloadPiano(): void {
  for (const note of SCALE) void load(note.pitch);
}

/**
 * Start loading at the first touch, click or key press anywhere: the AudioContext that decodes
 * the notes is only allowed once the page has been used.
 */
export function loadPianoOnFirstUse(): void {
  const first = () => {
    window.removeEventListener('pointerdown', first, true);
    window.removeEventListener('keydown', first, true);
    preloadPiano();
  };
  window.addEventListener('pointerdown', first, true);
  window.addEventListener('keydown', first, true);
}

/**
 * Wait until the eight notes are decoded, or `ms` at most: the first touch on an iPhone starts the
 * decoding, and a note that is not ready by then plays the plain tone instead.
 */
export function pianoReady(ms = 600): Promise<void> {
  preloadPiano();
  const all = Promise.all(SCALE.map((note) => load(note.pitch))).then(() => undefined);
  return Promise.race([all, new Promise<void>((done) => setTimeout(done, ms))]);
}

/**
 * One piano note on the audio clock: rung `step` from `start` for `seconds`, then a release of
 * `release` seconds, at `volume`, played at `rate` (do on G, A or D: the same recording slower or
 * faster), into `out`. A note not yet loaded plays the plain tone at the same pitch.
 */
export function scheduleNote(
  step: number,
  start: number,
  seconds: number,
  volume: number,
  rate: number,
  out: AudioNode,
  release = 0.3,
): void {
  const note = SCALE[step];
  const ac = audioContext();
  if (!note || !ac || volume <= 0) return;
  const buffer = ready.get(note.pitch);
  if (!buffer) {
    scheduleTone(note.freq * rate, start, seconds, volume, out);
    return;
  }
  const src = ac.createBufferSource();
  const gain = ac.createGain();
  const end = start + seconds;
  src.buffer = buffer;
  src.playbackRate.value = rate;
  gain.gain.setValueAtTime(PIANO_LEVEL * volume, start);
  gain.gain.setValueAtTime(PIANO_LEVEL * volume, end);
  gain.gain.linearRampToValueAtTime(0.0001, end + release);
  src.connect(gain);
  gain.connect(out);
  src.start(start);
  src.stop(end + release + 0.05);
}

const PIANO_LEVEL = 0.8;

/** A key press: the piano note now; the first time, as soon as it has loaded, or the plain tone if that takes too long. */
export function playPiano(step: number): void {
  const note = SCALE[step];
  const ac = audioContext();
  if (!note || !ac) return;
  unlock();
  const buffer = ready.get(note.pitch);
  if (buffer) {
    strike(ac, buffer);
    return;
  }
  const asked = performance.now();
  void load(note.pitch).then((loaded) => {
    if (loaded && performance.now() - asked < 250) strike(ac, loaded);
    else playTone(note.freq);
  });
}

function strike(ac: AudioContext, buffer: AudioBuffer): void {
  const src = ac.createBufferSource();
  const gain = ac.createGain();
  src.buffer = buffer;
  gain.gain.value = 0.8;
  src.connect(gain);
  gain.connect(ac.destination);
  src.start();
}
