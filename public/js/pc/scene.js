// Builds the desk: monitor, keyboard, printer, messages and the "Step back" bar.
// It only creates page elements. All the story logic stays in main.js.

import { PRINTER_CLUE } from "./story.js";
import { button, el } from "./dom.js";

// Scales the 1600 x 900 desk picture to the space available.
const fitDesk = new ResizeObserver(([entry]) => {
  const { width, height } = entry.contentRect;
  entry.target.style.setProperty("--fit", Math.min(width / 1600, height / 900));
});

/**
 * Builds the desk once inside `stage`. Later changes only update the parts inside it.
 * Returns the elements the story needs to change.
 */
export function buildScene(stage, { onPickUp, onZoomOut }) {
  const clue = el("p", { className: "clue", text: PRINTER_CLUE });
  const dialog = el("section", { className: "window" });
  const popups = el("div", { className: "popups", "aria-hidden": "true" });
  const screen = el("div", { className: "screen" }, clue, popups, dialog);
  const monitor = el("div", { className: "monitor" }, screen, el("p", { className: "brand", text: "PaneOS 99" }));

  const front = el(
    "div",
    { className: "front", "aria-hidden": "true" },
    el("div", { className: "tea" }),
    el("div", { className: "keyboard" }),
    el("div", { className: "mouse" }),
  );

  const paper = button("", onPickUp, "pickup");
  const paperLabel = el("span", { text: "Something in the printer tray" });
  paper.append(paperLabel);
  const side = el(
    "div",
    { className: "side" },
    el(
      "figure",
      { className: "poster", "aria-hidden": "true" },
      el("img", { src: "/img/poster.jpg", alt: "", loading: "lazy" }),
      el("figcaption", { text: "BALI. FRIDAY!!" }),
    ),
    el("p", { className: "note", text: "Note to self: CHECK PRINTER" }),
    el("div", { className: "printer", "aria-hidden": "true" }, el("i", { className: "light" })),
    paper,
  );

  const alert = el("p", { className: "alert", hidden: "" });
  const message = el("p", { className: "message", hidden: "" });
  const toasts = el("div", { className: "toasts" }, alert, message);

  const thought = el("p", { className: "thought" });
  const clock = el("p", { className: "clock" });
  const stepBack = button("⟵ Step back", onZoomOut, "key calm");
  const hud = el("div", { className: "hud" }, thought, clock, stepBack);

  const buzz = el("p", { className: "buzz", "aria-hidden": "true", text: "BZZZT! BZZZT!" });
  side.append(buzz);
  // On wide screens everything sits inside one picture of the desk, which zooms as a whole.
  const photo = el("div", { className: "photo" }, monitor, front, side);
  const scene = el("div", { className: "scene" }, el("div", { className: "world" }, photo));
  stage.replaceChildren(el("h1", { className: "sr", text: "The ticket computer" }), toasts, scene, hud);
  fitDesk.disconnect();
  fitDesk.observe(scene);
  return { scene, buzz, clue, dialog, popups, paper, paperLabel, alert, message, thought, clock, stepBack };
}
