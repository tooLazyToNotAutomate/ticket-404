// The words, voices and sounds. `booked` is true when the visitor came from
// "Download ticket", and false when they typed some other missing address.

export const PRINTER_CLUE = "PRINTER: 1 PAGE PRINTED.";
export const ESTIMATES = ["2 minutes left", "4,817 years left", "1 second left"];

// Spoken lines. The words here must match the ones used to record the audio.
export const LINES = {
  friend1: "I'm at the airport! You've got the ticket, right?",
  friend2: "Why aren't you picking up? Boarding starts soon!",
  friend3: "Bro! They're calling our row! Where are you?",
  friend4: "Please... please don't tell me you paid twice.",
  airport1: "Attention please. Check-in for the flight to Bali is now open.",
  airport2: "Attention please. Boarding has started for the flight to Bali.",
  airport3: "This is the final boarding call for the flight to Bali. The gate closes in five minutes.",
  airport4: "Passenger travelling to Bali, please report to the gate immediately.",
  mum1: "Beta! Are you still on the internet? I need to call your aunty!",
  mum2: "How many times do I have to tell you? Get off that computer!",
  system1: "Warning. Ticket not found.",
  system2: "Critical error. Please do not panic.",
};

// A new worry for every button pressed.
export const THOUGHTS = [
  "Maybe it's just slow.",
  "Did the money actually go? Yes. It did.",
  "Should I refresh? What if refreshing cancels it?",
  "The seat was right there. Is someone else in it now?",
  "I should have taken a screenshot.",
  "Who do I even call at this hour?",
  "What if my friend boards without me?",
  "Maybe I typed my own name wrong.",
  "One more click will definitely fix this.",
  "Is it the Wi-Fi? It's always the Wi-Fi.",
  "What if the booking only exists in my head?",
  "Mum was right about this computer.",
  "I told everyone I was going to Bali.",
  "If I pay again, I'll definitely get it. Right?",
  "Why is everything shouting?",
  "I have clicked this before. Why am I clicking it again?",
];

export const GATE_ALERTS = [
  "GATE CLOSES SOON",
  "BOARDING NOW",
  "FINAL CALL FOR BALI",
  "YOUR NAME IS BEING CALLED",
  "SEAT ABOUT TO BE RELEASED",
];

export const SPAM = [
  "Error 404: ticket still missing",
  "Do you want to panic? [Yes]",
  "TICKET.EXE has stopped",
  "Low disk space on Drive C:",
  "Payment received. Again?",
  "Unknown error: very unknown",
  "Are you sure you are sure?",
];

export function buildSteps({ booked, typed }) {
  const thing = booked ? "ticket.txt" : "the page";

  return [
    {
      id: "opening",
      title: booked ? "Payment: found. Ticket: 404." : "This page does not exist",
      text: booked
        ? "Your payment went through, but the ticket download is missing. Check My Trips before paying again."
        : `There is no page at ${typed}. Nothing is wrong with your device. Home is at the top.`,
      choices: [{ label: booked ? "Download again" : "Search again", sound: "printer" }],
      voices: ["friend1"],
      sound: "error",
    },
    {
      id: "download",
      title: `Downloading ${thing}`,
      text: "Time remaining:",
      choices: [{ label: "Wait" }, { label: "Cancel" }, { label: "Try again" }],
      voices: ["airport1", "system1"],
      sound: "crunch",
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
      voices: ["mum1", "mum2"],
      sound: "phone",
    },
    {
      id: "keyboard",
      title: "Keyboard not found",
      text: "Press F1 to continue.",
      choices: [
        { label: "F1", reply: "F1 accepted from a keyboard that isn't there." },
        { label: "Check under the desk", reply: "You find a coin and no answers." },
      ],
      voices: ["friend2", "airport4"],
      sound: "error",
    },
    {
      id: "frozen",
      title: "TICKET.EXE is not responding",
      text: "Moving it will surely help.",
      choices: [{ label: "Move it" }, { label: "End task", reply: "The task ends. Its feelings do not." }],
      voices: ["airport2", "system2"],
      sound: "error",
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
      voices: ["friend3", "airport4"],
      sound: "printer",
    },
    {
      id: "peak",
      title: "Something went very wrong",
      text: booked ? "No ticket. No plan. One enormous button." : "No page. No plan. One enormous button.",
      choices: [],
      voices: ["airport3", "friend4"],
      sound: "error",
    },
  ];
}
