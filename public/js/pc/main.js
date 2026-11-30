// The old computer. Panic choices zoom in on the monitor and loop forever.
// "Step back" zooms out, and the printed page is waiting on the table the whole time.

import { findGuess, showAddress } from "../address.js";
import { bookingQuery, isTicketDownload, readBooking, saveTrip } from "../booking.js";
import { button, el } from "./dom.js";
import {
  isBlocked, play, setHeartbeat, setMusic, setSound, preload, startComputer, startHum, stopBackground,
  stopEffect, stopHum,
} from "./sound.js";
import { ESTIMATES, GATE_ALERTS, LINES, PRINTER_CLUE, SPAM, THOUGHTS, buildSteps } from "./story.js";
import { buildEnding } from "./ticket.js";
import { speak, stopVoice } from "./voice.js";

const START_ZOOM = 2;
const MAX_ZOOM = 3;
const START_NEAR = 2;
const MAX_NEAR = 12; // Presses it takes to be right up against the screen.
const GATE_MINUTES = 12;
const MOVES_TO_UNFREEZE = 3;
const PAYS_PER_LOOP = 3;
const MAX_POPUPS = 14;
const MAX_DODGES = 4;
const HINT_AFTER = 14;
const CHIME_MS = 240;
const ALERT_MS = 3200;
const MESSAGE_MS = 5500;
const BLOCK_CHECK_MS = 800;
const EJECT_MS = 900;
const SPEAKERS = { friend: "Friend", airport: "Airport", mum: "Mum", system: "Computer" };

const stage = document.querySelector("#stage");
const announce = document.querySelector("#announce");
const soundToggle = document.querySelector("#sound");
const skipButton = el("button", { type: "button", className: "skip", text: "Show my ticket", hidden: "" });
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const booked = isTicketDownload(location.pathname);
const typed = showAddress(location.pathname);
const context = {
  booked,
  typed,
  booking: readBooking(location.search),
  guess: booked ? null : findGuess(location.pathname),
};
const steps = buildSteps(context);

let state;
let view;
let soundOn = false;
let blockCheck;
const timers = {};

function freshState() {
  return {
    step: 0, zoom: START_ZOOM, near: START_NEAR, panic: 0, payAgain: 0, presses: 0, loops: 0, dodges: 0,
    theory: "", thought: THOUGHTS[0], line: "", reply: "", done: false,
  };
}

function say(text) {
  announce.textContent = text;
}

// Scales the 1600 x 900 desk picture to the space available.
const fitDesk = new ResizeObserver(([entry]) => {
  const { width, height } = entry.contentRect;
  entry.target.style.setProperty("--fit", Math.min(width / 1600, height / 900));
});

/** Builds the desk once. Later changes only update the parts inside it. */
function buildScene() {
  const clue = el("p", { className: "clue", text: PRINTER_CLUE });
  const dialog = el("section", { className: "window" });
  const popups = el("div", { className: "popups", "aria-hidden": "true" });
  const screen = el("div", { className: "screen" }, clue, popups, dialog);
  const monitor = el("div", { className: "monitor" }, screen, el("p", { className: "brand", text: "PaneOS 99" }));

  const front = el(
    "div",
    { className: "front", "aria-hidden": "true" },
    el("div", { className: "tea" }),
    el("div", { className: "keyboard" }),
    el("div", { className: "mouse" }),
  );

  const paper = button("", pickUp, "pickup");
  const paperLabel = el("span", { text: "Something in the printer tray" });
  paper.append(paperLabel);
  const side = el(
    "div",
    { className: "side" },
    el(
      "figure",
      { className: "poster", "aria-hidden": "true" },
      el("img", { src: "/img/poster.jpg", alt: "", loading: "lazy" }),
      el("figcaption", { text: "BALI. FRIDAY!!" }),
    ),
    el("p", { className: "note", text: "Note to self: CHECK PRINTER" }),
    el("div", { className: "printer", "aria-hidden": "true" }, el("i", { className: "light" })),
    paper,
  );

  const alert = el("p", { className: "alert", hidden: "" });
  const message = el("p", { className: "message", hidden: "" });
  const toasts = el("div", { className: "toasts" }, alert, message);

  const thought = el("p", { className: "thought" });
  const clock = el("p", { className: "clock" });
  const stepBack = button("⟵ Step back", zoomOut, "key calm");
  const hud = el("div", { className: "hud" }, thought, clock, stepBack);

  const buzz = el("p", { className: "buzz", "aria-hidden": "true", text: "BZZZT! BZZZT!" });
  side.append(buzz);
  // On wide screens everything sits inside one picture of the desk, which zooms as a whole.
  const photo = el("div", { className: "photo" }, monitor, front, side);
  const scene = el("div", { className: "scene" }, el("div", { className: "world" }, photo));
  stage.replaceChildren(el("h1", { className: "sr", text: "The ticket computer" }), toasts, scene, hud);
  fitDesk.disconnect();
  fitDesk.observe(scene);
  view = { scene, buzz, clue, dialog, popups, paper, paperLabel, alert, message, thought, clock, stepBack };
}

