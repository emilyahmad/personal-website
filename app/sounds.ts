/** 0 is silent, 1 is the file's own volume. */
const VOLUME = 0.4;

const FILES = ["opening-md.mp3", "clicking-sfx.mp3", "hi.mp3", "bye.mp3"];

/*
 * Sounds are fetched and decoded into memory ahead of time and played with the Web Audio API.
 * A plain <audio> element loads on its first play, which on phones means a visible delay after the tap.
 */
let context: AudioContext | undefined;
let gain: GainNode | undefined;
const buffers: Record<string, AudioBuffer> = {};
const raw: Record<string, Promise<ArrayBuffer>> = {};

function getContext() {
  if (typeof window === "undefined") return undefined;
  if (!context) {
    const Ctor = window.AudioContext ?? (window as any).webkitAudioContext;
    if (!Ctor) return undefined;
    context = new Ctor() as AudioContext;
    gain = context.createGain();
    gain.gain.value = VOLUME;
    gain.connect(context.destination);
  }
  return context;
}

/** Decode every file once the audio context exists. */
function decodeAll() {
  const ctx = getContext();
  if (!ctx) return;
  for (const file of FILES) {
    if (buffers[file]) continue;
    raw[file]
      ?.then((data) => new Promise<AudioBuffer>((ok, fail) => ctx.decodeAudioData(data.slice(0), ok, fail)))
      .then((buffer) => (buffers[file] = buffer))
      .catch(() => {});
  }
}

if (typeof window !== "undefined") {
  // Start downloading right away; decoding and unlocking wait for the first touch or click.
  for (const file of FILES) raw[file] = fetch(`/sounds/${file}`).then((r) => r.arrayBuffer());

  const unlock = () => {
    const ctx = getContext();
    ctx?.resume().catch(() => {});
    decodeAll();
    if (ctx?.state === "running") removeEventListener("pointerdown", unlock, true);
  };
  addEventListener("pointerdown", unlock, true);
  addEventListener("keydown", unlock, true);
}

const fallback: Record<string, HTMLAudioElement> = {};

/** Plays a file from public/sounds. Call it from a click or key press; browsers block sound before one. */
function play(file: string) {
  const ctx = getContext();
  const buffer = buffers[file];
  if (ctx && gain && buffer) {
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(gain);
    source.start();
    return;
  }
  // Not decoded yet (very first tap): fall back to a plain audio element.
  const sound = (fallback[file] ??= new Audio(`/sounds/${file}`));
  sound.volume = VOLUME;
  sound.currentTime = 0;
  sound.play().catch(() => {});
}

/** Opening a file. */
export const playPaper = () => play("opening-md.mp3");

/** Opening a folder. */
export const playFolder = () => play("clicking-sfx.mp3");

/** Opening and closing the README. */
export const playHi = () => play("hi.mp3");
export const playBye = () => play("bye.mp3");
