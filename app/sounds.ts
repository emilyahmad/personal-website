/** 0 is silent, 1 is the file's own volume. */
const VOLUME = 0.4;

const loaded: Record<string, HTMLAudioElement> = {};

/** Plays a file from public/sounds. Call it from a click or key press; browsers block sound before one. */
function play(file: string) {
  const sound = (loaded[file] ??= new Audio(`/sounds/${file}`));
  sound.volume = VOLUME;
  sound.currentTime = 0; // Start over if it's still playing.
  sound.play().catch(() => {}); // A browser that refuses to play just stays quiet.
}

/** Opening a file. */
export const playPaper = () => play("opening-md.mp3");

/** Opening a folder. */
export const playFolder = () => play("clicking-sfx.mp3");

/** Opening and closing the README. */
export const playHi = () => play("hi.mp3");
export const playBye = () => play("bye.mp3");
