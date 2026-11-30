# Paid. Ticket Not Found.

**Live site:** https://ticket-404.vercel.app
**A broken link to try:** https://ticket-404.vercel.app/this-does-not-exist
**Made for:** the haX.baby 404 Hackathon · World: **Old computer, "Insert Disk 404"**

You find a flight to Bali. You add your details (or tap autofill). You pay. A green tick says *"Bali, here you come!"*
Then you press **Download ticket**.

**404.**

## Where the idea came from

We did not want a 404 that only says "oops, you're lost". We wanted one that arrives at the worst
possible moment.

We started by throwing ideas around: films and series we like, old internet problems from the 1980s
and 90s, and everyday situations that make people sweat. The one that stayed with us was simple and
painfully familiar: **the money has gone, and the ticket has not arrived.**

Nobody thinks calmly in that moment. We retry. We refresh. We blame the internet. We hover over
"pay again". And sometimes the answer is sitting right in front of us while we look everywhere else.

That feeling became the game.

## The lost destination

The missing page is your own boarding pass. The download address, `/tickets/download/BALI-7Q4`,
really does not exist, so the server answers with a true **HTTP 404**.

Behind the shiny booking site sits one dusty computer from the end of the 1990s. It brings that
era's habits with it: wild download estimates, someone picking up the phone and killing the dial-up
connection, "Keyboard not found. Press F1", a frozen window that leaves copies of itself, and a
printer that will not print in black because it is out of blue.

Meanwhile your friend is calling, gate warnings jump onto the screen, error boxes pile up, a red
**Pay again** button dodges your mouse, and the whole nightmare loops until you stop.

**The twist:** every panicky click pulls you closer to the screen, so you see less. Press
**Step back** and the desk slowly appears. The first line on the screen already told you:
`PRINTER: 1 PAGE PRINTED.` Your ticket was there all along.

## What is behind the 404

Something you actually need. The printer holds your real boarding pass: passenger, flight, boarding
time and gate. Finding it opens **check-in**, where you choose your seat on the plane, your meal and
your first view of Bali, then save the final boarding pass. An **Overthinking Report** shows what you
did along the way.

## Never stranded

- **Home** and **My Trips** stay on screen the whole time. No puzzle has to be solved to leave.
- Mistype an address and the printer hands you a pass to the closest real page, or to Home.
- "Pay again" never charges anything. It points you to your booking first, which is good advice in
  real life too.

## Kind by design

- Sound is **off** until you turn it on, and every spoken line is also written on screen.
- The dodging button only dodges a mouse, a few times. Keyboard and touch users can always press it,
  and **Step back** never moves.
- Everything works with a keyboard or by tapping. Nothing has to be dragged, and no timer can make
  you lose.
- Reduced-motion settings are respected, and the layout is made for phones and laptops.
- Paperwing Air is fictional. Typing details is optional. Your name and city stay in your browser tab
  only, email and phone are never kept, nothing is sent anywhere, and nothing appears in the address.
  There are no card fields and no trackers.

## How we built it

Plain HTML, CSS and JavaScript. No framework and no libraries. Voices, music and most sound effects
were made with ElevenLabs; the rest are generated in the browser.

We compared several rough ideas first, chose this one, wrote it screen by screen, then built it and
reworked it after trying it: a more realistic airline site, a real seat map, photos of Bali and more
tension.

## Run it

You need [Node.js](https://nodejs.org). There is nothing to install.

```
npm start
```

Open http://localhost:4050. Run the checks with `npm test`.

## How the 404 works

`public/404.html` is served with HTTP status 404 for **every** missing address, single or nested.
Vercel does this automatically for a static site (`vercel.json` sets `public` as the output folder),
and `serve.mjs` does the same on your computer. There is deliberately no rewrite that sends every
address to the homepage, because missing pages would then return 200.

```
curl -I https://ticket-404.vercel.app/this-does-not-exist
curl -I https://ticket-404.vercel.app/a/b/c
```

| Path | What it holds |
|---|---|
| `public/` | The booking pages, photos and `404.html` |
| `public/js/pc/` | The old computer: story, sounds, voices and ending |
| `public/js/booking.js`, `address.js` | The booking choices and typo guessing |
| `serve.mjs`, `test/` | Local server and checks |

## AI disclosure

We used AI openly.

| Tool | What it did |
|---|---|
| Claude Code (Claude Sonnet and Claude Opus) | Explained the rules, suggested and ranked ideas, wrote the story script, code, tests and this README from our direction, and tested the site |
| OpenAI Codex (gpt-6.2-sol) | Fixed the audio timing so sounds follow each button press |
| ElevenLabs | Generated the spoken lines (text to speech), recorded-style sound effects and the two music loops from our written lines and descriptions |
| Gemini | Built rough prototypes of other ideas during the sprint. None of that code is in this project |

## Credits

Code and drawings were made during the sprint. Voices, sound effects and music in `public/audio/`
were generated during the sprint with [ElevenLabs](https://elevenlabs.io); the button taps, computer
noises and heartbeat are generated by our code. Fonts are the ones on your device.

The photos come from Wikimedia Commons (resized versions, some cropped by the layout):

| Photo | Author | Licence |
|---|---|---|
| [Tanah Lot](https://commons.wikimedia.org/wiki/File:Tanah-Lot_Bali_Indonesia_Pura-Tanah-Lot-01.jpg) | CEphoto, Uwe Aranas | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Rice terraces, Bali](https://commons.wikimedia.org/wiki/File:Rice_terraces,_Bali.jpg) | Vyacheslav Argenberg | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Kelingking Beach](https://commons.wikimedia.org/wiki/File:Kelingking_Beach_(T-Rex_Bay)_of_Nusa_Penida,_Bali_(2025)_-_img_08.jpg) | Chainwit. | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Pura Ulun Danu Bratan](https://commons.wikimedia.org/wiki/File:Brantan_Bali_Pura-Ulun-Danu-Bratan-01.jpg) | CEphoto, Uwe Aranas | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Kecak dancers, Uluwatu](https://commons.wikimedia.org/wiki/File:Kecak_dancers_cliffside_Uluwatu.jpg) | Rollan Budi | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| [Paneer tikka](https://commons.wikimedia.org/wiki/File:Paneer_tikka_1.jpg) | Srikoundinya66 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Chicken satay](https://commons.wikimedia.org/wiki/File:Sate_Ayam_Sabang_Telur_Uritan_1.jpg) | Gunawan Kartapranata | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Tropical fruit platter](https://commons.wikimedia.org/wiki/File:Vanuatu_Tropical_Fruit_Platter.jpg) | Asamboi | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Uluwatu temple](https://commons.wikimedia.org/wiki/File:Kuta_Bali_Indonesia_Pura-Luhur-Uluwatu-04.jpg) | CEphoto, Uwe Aranas | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Sunrise at Mount Batur](https://commons.wikimedia.org/wiki/File:Sunrise_at_Mt_Batur,_Bali.jpg) | Olderthangoogle | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Kuta sunset](https://commons.wikimedia.org/wiki/File:Sunset,_Kuta,_Bali,_Indonesia,_20220825_1752_0877.jpg) | Jakub Hałun | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

Nasi goreng photo: supplied by our team, who state they hold the rights to it.
