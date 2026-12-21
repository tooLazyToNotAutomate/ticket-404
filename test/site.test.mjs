import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { after, before, test } from "node:test";

import { findGuess, showAddress } from "../public/js/address.js";
import {
  SEATS, bookingQuery, isTicketDownload, readBooking, readTraveller, readTrip, saveTrip,
} from "../public/js/booking.js";
import { RECORDED } from "../public/js/pc/recorded.js";
import { LINES } from "../public/js/pc/story.js";
import { server } from "../serve.mjs";

const PUBLIC = new URL("../public/", import.meta.url);
const pageFiles = readdirSync(PUBLIC, { recursive: true }).filter((file) => file.endsWith(".html"));
const styleFiles = readdirSync(new URL("css/", PUBLIC));

let base;

// Node has no tab storage, so the tests provide a small one.
const stored = new Map();
globalThis.sessionStorage = {
  getItem: (key) => stored.get(key) ?? null,
  setItem: (key, value) => stored.set(key, value),
};

before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

async function status(path) {
  return (await fetch(base + path)).status;
}

test("real pages and files return 200", async () => {
  const paths = [
    "/", "/seat/?flight=night", "/extras/", "/details/", "/boarding-pass/", "/pay/", "/js/pc/recorded.js", "/booked/", "/trips/", "/help/", "/credits/", "/favicon.svg", "/favicon.ico",
    "/img/food-nasi.jpg", "/img/food-paneer.jpg", "/img/food-satay.jpg", "/img/food-fruit.jpg",
    "/img/hd-beach.jpg", "/img/hd-temple.jpg", "/img/hd-lake.jpg", "/img/hd-uluwatu.jpg", "/img/hd-batur.jpg", "/img/hd-sunset.jpg", 
    "/img/desk.jpg", "/img/monitor.jpg", "/img/printer-cut.webp", "/img/keys.webp", "/img/stand.webp", "/img/wood.jpg", "/img/poster.jpg", "/img/sm-beach.jpg", "/img/beach.jpg", "/img/temple.jpg", "/img/rice.jpg", "/img/dance.jpg", "/img/lake.jpg",
    "/js/pc/voice.js",
    "/css/base.css", "/css/flow.css", "/css/home.css", "/css/seat.css", "/css/desk.css", "/css/phone.css", "/js/site.js", "/js/booking.js", "/js/address.js",
    "/js/pc/main.js", "/js/pc/story.js", "/js/pc/sound.js", "/js/pc/dom.js", "/js/pc/ticket.js",
  ];
  for (const path of paths) assert.equal(await status(path), 200, path);
});

test("the ticket download and other missing addresses return a real 404", async () => {
  const paths = [
    "/tickets/download/BALI-7Q4?flight=night&seat=12A", "/tickets/download/BALI-7Q4",
    "/nope", "/deep/missing/route", "/missing.css", "/%E0%A4%A", "/..%2fserve.mjs", "/..%5cserve.mjs",
  ];
  for (const path of paths) {
    const response = await fetch(base + path, { redirect: "manual" });
    assert.equal(response.status, 404, path);
    assert.match(await response.text(), /\/js\/pc\/main\.js/, path);
  }
});

test("every seat on the seat map is accepted", async () => {
  const html = await (await fetch(`${base}/seat/`)).text();
  const onMap = [...html.matchAll(/name="seat" value="(\w+)"/g)].map((match) => match[1]);
  assert.deepEqual(onMap, SEATS);
});

test("only known flights and seats are accepted", () => {
  const chosen = { flight: "night", seat: "14C", meal: "satay", view: "rice" };
  assert.deepEqual(readBooking(bookingQuery(chosen)), chosen);
  assert.deepEqual(readBooking("?flight=toString&seat=<b>&meal=constructor&view="), {
    flight: "morning", seat: "12A", meal: "veg", view: "ocean",
  });
});

test("personal details never travel in the address", async () => {
  const html = await (await fetch(`${base}/details/`)).text();
  const named = [...html.matchAll(/<input[^>]*\sname="(\w+)"/g)].map((match) => match[1]);
  assert.deepEqual(named, ["flight"]);
  assert.deepEqual(readTraveller(), { name: "Demo Traveller", city: "Delhi" });
});

test("a saved trip keeps its stage and choices", () => {
  assert.equal(readTrip(), null);
  const booking = readBooking("?flight=night&seat=14C");
  saveTrip("found", booking);
  assert.deepEqual(readTrip(), { stage: "found", booking });
});

test("only the download address counts as a booked visitor", () => {
  assert.equal(isTicketDownload("/tickets/download/BALI-7Q4"), true);
  assert.equal(isTicketDownload("/tickets/download/BALI-7Q4/"), true);
  assert.equal(isTicketDownload("/tickets/download/OTHER"), false);
  assert.equal(isTicketDownload("/nope"), false);
});

test("every recording named in the list exists", async () => {
  for (const id of RECORDED) {
    assert.ok(Object.hasOwn(LINES, id) || /^(sfx|music)-/.test(id), id);
    assert.equal(await status(`/audio/${id}.mp3`), 200, id);
  }
});

test("typos are guessed only when a real page is close", () => {
  assert.equal(findGuess("/trisp").href, "/trips/");
  assert.equal(findGuess("/old/help.html").href, "/help/");
  assert.equal(findGuess("/xqzplm"), null);
  assert.equal(findGuess("/detials").href, "/details/");
  assert.equal(findGuess("/extrsa").href, "/extras/");
  assert.equal(findGuess("/boarding-pas").href, "/boarding-pass/");
  assert.equal(findGuess("/tickets/").href, "/trips/");
  assert.equal(findGuess("/"), null);
  assert.equal(showAddress(`/${"x".repeat(90)}`).length, 40);
  assert.equal(showAddress("/%E0%A4%A"), "/%E0%A4%A");
});

test("every page and stylesheet points only at files that exist", async () => {
  const wanted = new Set();
  for (const file of pageFiles) {
    const html = readFileSync(new URL(file, PUBLIC), "utf8");
    for (const [, path] of html.matchAll(/(?:href|src)="(\/[^"#?]+)/g)) wanted.add(path);
  }
  for (const file of styleFiles) {
    const css = readFileSync(new URL(`css/${file}`, PUBLIC), "utf8");
    for (const [, path] of css.matchAll(/url\("?(\/[^")?#]+)/g)) wanted.add(path);
  }
  assert.ok(wanted.size > 30, "the scan should find the site's files");
  for (const path of wanted) {
    // Page links are checked elsewhere, and the ticket download is meant to be a 404.
    if (path.endsWith("/") || path.startsWith("/tickets/")) continue;
    assert.equal(await status(path), 200, path);
  }
});

test("every stylesheet is used by a page, and every page links base.css", () => {
  const linked = new Set();
  for (const file of pageFiles) {
    const html = readFileSync(new URL(file, PUBLIC), "utf8");
    const sheets = [...html.matchAll(/href="\/css\/([\w-]+\.css)"/g)].map((match) => match[1]);
    sheets.forEach((sheet) => linked.add(sheet));
    if (file !== "404.html") assert.ok(sheets.includes("base.css"), `${file} needs base.css`);
  }
  assert.deepEqual([...styleFiles].filter((file) => !linked.has(file)), []);
});
