import assert from "node:assert/strict";
import { after, before, test } from "node:test";

import { findGuess, showAddress } from "../public/js/address.js";
import { SEATS, bookingQuery, isTicketDownload, readBooking } from "../public/js/booking.js";
import { server } from "../serve.mjs";

let base;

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
    "/", "/seat/?flight=night", "/pay/", "/booked/", "/trips/", "/help/", "/credits/", "/favicon.svg",
    "/img/beach.jpg", "/img/temple.jpg", "/img/rice.jpg", "/img/dance.jpg", "/img/lake.jpg",
    "/js/pc/voice.js",
    "/css/site.css", "/css/pc.css", "/js/site.js", "/js/booking.js", "/js/address.js",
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
  assert.deepEqual(readBooking("?flight=night&seat=14C"), { flight: "night", seat: "14C" });
  assert.deepEqual(readBooking("?flight=toString&seat=<b>"), { flight: "morning", seat: "12A" });
  assert.equal(bookingQuery({ flight: "night", seat: "14C" }), "?flight=night&seat=14C");
});

test("only the download address counts as a booked visitor", () => {
  assert.equal(isTicketDownload("/tickets/download/BALI-7Q4"), true);
  assert.equal(isTicketDownload("/tickets/download/BALI-7Q4/"), true);
  assert.equal(isTicketDownload("/tickets/download/OTHER"), false);
  assert.equal(isTicketDownload("/nope"), false);
});

test("typos are guessed only when a real page is close", () => {
  assert.equal(findGuess("/trisp").href, "/trips/");
  assert.equal(findGuess("/old/help.html").href, "/help/");
  assert.equal(findGuess("/xqzplm"), null);
  assert.equal(findGuess("/"), null);
  assert.equal(showAddress(`/${"x".repeat(90)}`).length, 40);
  assert.equal(showAddress("/%E0%A4%A"), "/%E0%A4%A");
});
