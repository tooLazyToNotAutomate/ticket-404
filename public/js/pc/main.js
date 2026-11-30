// The old computer. Panic choices zoom in on the monitor, "Step back" zooms out,
// and the printed page is waiting at the edge of the desk the whole time.

import { findGuess, showAddress } from "../address.js";
import { FLIGHTS, bookingQuery, isTicketDownload, readBooking } from "../booking.js";
import { button, el } from "./dom.js";
import { isBlocked, play, setHeartbeat, setSound, startHum, stopHeartbeat, stopHum } from "./sound.js";
import { ESTIMATES, PRINTER_CLUE, buildSteps } from "./story.js";
import { buildEnding } from "./ticket.js";
import { speak, stopVoice } from "./voice.js";

const START_ZOOM = 2;
const MAX_ZOOM = 3;
const GATE_MINUTES = 12;
const MOVES_TO_UNFREEZE = 3;
const VOICE_DELAY_MS = 900;
const BLOCK_CHECK_MS = 800;
const SPEAKERS = { friend: "Friend", airport: "Airport", mum: "Mum" };

const stage = document.querySelector("#stage");
const announce = document.querySelector("#announce");
const soundToggle = document.querySelector("#sound");

const booked = isTicketDownload(location.pathname);
const typed = showAddress(location.pathname);
const context = {
  booked,
  typed,
  booking: readBooking(location.search),
  guess: booked ? null : findGuess(location.pathname),
};
const steps = buildSteps({ ...context, flightNumber: FLIGHTS[context.booking.flight].number });

let state;
let view;
let soundOn = false;
let chimeTimer = null;

function freshState() {
  return { step: 0, zoom: START_ZOOM, panic: 0, payAgain: 0, presses: 0, theory: "", reply: "", done: false };
}

function say(text) {
  announce.textContent = text;
}

/** Builds the desk once. Later changes only update the parts inside it. */
function buildScene() {
  const clue = el("p", { className: "clue", text: PRINTER_CLUE });
  const dialog = el("section", { className: "window" });
  const ghosts = el("div", { className: "ghosts", "aria-hidden": "true" });
  const screen = el("div", { className: "screen" }, clue, ghosts, dialog);
  const monitor = el("div", { className: "monitor" }, screen, el("p", { className: "brand", text: "PaneOS 99" }));

  const paper = button("", pickUp, "pickup");
  const paperLabel = el("span", { text: "Something white by the printer" });
  paper.append(paperLabel);
  const desk = el(
    "div",
    { className: "desk" },
    el(
      "figure",
      { className: "poster", "aria-hidden": "true" },
      el("img", { src: "/img/beach.jpg", alt: "" }),
      el("figcaption", { text: "BALI. FRIDAY!!" }),
    ),
    el("div", { className: "printer", "aria-hidden": "true" }, el("i", { className: "light" })),
    paper,
    el("p", { className: "note", text: "Note to self: CHECK PRINTER" }),
    el("div", { className: "tea", "aria-hidden": "true" }),
  );

  const thought = el("p", { className: "thought" });
  const message = el("p", { className: "message" });
  const clock = el("p", { className: "clock" });
  const stepBack = button("Step back", zoomOut, "key calm");
  const hud = el("div", { className: "hud" }, message, thought, clock, stepBack);

  const scene = el("div", { className: "scene" }, monitor, desk);
  stage.replaceChildren(el("h1", { className: "sr", text: "The ticket computer" }), scene, hud);
  view = { scene, clue, dialog, ghosts, paper, paperLabel, thought, message, clock, stepBack };
}

/** Draws the current problem inside the window. */
function drawWindow() {
  const step = steps[state.step];
  const title = el("h2", { tabindex: "-1", text: step.title });
  const body = el("div", { className: "window-body" });
  if (state.reply) body.append(el("p", { className: "reply", text: state.reply }));
  body.append(el("p", { text: step.text }));
  if (step.id === "download") body.append(estimate());
  if (step.id === "peak" && state.payAgain > 0) body.append(payWarning());

  const choices = el("div", { className: "choices" });
  step.choices.forEach((choice) => {
    const className = step.id === "peak" ? `key pay${state.payAgain > 0 ? " grown" : ""}` : "key";
    choices.append(button(choice.label, () => choose(choice), className));
  });

  if (step.id === "opening" && !soundOn) {
    choices.append(button("🔊 Turn sound on", toggleSound, "key main"));
  }

  view.dialog.replaceChildren(el("div", { className: "titlebar" }, title), body, choices);
  view.dialog.dataset.step = step.id;
  view.clue.hidden = state.step > 1;
  return title;
}

function estimate() {
  const shown = ESTIMATES[Math.min(state.presses, ESTIMATES.length - 1)];
  return el("p", { className: "estimate", text: shown });
}

function payWarning() {
  return el(
    "p",
    { className: "reply" },
    document.createTextNode("That's how you get two missing tickets. "),
    el("a", { href: `/trips/${bookingQuery(context.booking)}`, text: "Check My Trips before paying again." }),
  );
}

/** Updates everything around the window: zoom level, thoughts, friend and clock. */
function drawSurroundings() {
  const reached = steps.slice(0, state.step + 1);
  const atDesk = state.zoom === 0;
  view.scene.dataset.zoom = state.zoom;
  view.thought.textContent = atDesk ? "…Is that a printer?" : steps[state.step].thought;
  const { who, text } = reached.at(-1).voice;
  view.message.dataset.who = who;
  view.message.replaceChildren(el("b", { text: `${SPEAKERS[who]}: ` }), text);
  view.clock.textContent = `Gate closes in ${Math.max(1, GATE_MINUTES - state.panic)} min`;
  view.stepBack.disabled = atDesk;
  view.paperLabel.textContent = atDesk ? "Pick up the paper" : "Something white by the printer";
}

