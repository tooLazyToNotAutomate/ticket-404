// Sound effects and music. A recording is used when it is listed in recorded.js;
// otherwise the effect is generated here. Nothing plays until the visitor turns sound on.

import { RECORDED } from "./recorded.js";

const MUSIC_VOLUME = 0.08;
const EFFECT_VOLUME = 0.32;
const recordings = new Map();
const effects = new Set();
const ambience = new Set();
let effect = null;
let music = null;

const VOLUME = 2.5;

let audio = null;
let output = null;
let enabled = false;
let hum = null;
let heartbeat = null;
let computer = null;

function envelope(node, start, length, volume) {
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
  gain.gain.setValueAtTime(volume, start + length * 0.7);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  node.connect(gain).connect(output);
}

function track(source, group) {
  group.add(source);
  source.onended = () => group.delete(source);
}

function stopSources(group) {
  for (const source of group) {
    source.stop();
    source.disconnect();
  }
  group.clear();
}

function tone({ from, to = from, at = 0, length = 0.15, type = "square", volume = 0.06, group = effects }) {
  const start = audio.currentTime + at;
  const oscillator = audio.createOscillator();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
  envelope(oscillator, start, length, volume);
  track(oscillator, group);
  oscillator.start(start);
  oscillator.stop(start + length);
}

function noise({ at = 0, length = 0.06, frequency = 1200, volume = 0.15, group = effects }) {
  const start = audio.currentTime + at;
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * length), audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;

  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  source.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.value = frequency;
  source.connect(filter);
  envelope(filter, start, length, volume);
  track(source, group);
  source.start(start);
}

const repeat = (count, callback) => Array.from({ length: count }, (_, i) => callback(i));

/** Two tones sounding together, as telephones use. */
function pair(a, b, at, length, volume = 0.07) {
  tone({ from: a, at, length, type: "sine", volume });
  tone({ from: b, at, length, type: "sine", volume });
}

const SOUNDS = {
  // The little bell-like tap of every button.
  tink: () => {
    tone({ from: 2350, length: 0.09, type: "triangle", volume: 0.09 });
    tone({ from: 3520, at: 0.015, length: 0.06, type: "sine", volume: 0.04 });
  },
  click: () => noise({ length: 0.02, frequency: 2800 }),
  startup: () => [262, 392, 523, 659, 784].forEach((from, i) =>
    tone({ from, at: i * 0.12, length: 0.8, type: "triangle" })),
  alarm: () => repeat(3, (i) =>
    tone({ from: 988, to: 740, at: i * 0.18, length: 0.14, volume: 0.07 })),
  // The two-note chime before an airport announcement.
  chime: () => [659, 523].forEach((from, i) =>
    tone({ from, at: i * 0.1, length: 0.12, type: "sine", volume: 0.1 })),
  error: () => {
    [311, 370, 440].forEach((from) => tone({ from, length: 0.35, volume: 0.045 }));
    tone({ from: 150, to: 70, at: 0.12, length: 0.35, type: "sawtooth" });
  },
  crunch: () => repeat(22, (i) =>
    noise({ at: i * 0.06 + Math.random() * 0.03, frequency: 250 + Math.random() * 700, volume: 0.3 })),
  // A ringing bell: fast strikes in two bursts, then the handset is lifted.
  phone: () => {
    repeat(2, (ring) => repeat(16, (i) => pair(1200, 1550, ring * 1.1 + i * 0.045, 0.04, 0.05)));
    noise({ at: 2.05, length: 0.08, frequency: 600, volume: 0.35 });
  },
  hangup: () => {
    noise({ length: 0.09, frequency: 450, volume: 0.5 });
    repeat(4, (i) => pair(480, 620, 0.25 + i * 0.5, 0.25));
  },
  dialup: () => {
    pair(350, 440, 0, 0.4);
    repeat(7, (i) => pair(697 + (i % 3) * 73, 1209 + (i % 2) * 127, 0.45 + i * 0.12, 0.08));
    tone({ from: 2100, at: 1.35, length: 0.5, type: "sine" });
    tone({ from: 1200, to: 2400, at: 1.85, length: 0.45, type: "sawtooth", volume: 0.03 });
    repeat(18, (i) => noise({ at: 2.25 + i * 0.05, frequency: 1500 + Math.random() * 1800 }));
  },
  clicks: () => repeat(10, (i) => {
    noise({ at: i * 0.06, length: 0.02, frequency: 2200 });
    tone({ from: 880, at: i * 0.06, length: 0.04, volume: 0.025 });
  }),
  printer: () => repeat(12, (i) => {
    tone({ from: i % 2 ? 210 : 160, at: i * 0.11, length: 0.09, type: "sawtooth", volume: 0.045 });
    noise({ at: i * 0.11, length: 0.04, frequency: 3200, volume: 0.08 });
  }),
  success: () => [523, 659, 784, 1047].forEach((from, i) =>
    tone({ from, at: 1.2 + i * 0.1, length: 0.5, type: "triangle", volume: 0.1 })),
};

