// The booking. Choices travel in the address, and nothing is saved.

export const BOOKING_CODE = "BALI-7Q4";

export const FLIGHTS = {
  morning: { name: "Morning", time: "07:10", boards: "06:25", number: "PW 204", price: 16499 },
  afternoon: { name: "Afternoon", time: "13:45", boards: "13:00", number: "PW 318", price: 18999 },
  night: { name: "Night", time: "22:30", boards: "21:45", number: "PW 404", price: 14999 },
};

// The seats that are still free on the seat map.
export const SEATS = [
  "8A", "8C", "8D", "8F", "9B", "9E", "9F", "10A", "10B", "10E", "10F", "11A", "11C", "11D",
  "12A", "12B", "12E", "12F", "13B", "13C", "13D", "13F", "14A", "14C", "14D", "14E",
  "15A", "15B", "15F", "16C", "16D", "16E", "16F",
];

// Rows with extra space.
const SEAT_EXTRAS = {
  8: "Front row",
  12: "Extra legroom",
};

export const MEALS = {
  veg: { name: "Nasi goreng with egg" },
  paneer: { name: "Paneer tikka bowl" },
  satay: { name: "Chicken satay and rice" },
  fruit: { name: "Tropical fruit box" },
};

export const VIEWS = {
  ocean: { name: "Ocean cliffs", image: "/img/beach.jpg" },
  rice: { name: "Rice terraces", image: "/img/rice.jpg" },
  temple: { name: "Temple at sunset", image: "/img/temple.jpg" },
};

const DEFAULTS = { flight: "morning", seat: "12A", meal: "veg", view: "ocean" };

const ALLOWED = {
  flight: (value) => Object.hasOwn(FLIGHTS, value),
  seat: (value) => SEATS.includes(value),
  meal: (value) => Object.hasOwn(MEALS, value),
  view: (value) => Object.hasOwn(VIEWS, value),
};

/** Reads the choices from a query string. Anything not on our own lists is replaced. */
export function readBooking(search) {
  const params = new URLSearchParams(search);
  return Object.fromEntries(
    Object.entries(DEFAULTS).map(([key, fallback]) => {
      const value = params.get(key);
      return [key, ALLOWED[key](value) ? value : fallback];
    }),
  );
}

export function bookingQuery(booking) {
  return `?${new URLSearchParams(booking)}`;
}

/** Where the seat is, and whether its row has extra space. Every seat is included. */
export function seatInfo(seat) {
  const letter = seat.at(-1);
  const place = { A: "Window", F: "Window", C: "Aisle", D: "Aisle" }[letter] ?? "Middle";
  const side = "ABC".includes(letter) ? "left side" : "right side";
  return {
    label: SEAT_EXTRAS[parseInt(seat, 10)] ?? "Standard",
    description: `${place}, ${side}`,
  };
}

export const rupees = (amount) => `₹${amount.toLocaleString("en-IN")}`;

/** True only for the "Download ticket" address, which has no file behind it. */
export function isTicketDownload(pathname) {
  return pathname.replace(/\/$/, "") === `/tickets/download/${BOOKING_CODE}`;
}

// The traveller's name and city stay in this browser tab, and are gone when it closes.
// Email and phone are never kept at all.
const TRAVELLER_KEY = "traveller";
export const DEMO_TRAVELLER = {
  first: "Demo", last: "Traveller", city: "Delhi", email: "demo@example.com", phone: "00000 00000",
};

export function saveTraveller({ first, last, city }) {
  try {
    sessionStorage.setItem(TRAVELLER_KEY, JSON.stringify({ first, last, city }));
  } catch (error) {
    console.warn("This browser will not keep the name between pages", error);
  }
}

/** The name and city to show, falling back to the demo traveller for anything left empty. */
export function readTraveller() {
  let saved = {};
  try {
    saved = JSON.parse(sessionStorage.getItem(TRAVELLER_KEY)) ?? {};
  } catch (error) {
    console.warn("No saved name to show", error);
  }
  const pick = (key) => String(saved[key] ?? "").trim() || DEMO_TRAVELLER[key];
  const named = String(saved.first ?? "").trim() || String(saved.last ?? "").trim();
  const name = named
    ? `${saved.first ?? ""} ${saved.last ?? ""}`.trim()
    : `${DEMO_TRAVELLER.first} ${DEMO_TRAVELLER.last}`;
  return { name, city: pick("city") };
}

// How far this tab's trip has got: "pending" (paid), "found" (ticket recovered) or "checked".
const TRIP_KEY = "trip";

export function saveTrip(stage, booking) {
  try {
    sessionStorage.setItem(TRIP_KEY, JSON.stringify({ stage, query: bookingQuery(booking) }));
  } catch (error) {
    console.warn("This browser will not keep the trip between pages", error);
  }
}

/** The saved stage and booking, or null when this tab has not booked anything. */
export function readTrip() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(TRIP_KEY));
    if (!["pending", "found", "checked"].includes(saved?.stage)) return null;
    return { stage: saved.stage, booking: readBooking(saved.query) };
  } catch {
    return null;
  }
}
