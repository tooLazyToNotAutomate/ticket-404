// Carries the visitor's choices from one booking page to the next.
// Every page also works without this script, using the default choices.

import {
  DEMO_TRAVELLER, FLIGHTS, MEALS, VIEWS, bookingQuery, readBooking, readTraveller, rupees,
  saveTraveller, saveTrip, seatInfo, readTrip,
} from "./booking.js";

const PAYMENT_PAUSE_MS = 1600;
const CONFETTI_PIECES = 90;
const SLIDE_MS = 3200;

const booking = readBooking(location.search);

// My Trips shows the trip saved in this tab, whatever the address says.
const onTrips = document.querySelector("[data-state]") !== null;
const trip = onTrips ? readTrip() : null;
if (trip) Object.assign(booking, trip.booking);

function details() {
  const flight = FLIGHTS[booking.flight];
  const seat = seatInfo(booking.seat);
  return {
    ...readTraveller(),
    flight: `${flight.name}, ${flight.time}`,
    number: flight.number,
    boards: flight.boards,
    total: rupees(flight.price),
    seat: booking.seat,
    seatNote: `${seat.description}. ${seat.label}`,
    meal: MEALS[booking.meal].name,
    view: VIEWS[booking.view].name,
  };
}

function fill() {
  const values = details();
  for (const node of document.querySelectorAll("[data-fill]")) node.textContent = values[node.dataset.fill];
  for (const image of document.querySelectorAll("img[data-view]")) image.src = VIEWS[booking.view].image;
  for (const link of document.querySelectorAll("a[data-carry]")) {
    link.href = link.dataset.carry + bookingQuery(booking);
  }
}

for (const input of document.querySelectorAll("input[name]")) {
  if (!(input.name in booking)) continue;
  if (input.type === "hidden") input.value = booking[input.name];
  if (input.type !== "radio") continue;
  input.checked = input.value === booking[input.name];
  input.addEventListener("change", () => {
    booking[input.name] = input.value;
    fill();
  });
}

fill();

// Seat details appear when a seat is hovered or focused.
const cabin = document.querySelector(".cabin");
if (cabin) {
  const tip = document.createElement("div");
  tip.className = "tip";
  tip.setAttribute("aria-hidden", "true");
  tip.hidden = true;
  document.body.append(tip);

  const show = (event) => {
    const seat = event.target.closest?.(".seat");
    if (!seat) return;
    const input = seat.querySelector("input");
    let lines = ["Taken", "Someone got here first"];
    if (input) {
      const info = seatInfo(input.value);
      lines = [`Seat ${input.value}`, info.description, info.label, "Included in your fare"];
    }
    tip.replaceChildren(...lines.map((text, i) => {
      const line = document.createElement(i ? "span" : "b");
      line.textContent = text;
      return line;
    }));
    tip.hidden = false;
    const box = seat.getBoundingClientRect();
    const half = tip.offsetWidth / 2;
    const left = Math.min(Math.max(box.left + box.width / 2, half + 8), innerWidth - half - 8);
    const above = box.top - tip.offsetHeight - 8;
    tip.style.left = `${left}px`;
    tip.style.top = `${above < 8 ? box.bottom + 8 : above}px`;
  };
  const hide = () => (tip.hidden = true);
  cabin.addEventListener("pointerover", show);
  cabin.addEventListener("focusin", show);
  cabin.addEventListener("pointerleave", hide);
  cabin.addEventListener("focusout", hide);
  addEventListener("scroll", hide, true);
  addEventListener("keydown", (event) => event.key === "Escape" && hide());
}

// The payment page slideshow runs by itself, starting with the chosen view.
// A click, tap, Enter or Space pauses it. It stays still when less motion is requested.
const track = document.querySelector(".slides");
if (track) {
  track.prepend(track.querySelector(`[data-key="${booking.view}"]`));
  track.scrollLeft = 0;

  let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pause = document.querySelector("#pause");
  const label = () => (pause.textContent = playing ? "Pause slideshow" : "Play slideshow");
  const toggle = () => {
    playing = !playing;
    label();
  };
  label();
  pause.addEventListener("click", toggle);
  track.addEventListener("click", toggle);
  track.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    toggle();
  });
  setInterval(() => {
    if (!playing) return;
    const next = (Math.round(track.scrollLeft / track.clientWidth) + 1) % track.children.length;
    track.scrollTo({ left: next * track.clientWidth });
  }, SLIDE_MS);
}

// The details form. Typing is optional: Continue always works.
const form = document.querySelector("#traveller");
if (form) {
  const inputs = Object.keys(DEMO_TRAVELLER).map((key) => document.querySelector(`#${key}`));
  document.querySelector("#demo").addEventListener("click", () => {
    for (const input of inputs) input.value = DEMO_TRAVELLER[input.id];
  });
  form.addEventListener("submit", () => {
    saveTraveller(Object.fromEntries(inputs.map((input) => [input.id, input.value])));
  });
}

document.querySelector("#save")?.addEventListener("click", () => window.print());

// A short "processing" moment before the confirmation page.
const pay = document.querySelector("#pay");
pay?.addEventListener("click", (event) => {
  event.preventDefault();
  if (pay.getAttribute("aria-disabled") === "true") return;
  const label = pay.innerHTML;
  pay.setAttribute("aria-disabled", "true");
  pay.textContent = "Confirming your flight…";
  setTimeout(() => {
    location.assign(pay.href);
    // Restore the button for anyone who comes back with the Back button.
    pay.innerHTML = label;
    pay.removeAttribute("aria-disabled");
  }, PAYMENT_PAUSE_MS);
});

// The celebration on the confirmation page.
const confetti = document.querySelector("#confetti");
if (confetti && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const colours = ["#ff7a1a", "#0b57d0", "#12b76a", "#ffd23f", "#ff4d8d"];
  for (let i = 0; i < CONFETTI_PIECES; i += 1) {
    const piece = document.createElement("i");
    piece.style.cssText =
      `left:${Math.random() * 100}%;background:${colours[i % colours.length]};` +
      `animation-delay:${Math.random() * 0.7}s;animation-duration:${2.2 + Math.random() * 2}s;` +
      `--drift:${Math.random() * 16 - 8}rem`;
    confetti.append(piece);
  }
}

if (onTrips) {
  const stage = trip?.stage ?? "none";
  for (const node of document.querySelectorAll("[data-state]")) {
    node.hidden = !node.dataset.state.split(" ").includes(stage);
  }
}

// Remember how far the trip has got.
if (confetti) saveTrip("pending", booking);
if (document.querySelector("#save")) saveTrip("checked", booking);
