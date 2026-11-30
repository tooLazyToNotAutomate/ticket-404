// The ending: the page that was in the printer all along, plus the Overthinking Report.

import { BOOKING_CODE, FLIGHTS, bookingQuery } from "../booking.js";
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
      ["Booking", BOOKING_CODE],
      ["Flight", flight.number],
      ["Departs", flight.time],
      ["Seat", booking.seat],
    ]);
  }
  return boardingPass(
    "Boarding pass · one lost visitor",
    ["404", guess ? typed : "Nowhere"],
    ["GO", guess ? guess.label : "Home"],
    [],
  );
}

function report({ panic, payAgain, theory }) {
  return el(
    "section",
    { className: "report" },
    el("h2", { text: "Overthinking Report" }),
    el(
      "dl",
      {},
      fact("Errors fought", String(panic)),
      fact("Times you nearly paid again", String(payAgain)),
      fact("Distance to your paper", "12 cm"),
      fact("Wildest theory", theory ? `“${theory}”` : "None"),
    ),
    el("p", { text: "Also: your phone was on the wrong time zone. You have three hours." }),
  );
}

function exits({ booked, booking, guess, onRestart }) {
  const nav = el("nav", { className: "exits", "aria-label": "Where to go next" });
  if (booked) {
    nav.append(el("a", { className: "key main", href: `/trips/${bookingQuery(booking)}`, text: "Open My Trips" }));
  } else if (guess) {
    nav.append(el("a", { className: "key main", href: guess.href, text: `Go to ${guess.label}` }));
  }
  nav.append(el("a", { className: "key", href: "/", text: "Home" }), button("Start over", onRestart));
  return nav;
}

export function buildEnding(context) {
  const heading = el("h1", {
    tabindex: "-1",
    text: context.panic === 0 ? "You looked at the printer." : "It was in the printer.",
  });
  const line =
    context.panic === 0
      ? "Nobody looks at the printer."
      : `You fought ${context.panic} error${context.panic === 1 ? "" : "s"}. It was 12 cm away.`;

  const section = el(
    "section",
    { className: "ending" },
    el("div", { className: "ending-head" }, heading, el("p", { text: line })),
    printedPage(context),
    el("div", {}, report(context), exits(context)),
  );
  return { section, heading };
}
