// The booking. Choices travel in the address, and nothing is saved.

export const BOOKING_CODE = "BALI-7Q4";

export const FLIGHTS = {
  morning: { name: "Morning", time: "07:10", number: "PW 204", price: "16,499" },
  afternoon: { name: "Afternoon", time: "13:45", number: "PW 318", price: "18,999" },
  night: { name: "Night", time: "22:30", number: "PW 404", price: "14,999" },
};

// The seats that are still free on the seat map.
export const SEATS = [
  "8A", "8C", "8D", "8F", "9B", "9E", "9F", "10A", "10B", "10E", "10F", "11A", "11C", "11D",
  "12A", "12B", "12E", "12F", "13B", "13C", "13D", "13F", "14A", "14C", "14D", "14E",
  "15A", "15B", "15F", "16C", "16D", "16E", "16F",
];

/** Reads the choices from a query string. Anything not on our own lists is replaced. */
export function readBooking(search) {
  const params = new URLSearchParams(search);
  const flight = params.get("flight");
  const seat = params.get("seat");
  return {
    flight: Object.hasOwn(FLIGHTS, flight) ? flight : "morning",
    seat: SEATS.includes(seat) ? seat : "12A",
  };
}

export function bookingQuery({ flight, seat }) {
  return `?${new URLSearchParams({ flight, seat })}`;
}

/** True only for the "Download ticket" address, which has no file behind it. */
export function isTicketDownload(pathname) {
  return pathname.replace(/\/$/, "") === `/tickets/download/${BOOKING_CODE}`;
}
