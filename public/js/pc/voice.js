// Plays the recorded voice lines. Every line is also shown on screen.

import { playRecording } from "./sound.js";

let current = null;
let timer = null;

export function stopVoice() {
  clearTimeout(timer);
  current?.pause();
  current = null;
}

/** Replaces the current line, with an optional pause for the airport chime. */
export function speak(id, delayMs = 0) {
  stopVoice();
  if (delayMs) timer = setTimeout(() => { current = playRecording(id); }, delayMs);
  else current = playRecording(id);
}
