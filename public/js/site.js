// Carries the visitor's choices from one booking page to the next.
// Every page also works without this script, using the default flight and seat.

import { FLIGHTS, bookingQuery, readBooking } from "./booking.js";

const PAYMENT_PAUSE_MS = 1200;

const booking = readBooking(location.search);
const flight = FLIGHTS[booking.flight];
const details = {
  flight: `${flight.name}, ${flight.time}`,
  price: flight.price,
  seat: booking.seat,
};

function fill() {
  for (const node of document.querySelectorAll("[data-fill]")) {
    node.textContent = details[node.dataset.fill];
  }
}

fill();

for (const link of document.querySelectorAll("a[data-carry]")) {
  link.href = link.dataset.carry + bookingQuery(booking);
}

const flightInput = document.querySelector('input[type="hidden"][name="flight"]');
if (flightInput) flightInput.value = booking.flight;

const seatInput = document.querySelector(`input[name="seat"][value="${booking.seat}"]`);
if (seatInput) {
  seatInput.checked = true;
  seatInput.form.addEventListener("change", (event) => {
    details.seat = event.target.value;
    fill();
  });
}

// A short "processing" moment before the success page.
const pay = document.querySelector("#pay");
pay?.addEventListener("click", (event) => {
  event.preventDefault();
  if (pay.getAttribute("aria-disabled") === "true") return;
  const label = pay.innerHTML;
  pay.setAttribute("aria-disabled", "true");
  pay.textContent = "Processing payment…";
  setTimeout(() => {
    location.assign(pay.href);
    // Restore the button for anyone who comes back with the Back button.
    pay.innerHTML = label;
    pay.removeAttribute("aria-disabled");
  }, PAYMENT_PAUSE_MS);
});