/** Draws the current problem inside the window. */
function drawWindow() {
  const step = steps[state.step];
  const title = el("h2", { tabindex: "-1", text: step.title });
  const body = el("div", { className: "window-body" });
  if (state.reply) body.append(el("p", { className: "reply", text: state.reply }));
  body.append(step.id === "opening" && context.booked ? reassurance() : el("p", { text: step.text }));
  if (step.id === "download") body.append(estimate());
  if (step.id === "peak" && state.payAgain > 0) body.append(payWarning());

  const choices = el("div", { className: "choices" });
  step.choices.forEach((choice) => choices.append(button(choice.label, () => choose(choice), "key")));
  // From the peak onwards, and on every later lap, the red button is always there.
  if (step.id === "peak" || state.loops > 0) choices.append(payButton());
  if (step.id === "opening" && !soundOn) {
    const enableSound = button("🔊 Turn sound on", toggleSound, "key main");
    enableSound.dataset.soundToggle = "";
    choices.append(enableSound);
  }

  view.dialog.replaceChildren(el("div", { className: "titlebar" }, title), body, choices);
  view.dialog.dataset.step = step.id;
  view.clue.hidden = state.step > 1;
  return title;
}

/** A button that runs away from a mouse a few times. Keyboard and touch are unaffected. */
function payButton() {
  const node = button("PAY AGAIN", payAgain, `key pay${state.payAgain > 1 ? " grown" : ""}`);
  node.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || reducedMotion.matches || state.dodges >= MAX_DODGES) return;
    state.dodges += 1;
    const side = state.dodges % 2 ? 1 : -1;
    node.style.translate = `${side * (30 + Math.random() * 25)}% ${-20 - Math.random() * 90}%`;
  });
  return node;
}

function estimate() {
  const shown = ESTIMATES[Math.min(state.presses, ESTIMATES.length - 1)];
  return el("p", { className: "estimate", text: shown });
}

/** The plain facts first, for anyone who just wants to leave. */
function reassurance() {
  return el(
    "p",
    {},
    document.createTextNode("Your payment went through, but the ticket download is missing. "),
    el("a", { href: `/trips/${bookingQuery(context.booking)}`, text: "Check My Trips before paying again." }),
  );
}

function payWarning() {
  return el(
    "p",
    { className: "reply" },
    document.createTextNode("That's how you get two missing tickets. "),
    el("a", { href: `/trips/${bookingQuery(context.booking)}`, text: "Check My Trips before paying again." }),
  );
}

/** Updates everything around the window: zoom level, thought and clock. */
function drawSurroundings() {
  const atDesk = state.zoom === 0;
  const minutes = Math.max(1, GATE_MINUTES - state.panic);
  view.scene.dataset.zoom = state.zoom;
  // The desk picture creeps closer with every press.
  view.scene.style.setProperty("--near", (1.1 + (0.36 * state.near) / MAX_NEAR).toFixed(3));
  view.buzz.hidden = state.panic !== 1; // The printer speaks up after the first retry.
  view.thought.textContent = atDesk ? "…Wait. Is that a printer?" : state.thought;
  view.clock.textContent = `⏰ Gate closes in ${minutes} min`;
  view.clock.classList.toggle("urgent", minutes <= 6);
  view.stepBack.disabled = atDesk;
  view.stepBack.classList.toggle("hint", !atDesk && state.panic >= HINT_AFTER);
  view.paperLabel.textContent = atDesk ? "Pick up your ticket" : "Something in the printer tray";
}

/** Shows a message that pops up over everything, then leaves by itself. */
function flash(node, ms, ...content) {
  node.replaceChildren(...content);
  node.hidden = true;
  void node.offsetWidth; // Restarts the pop-in animation.
  node.hidden = false;
  clearTimeout(timers[node.className]);
  timers[node.className] = setTimeout(() => (node.hidden = true), ms);
}

