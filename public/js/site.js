// Carries the visitor's choices from one booking page to the next.
// Every page also works without this script, using the default choices.

import { FLIGHTS, MEALS, VIEWS, bookingQuery, readBooking, rupees, seatInfo, totalPrice } from "./booking.js";

const PAYMENT_PAUSE_MS = 1600;
const CONFETTI_PIECES = 90;
const SLIDE_MS = 3200;

const booking = readBooking(location.search);

function details() {
  const flight = FLIGHTS[booking.flight];
  const seat = seatInfo(booking.seat);
  return {
    flight: `${flight.name}, ${flight.time}`,
    fare: rupees(flight.price),
    seat: booking.seat,
    seatNote: `${seat.description}. ${seat.label}${seat.price ? ` +${rupees(seat.price)}` : ""}`,
    seatPrice: rupees(seat.price),
    meal: MEALS[booking.meal].name,
    mealPrice: rupees(MEALS[booking.meal].price),
    view: VIEWS[booking.view].name,
    total: rupees(totalPrice(booking)),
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
      lines = [
        `Seat ${input.value}`,
        info.description,
        info.price ? `${info.label}: +${rupees(info.price)}` : "Standard seat: no extra charge",
        `Fare with this seat: ${rupees(totalPrice({ ...booking, seat: input.value }))}`,
      ];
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
}

// The payment page slideshow: the chosen view and meal come first.
const track = document.querySelector(".slides");
if (track) {
  const chosen = ["view", "meal"].map((kind) =>
    track.querySelector(`[data-kind="${kind}"][data-key="${booking[kind]}"]`));
  track.prepend(...chosen);
  track.scrollLeft = 0;

  const move = (step) => {
    const count = track.children.length;
    const next = (Math.round(track.scrollLeft / track.clientWidth) + step + count) % count;
    track.scrollTo({ left: next * track.clientWidth });
  };
  for (const control of document.querySelectorAll("[data-move]")) {
    control.addEventListener("click", () => move(Number(control.dataset.move)));
  }

  const toggle = document.querySelector("#autoplay");
  let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const label = () => {
    toggle.textContent = playing ? "❚❚" : "▶";
    toggle.setAttribute("aria-label", playing ? "Pause the slideshow" : "Play the slideshow");
  };
  toggle.addEventListener("click", () => {
    playing = !playing;
    label();
  });
  label();
  setInterval(() => {
    if (playing && !track.matches(":hover, :focus-within")) move(1);
  }, SLIDE_MS);
}

// A short "processing" moment before the confirmation page.
const pay = document.querySelector("#pay");
pay?.addEventListener("click", (event) => {
  event.preventDefault();
  if (pay.getAttribute("aria-disabled") === "true") return;
  const label = pay.innerHTML;
  pay.setAttribute("aria-disabled", "true");
  pay.textContent = "Confirming your seat…";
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

// My Trips changes once the ticket has been recovered.
if (new URLSearchParams(location.search).get("ticket") === "found") {
  for (const node of document.querySelectorAll("[data-state]")) node.hidden = node.dataset.state !== "found";
}