/** The sound of the current problem, followed by whoever is shouting about it. */
function playStep(step) {
  clearTimeout(chimeTimer);
  if (!soundOn) return;
  play(step.sound);
  const delay = step.voiceDelay ?? VOICE_DELAY_MS;
  if (step.voiceSound) chimeTimer = setTimeout(() => play("chime"), delay);
  speak(step.voice, step.voiceSound ? delay + 1000 : delay);
}

function silence() {
  clearTimeout(chimeTimer);
  stopVoice();
  stopHeartbeat();
  stopHum();
}

/** Moves on to the next problem, with its sound, announcement and focus. */
function goTo(index, reply = "") {
  state.step = index;
  state.presses = 0;
  state.reply = reply;
  view.ghosts.replaceChildren();
  const title = drawWindow();
  drawSurroundings();
  const step = steps[index];
  playStep(step);
  say(`${reply} ${step.title}. ${step.text} ${SPEAKERS[step.voice.who]}: ${step.voice.text}`.trim());
  title.focus({ preventScroll: true });
}

/** Every choice inside the window is a panic choice: it pulls the visitor closer. */
function choose(choice) {
  const step = steps[state.step];
  state.panic += 1;
  state.theory = step.thought;
  state.zoom = Math.min(MAX_ZOOM, state.zoom + 1);
  stopHum();
  setHeartbeat(state.panic);
  play(choice.sound ?? "click");

  if (step.id === "peak") return payAgain();
  if (step.id === "download" && state.presses < ESTIMATES.length - 1) return stay(choice.label, estimateText);
  if (choice.label === "Move it") {
    addGhosts();
    if (state.presses < MOVES_TO_UNFREEZE - 1) return stay(choice.label, () => "More windows appear.");
  }
  return goTo(state.step + 1, choice.reply ?? "");
}

const estimateText = () => ESTIMATES[state.presses];

/** Redraws the same problem and keeps focus on the button that was pressed. */
function stay(label, message) {
  state.presses += 1;
  state.reply = "";
  drawWindow();
  drawSurroundings();
  say(message());
  focusChoice(label);
}

function focusChoice(label) {
  const buttons = [...view.dialog.querySelectorAll(".choices button")];
  buttons.find((node) => node.textContent === label)?.focus({ preventScroll: true });
}

function payAgain() {
  state.payAgain += 1;
  state.reply = "";
  play("error");
  drawWindow();
  drawSurroundings();
  say("Nothing was paid. That's how you get two missing tickets. Check My Trips before paying again.");
  focusChoice("PAY AGAIN");
}

/** Leaves copies of the frozen window behind. */
function addGhosts() {
  for (let i = 0; i < 4; i += 1) {
    const count = view.ghosts.childElementCount;
    const ghost = el("div", { className: "ghost" }, el("span", { text: "TICKET.EXE is not responding" }));
    ghost.style.left = `${(count * 7) % 52}%`;
    ghost.style.top = `${(count * 11) % 70}%`;
    view.ghosts.append(ghost);
  }
  play("clicks");
}

function zoomOut() {
  state.zoom = Math.max(0, state.zoom - 1);
  play("click");
  drawSurroundings();
  if (state.zoom === 0) {
    silence();
    startHum();
    say("Everything goes quiet. Is that a printer? You can pick up the paper.");
    view.paper.focus({ preventScroll: true });
    view.paper.scrollIntoView({ block: "nearest" });
  } else {
    say("You step back. More of the desk is visible.");
  }
}

function pickUp() {
  state.done = true;
  silence();
  play("printer");
  play("success");
  const { section, heading } = buildEnding({ ...context, ...state, onRestart: restart });
  stage.replaceChildren(section);
  say(heading.textContent);
  window.scrollTo(0, 0);
  heading.focus({ preventScroll: true });
}

function begin() {
  state = freshState();
  buildScene();
  drawWindow();
  drawSurroundings();
}

function restart() {
  silence();
  begin();
  playStep(steps[0]);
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
  const onOpening = !state.done && state.step === 0;
  if (onOpening) drawWindow(); // Adds or removes the "Turn sound on" button.
  if (!soundOn) return silence();
  setTimeout(warnIfBlocked, BLOCK_CHECK_MS);

  if (state.done) return play("success");
  if (state.zoom === 0) return startHum();

  playStep(steps[state.step]);
  setHeartbeat(state.panic);
  if (onOpening) view.dialog.querySelector(".choices button").focus({ preventScroll: true });
}

// The real F1 key works on the "Keyboard not found" screen only.
document.addEventListener("keydown", (event) => {
  if (event.key !== "F1" || state.done || steps[state.step].id !== "keyboard") return;
  event.preventDefault();
  choose(steps[state.step].choices[0]);
});

// Dragging the frozen window is an extra. The "Move it" button does the same job.
let lastGhost = 0;
document.addEventListener("pointermove", (event) => {
  const dragging = event.buttons === 1 && event.target.closest?.('.window[data-step="frozen"] .titlebar');
  if (!dragging || event.timeStamp - lastGhost < 150 || view.ghosts.childElementCount > 40) return;
  lastGhost = event.timeStamp;
  addGhosts();
});

document.querySelector("#typed").textContent = typed;
if (booked) {
  document.title = "404: ticket not found";
  document.querySelector("#trips").href = `/trips/${bookingQuery(context.booking)}`;
}
soundToggle.hidden = false;
soundToggle.addEventListener("click", toggleSound);
begin();
