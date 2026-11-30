// Spoken lines, read aloud by the visitor's own device. Every line is also shown on screen.

const CHARACTERS = {
  friend: { pitch: 1.05, rate: 1.15 },
  airport: { pitch: 1, rate: 0.9 },
  mum: { pitch: 1.4, rate: 1 },
};

let timer = null;

/** Prefers an Indian English voice, then any English voice, preferring ones on the device. */
function pickVoice() {
  const english = speechSynthesis.getVoices().filter((voice) => voice.lang.startsWith("en"));
  const score = (voice) => (voice.lang === "en-IN" ? 2 : 0) + (voice.localService ? 1 : 0);
  return english.sort((a, b) => score(b) - score(a))[0] ?? null;
}

function say(line) {
  if (!("speechSynthesis" in window)) return;
  const utterance = new SpeechSynthesisUtterance(line.speech ?? line.text);
  Object.assign(utterance, CHARACTERS[line.who]);
  utterance.voice = pickVoice();
  speechSynthesis.speak(utterance);
}

export function stopVoice() {
  clearTimeout(timer);
  window.speechSynthesis?.cancel();
}

/** Speaks one line after a pause, replacing anything already being said. */
export function speak(line, delayMs) {
  stopVoice();
  timer = setTimeout(() => say(line), delayMs);
}