export function preload(ids) {
  for (const id of ids) {
    const recording = recordings.get(id);
    if (!recording || recording.preload === "auto") continue;
    recording.preload = "auto";
    recording.load();
  }
}

export function playRecording(id, { volume = 1, loop = false } = {}) {
  const audioClip = recordings.get(id);
  if (!enabled || !audioClip) return null;
  audioClip.currentTime = 0;
  Object.assign(audioClip, { volume, loop });
  audioClip.play().catch((error) => {
    if (error.name !== "AbortError") console.warn(`Could not play ${id}`, error);
  });
  return audioClip;
}

export function play(name) {
  if (!enabled) return;
  if (name === "chime") return SOUNDS.chime();
  const recording = playRecording(`sfx-${name}`, { volume: EFFECT_VOLUME });
  if (recording) effect = recording;
  else SOUNDS[name]();
}

export function stopEffect() {
  effect?.pause();
  effect = null;
  stopSources(effects);
}

/** Loops one music track ("panic" or "win"), if it has been recorded. */
export function setMusic(name) {
  const id = `music-${name}`;
  if (music && !music.paused && music === recordings.get(id)) return;
  music?.pause();
  music = playRecording(id, { loop: true, volume: MUSIC_VOLUME });
}

export function stopBackground() {
  music?.pause();
  music = null;
  stopHeartbeat();
  stopHum();
  stopComputer();
  stopSources(ambience);
}

/** Hard drive chatter, with the odd beep. */
function chatter() {
  repeat(3 + Math.floor(Math.random() * 7), (i) => noise({
    at: i * 0.07 + Math.random() * 0.04,
    length: 0.03,
    frequency: 700 + Math.random() * 2400,
    volume: 0.02,
    group: ambience,
  }));
  if (Math.random() < 0.2) tone({ from: 1046, at: 0.8, length: 0.12, volume: 0.006, group: ambience });
}

function stopComputer() {
  if (!computer) return;
  clearInterval(computer.timer);
  for (const source of computer.sources) source.stop();
  computer = null;
}

/** The room tone of an old computer: a whirring fan, a thin whine and a busy disk. */
export function startComputer() {
  if (!enabled || computer) return;
  const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const fan = audio.createBufferSource();
  Object.assign(fan, { buffer, loop: true });
  const muffle = audio.createBiquadFilter();
  muffle.frequency.value = 320; // A low-pass filter: only the rumble remains.
  const fanVolume = audio.createGain();
  fanVolume.gain.value = 0.025;
  fan.connect(muffle).connect(fanVolume).connect(output);
  const whine = audio.createOscillator();
  whine.frequency.value = 5200;
  const whineVolume = audio.createGain();
  whineVolume.gain.value = 0.0016;
  whine.connect(whineVolume).connect(output);
  fan.start();
  whine.start();
  computer = { sources: [fan, whine], timer: setInterval(chatter, 1700) };
}

function beat() {
  tone({ from: 70, to: 40, length: 0.14, type: "sine", volume: 0.07, group: ambience });
  tone({ from: 62, to: 38, at: 0.2, length: 0.12, type: "sine", volume: 0.04, group: ambience });
}

function stopHeartbeat() {
  clearInterval(heartbeat);
  heartbeat = null;
}

/** A heartbeat that speeds up as the panic grows. It never affects the story itself. */
export function setHeartbeat(panic) {
  stopHeartbeat();
  if (enabled && panic > 1) heartbeat = setInterval(beat, Math.max(430, 1300 - panic * 80));
}

/** The quiet printer hum that is left once the visitor has stepped all the way back. */
export function startHum() {
  if (!enabled || hum) return;
  hum = audio.createOscillator();
  const gain = audio.createGain();
  hum.frequency.value = 96;
  gain.gain.value = 0.04;
  hum.connect(gain).connect(output);
  hum.start();
}

export function stopHum() {
  hum?.stop();
  hum = null;
}

/** True when sound was asked for but the browser has not let it start. */
export function isBlocked() {
  return enabled && audio.state !== "running";
}

export function setSound(on) {
  enabled = on;
  if (on) {
    if (!audio) {
      audio = new AudioContext();
      output = audio.createGain();
      output.gain.value = VOLUME;
      const limiter = audio.createDynamicsCompressor(); // Stops loud sounds from distorting.
      output.connect(limiter).connect(audio.destination);
    }
    audio.resume().catch(() => {}); // The sound button checks whether the context started.
    if (!recordings.size) {
      for (const id of RECORDED) {
        const recording = new Audio();
        recording.preload = "none"; // Fetched only when it is about to be used.
        recording.src = `/audio/${id}.mp3`;
        recordings.set(id, recording);
      }
    }
  } else {
    stopEffect();
    stopBackground();
    audio?.suspend();
  }
}
