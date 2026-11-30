// Plays the recorded voice lines. Every line is also shown on screen.

import { RECORDED } from "./recorded.js";

let current = null;
let timer = null;

export function stopVoice() {
  clearTimeout(timer);
  current?.pause();
  current = null;
}

/** Plays one line after a pause, replacing anything already being said. */
export function speak(id, delayMs) {
  stopVoice();
  if (!RECORDED.includes(id)) return;
  timer = setTimeout(() => {
    current = new Audio(`/audio/${id}.mp3`);
    current.play().catch((error) => console.warn(`Could not play ${id}`, error));
  }, delayMs);
}
