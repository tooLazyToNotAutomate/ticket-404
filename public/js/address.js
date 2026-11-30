// Works out what a missing address was probably meant to be.
// No browser features are used here, so the tests can run it directly.

const MAX_TYPED = 40;

export const PAGES = [
  { href: "/seat/", label: "Seat choice", word: "seat" },
  { href: "/pay/", label: "Payment", word: "pay" },
  { href: "/booked/", label: "Booking confirmation", word: "booked" },
  { href: "/trips/", label: "My Trips", word: "trips" },
  { href: "/help/", label: "Help", word: "help" },
  { href: "/details/", label: "Your details", word: "details" },
  { href: "/extras/", label: "Meal and view", word: "extras" },
  { href: "/boarding-pass/", label: "Boarding pass", word: "boardingpass" },
  { href: "/trips/", label: "My Trips", word: "tickets" },
];

function decode(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text; // A badly encoded address is shown exactly as it was typed.
  }
}

/** The address to show the visitor, shortened if it is very long. */
export function showAddress(pathname) {
  const typed = decode(pathname);
  return typed.length > MAX_TYPED ? `${typed.slice(0, MAX_TYPED - 1)}…` : typed;
}

/** Counts the edits between two words. Swapping two neighbouring letters is one edit. */
function distance(a, b) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= b.length; j += 1) rows[0][j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
      const swapped = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1];
      if (swapped) rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
    }
  }
  return rows[a.length][b.length];
}

/** Returns the closest real page, or null when nothing is close enough to be a fair guess. */
export function findGuess(pathname) {
  const last = decode(pathname).split("/").filter(Boolean).pop() ?? "";
  const word = last.replace(/\.(html?|php|aspx?)$/i, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!word || word.length > MAX_TYPED) return null;

  let best = null;
  let bestDistance = Infinity;
  for (const page of PAGES) {
    const edits = distance(word, page.word);
    if (edits < bestDistance) {
      best = page;
      bestDistance = edits;
    }
  }
  const allowed = best.word.length >= 5 ? 2 : 1;
  return bestDistance <= allowed ? best : null;
}
