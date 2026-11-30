// The words, voices and sounds for each problem. `booked` is true when the visitor came
// from "Download ticket", and false when they typed some other missing address.

export const PRINTER_CLUE = "PRINTER: 1 PAGE PRINTED.";
export const ESTIMATES = ["2 minutes left", "4,817 years left", "1 second left"];

const line = (who, text, speech) => ({ who, text, speech });

export function buildSteps({ booked, typed, flightNumber }) {
  const thing = booked ? "ticket.txt" : "the page";
  const spoken = flightNumber.replace("PW", "P W");
  const pa = (text) => line("airport", text, text.replace(flightNumber, spoken));

  return [
    {
      id: "opening",
      title: booked ? "Payment: found. Ticket: 404." : "File not found",
      text: booked
        ? "We found your money immediately."
        : `The ticket computer has looked for ${typed}. Briefly.`,
      choices: [{ label: booked ? "Download again" : "Search again" }],
      thought: "It's probably loading.",
      voice: line("friend",
        booked
          ? "I'm at the airport. You've got the ticket, right?"
          : "I'm at the airport. You found it, right?",
      ),
      sound: "error",
    },
    {
      id: "download",
      title: `Downloading ${thing}`,
      text: "Time remaining:",
      choices: [{ label: "Wait" }, { label: "Cancel" }, { label: "Try again" }],
      thought: "Why did the payment load so fast, then?",
      voice: pa(`Check-in is now open for flight ${flightNumber} to Bali.`),
      sound: "crunch",
      voiceSound: "chime",
    },
    {
      id: "mum",
      title: "Connection lost",
      text: "Someone picked up the phone.",
      choices: [
        { label: "Ask Mum to hang up", reply: "Mum hangs up. Loudly.", sound: "hangup" },
        {
          label: "Explain the internet to Mum",
          reply: "Twelve minutes later, Mum understands less.",
          sound: "dialup",
        },
      ],
      thought: "Does Mum know something I don't?",
      voice: line("mum", "Are you still on the internet? I need to call your aunty!"),
      sound: "phone",
      voiceDelay: 2300,
    },
    {
      id: "keyboard",
      title: "Keyboard not found",
      text: "Press F1 to continue.",
      choices: [
        { label: "F1", reply: "F1 accepted from a keyboard that isn't there." },
        { label: "Check under the desk", reply: "You find a coin and no answers." },
      ],
      thought: "What if I paid for someone else's holiday?",
      voice: line("friend", "Why aren't you picking up? Boarding starts soon!"),
      sound: "error",
    },
    {
      id: "frozen",
      title: "TICKET.EXE is not responding",
      text: "Moving it will surely help.",
      choices: [{ label: "Move it" }, { label: "End task", reply: "The task ends. Its feelings do not." }],
      thought: "I'm the only person this has ever happened to.",
      voice: pa(`Attention please. Boarding has started for flight ${flightNumber} to Bali.`),
      sound: "error",
      voiceSound: "chime",
    },
    {
      id: "printer",
      title: "Cannot print in black",
      text: "Out of blue.",
      choices: [
        { label: "Buy blue ink", reply: "The ink costs more than Bali." },
        { label: "Shout at the cable", reply: "The cable has heard worse." },
        { label: "Check ink again", reply: "Still out of blue. Still full of black." },
      ],
      thought: "What if Bali was never real?",
      voice: line("friend", "Hello? Where are you? They're calling our row!"),
      sound: "printer",
    },
    {
      id: "peak",
      title: "Something went very wrong",
      text: booked ? "No ticket. No plan. One enormous button." : "No page. No plan. One enormous button.",
      choices: [{ label: "PAY AGAIN" }],
      thought: "What if I'm the typo?",
      voice: pa(`Final boarding call for flight ${flightNumber} to Bali. The gate closes in five minutes.`),
      sound: "error",
      voiceSound: "chime",
    },
  ];
}