/** Shows the caption and plays the screen's effect and line. */
function shout(id, effect) {
  const who = id.replace(/\d+$/, "");
  state.line = `${SPEAKERS[who]}: ${LINES[id]}`;
  view.message.dataset.who = who;
  flash(view.message, MESSAGE_MS, el("b", { text: `${SPEAKERS[who]}: ` }), LINES[id]);
  if (!soundOn) return;
  play(who === "airport" ? "chime" : effect);
  speak(id, who === "airport" ? CHIME_MS : 0);
}

function gateAlert() {
  const text = GATE_ALERTS[state.panic % GATE_ALERTS.length];
  const minutes = Math.max(1, GATE_MINUTES - state.panic);
  flash(view.alert, ALERT_MS, el("strong", { text: `⚠ ${text}` }), ` ${minutes} MIN`);
}

/** Error boxes that pile up behind the window. They can't be clicked and block nothing. */
function spam(count) {
  for (let i = 0; i < count; i += 1) {
    const n = state.panic * 3 + i + view.popups.childElementCount;
    const popup = el(
      "div",
      { className: "popup" },
      el("span", { text: "⚠ Error" }),
      el("p", { text: SPAM[n % SPAM.length] }),
    );
    popup.style.left = `${(n * 23) % 68}%`;
    popup.style.top = `${(n * 31) % 76}%`;
    view.popups.append(popup);
    if (view.popups.childElementCount > MAX_POPUPS) view.popups.firstElementChild.remove();
  }
}

/** The sound of the current problem, followed by whoever is shouting about it. */
function playStep(effect) {
  const step = steps[state.step];
  shout(step.voices[state.loops % step.voices.length], effect ?? step.sound);
}

function press() {
  stopVoice();
  stopEffect();
  view.message.hidden = true;
  play("tink");
}

function hideToasts() {
  view.alert.hidden = true;
  view.message.hidden = true;
}

/** Fetches the next screen's recordings early, so they start on time. */
function preloadStep(index) {
  const step = steps[index];
  if (soundOn && step) preload([`sfx-${step.sound}`, ...step.voices]);
}

/** Moves to a problem, with its sound, announcement and focus. */
function goTo(index, reply = "", effect) {
  state.step = index;
  state.presses = 0;
  state.reply = reply;
  const title = drawWindow();
  drawSurroundings();
  playStep(effect);
  preloadStep(index + 1);
  say(`${reply} ${steps[index].title}. ${steps[index].text} ${state.line}`.trim());
  title.focus({ preventScroll: true });
}

/** Every press inside the window pulls the visitor closer and makes things louder. */
function panic() {
  state.panic += 1;
  state.theory = state.thought;
  state.thought = THOUGHTS[state.panic % THOUGHTS.length];
  state.zoom = Math.min(MAX_ZOOM, state.zoom + 1);
  state.near = Math.min(MAX_NEAR, state.near + 1);
  if (state.panic > 1) {
    gateAlert();
    spam(Math.min(4, 1 + state.loops + Math.floor(state.panic / 5)));
  }
}

function startPanicAudio() {
  stopHum();
  setHeartbeat(state.panic);
  setMusic("panic");
  startComputer();
}

function choose(choice) {
  const step = steps[state.step];
  panic();

  if (step.id === "download" && state.presses < ESTIMATES.length - 1) {
    stay(choice.label, ESTIMATES[state.presses + 1]);
  } else if (choice.label === "Move it" && state.presses < MOVES_TO_UNFREEZE - 1) {
    spam(3);
    stay(choice.label, "More windows appear.");
  } else {
    goTo(state.step + 1, choice.reply ?? "", choice.sound);
  }
  startPanicAudio();
}

/** Redraws the same problem and keeps focus on the button that was pressed. */
function stay(label, message) {
  state.presses += 1;
  state.reply = "";
  drawWindow();
  drawSurroundings();
  play(steps[state.step].sound);
  say(message);
  focusChoice(label);
}

function focusChoice(label) {
  const buttons = [...view.dialog.querySelectorAll(".choices button")];
  buttons.find((node) => node.textContent === label)?.focus({ preventScroll: true });
}

/** Never pays. Every third press at the peak sends the whole nightmare round again. */
function payAgain() {
  panic();
  state.payAgain += 1;
  const atPeak = steps[state.step].id === "peak";
  if (atPeak && state.payAgain % PAYS_PER_LOOP === 0) {
    state.loops += 1;
    goTo(1, "Payment failed successfully. Starting again.");
  } else {
    state.reply = "";
    drawWindow();
    drawSurroundings();
    const { voices } = steps[state.step];
    shout(voices[state.payAgain % voices.length], "error");
    say("Nothing was paid. Check My Trips before paying again.");
    focusChoice("PAY AGAIN");
  }
  startPanicAudio();
}

