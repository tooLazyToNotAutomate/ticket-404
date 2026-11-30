// The ending: the ticket that was in the printer all along, ready to save and use.

import { BOOKING_CODE, FLIGHTS, bookingQuery, readTraveller, rupees } from "../booking.js";
import { button, el } from "./dom.js";

function fact(label, value) {
  return el("div", {}, el("dt", { text: label }), el("dd", { text: value }));
}

function end(code, place) {
  return el("p", {}, el("strong", { text: code }), el("span", { text: place }));
}

/** A boarding pass from one place to another, with a few details underneath. */
function boardingPass(title, from, to, facts) {
  return el(
    "div",
    { className: "pass" },
    el("p", { className: "pass-head", text: title }),
    el(
      "div",
      { className: "pass-route" },
      end(...from),
      el("span", { className: "arrow", "aria-hidden": "true", text: "✈" }),
      end(...to),
    ),
    facts.length > 0 && el("dl", {}, ...facts.map((item) => fact(...item))),
    el("p", { className: "stamp", text: "Printed before the first error" }),
    el("div", { className: "barcode", "aria-hidden": "true" }),
  );
}

function printedPage({ booked, booking, typed, guess }) {
  if (booked) {
    const flight = FLIGHTS[booking.flight];
    return boardingPass("Boarding pass · Paperwing Air", ["DEL", "Delhi"], ["DPS", "Bali"], [
      ["Passenger", readTraveller().name],
      ["Flight", flight.number],
      ["Boarding", flight.boards],
      ["Gate", "B4"],
      ["Departs", flight.time],
      ["Seat", "Check in to choose"],
      ["Booking", BOOKING_CODE],
      ["Paid", rupees(flight.price)],
    ]);
  }
  return boardingPass(
    "Boarding pass · one lost visitor",
    ["404", guess ? typed : "Nowhere"],
    ["GO", guess ? guess.label : "Home"],
    [],
  );
}

function report({ panic, payAgain, loops, theory }) {
  return el(
    "section",
    { className: "report" },
    el("h2", { text: "Overthinking Report" }),
    el(
      "dl",
      {},
      fact("Errors fought", String(panic)),
      fact("Tried to pay again", String(payAgain)),
      fact("Laps of panic", String(loops)),
      fact("Distance to your ticket", "12 cm"),
    ),
    theory && el("p", { text: `Last worry: “${theory}”` }),
  );
}

function nextSteps() {
  return el(
    "p",
    { className: "relief" },
    el("b", { text: "Breathe. You still have three hours: " }),
    "your phone was on the wrong time zone. Check in now to pick your seat and meal.",
  );
}

function exits({ booked, booking, guess, onRestart }) {
  const nav = el("nav", { className: "exits", "aria-label": "Where to go next" });
  if (booked) {
    const checkIn = `/seat/${bookingQuery(booking)}`;
    nav.append(
      el("a", { className: "key main", href: checkIn, text: "Check in: choose seat" }),
      button("Print / save PDF", () => window.print()),
    );
  } else if (guess) {
    nav.append(el("a", { className: "key main", href: guess.href, text: `Go to ${guess.label}` }));
  }
  nav.append(el("a", { className: "key", href: "/", text: "Home" }), button("Start over", onRestart));
  return nav;
}

export function buildEnding(context) {
  const heading = el("h1", {
    tabindex: "-1",
    text: context.skipped
      ? "Here is your ticket."
      : context.panic === 0 ? "You looked at the printer." : "Found it! It was in the printer.",
  });
  const line =
    context.skipped
      ? "It had been waiting in the printer the whole time."
      : context.panic === 0
      ? "Nobody looks at the printer."
      : `You fought ${context.panic} error${context.panic === 1 ? "" : "s"}. It was 12 cm away.`;

  const section = el(
    "section",
    { className: "ending" },
    el("div", { className: "ending-head" }, heading, el("p", { text: line })),
    printedPage(context),
    el("div", {}, context.booked && nextSteps(), report(context), exits(context)),
  );
  return { section, heading };
}