function zoomOut() {
  state.zoom = Math.max(0, state.zoom - 1);
  state.near = Math.floor(state.near / 2);
  drawSurroundings();
  if (state.zoom === 0) {
    stopBackground();
    hideToasts();
    view.popups.replaceChildren();
    startHum();
    say("Everything goes quiet. Is that a printer? You can pick up your ticket.");
    view.paper.focus({ preventScroll: true });
    view.paper.scrollIntoView({ block: "nearest" });
  } else {
    say(state.zoom === 1
      ? "You step back again. The printer is close. Step back once more."
      : "You step back. More of the desk is visible.");
  }
}

function pickUp() {
  state.done = true;
  if (booked) saveTrip("found", context.booking);
  skipButton.hidden = true;
  stopBackground();
  play("printer");
  setMusic("win");
  if (reducedMotion.matches) return showEnding();

  hideToasts();
  view.popups.replaceChildren();
  view.buzz.hidden = true;
  view.scene.dataset.zoom = 0;
  view.scene.classList.add("ejecting");
  stage.inert = true; // Nothing else can be pressed while the paper is moving.
  say("Your ticket slides out of the printer.");
  setTimeout(showEnding, EJECT_MS);
}

/** The way out for anyone who would rather not play: the ticket, straight away. */
function skipToTicket() {
  if (state.done) return;
  state.done = true;
  state.skipped = true;
  saveTrip("found", context.booking);
  skipButton.hidden = true;
  stopBackground();
  showEnding();
}

function showEnding() {
  stage.inert = false;
  const { section, heading } = buildEnding({ ...context, ...state, onRestart: restart });
  stage.replaceChildren(section);
  say(heading.textContent);
  window.scrollTo(0, 0);
  heading.focus({ preventScroll: true });
}

function begin() {
  state = freshState();
  skipButton.hidden = !booked;
  buildScene();
  drawWindow();
  drawSurroundings();
  playStep();
  say(`${steps[0].title}. ${steps[0].text} ${state.line}`);
}

function restart() {
  stopBackground();
  begin();
  view.dialog.querySelector("h2").focus();
}

function warnIfBlocked() {
  if (!isBlocked()) return;
  soundToggle.textContent = "⚠ Blocked";
  say("Your browser blocked the sound. Press the sound button twice to try again.");
}

function toggleSound() {
  soundOn = !soundOn;
  soundToggle.setAttribute("aria-pressed", String(soundOn));
  soundToggle.textContent = soundOn ? "🔊 On" : "🔇 Off";
  setSound(soundOn);
  clearTimeout(blockCheck);
  if (soundOn) press();
  else stopVoice();
  const onOpening = !state.done && state.step === 0;
  if (onOpening) drawWindow(); // Adds or removes the "Turn sound on" button.
  if (!soundOn) return;
  blockCheck = setTimeout(warnIfBlocked, BLOCK_CHECK_MS);

  if (state.done) return setMusic("win");
  if (state.zoom === 0) return startHum();

  playStep();
  startPanicAudio();
  if (onOpening) view.dialog.querySelector(".choices button").focus({ preventScroll: true });
}

// Start feedback before the button handler draws and plays the next screen.
document.addEventListener("click", (event) => {
  const control = event.target.closest("button, a");
  if (control && !control.matches("#sound, [data-sound-toggle]")) press();
}, true);

// The real F1 key works on the "Keyboard not found" screen only.
document.addEventListener("keydown", (event) => {
  if (event.key !== "F1" || state.done || steps[state.step].id !== "keyboard") return;
  event.preventDefault();
  press();
  choose(steps[state.step].choices[0]);
});

// Dragging the frozen window is an extra. The "Move it" button does the same job.
let lastDrag = 0;
document.addEventListener("pointermove", (event) => {
  const dragging = event.buttons === 1 && event.target.closest?.('.window[data-step="frozen"] .titlebar');
  if (!dragging || event.timeStamp - lastDrag < 200) return;
  lastDrag = event.timeStamp;
  spam(1);
});

document.querySelector("#typed").textContent = typed;
if (booked) {
  document.title = "404: ticket not found";
  document.querySelector("#trips").href = `/trips/${bookingQuery(context.booking)}`;
}
if (context.guess) {
  const link = el("a", { href: context.guess.href, text: `Did you mean ${context.guess.label}?` });
  soundToggle.before(link);
}
soundToggle.before(skipButton);
skipButton.addEventListener("click", skipToTicket);
soundToggle.hidden = false;
soundToggle.addEventListener("click", toggleSound);
begin();
