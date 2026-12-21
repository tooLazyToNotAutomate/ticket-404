# Paid. Ticket Not Found.

A 404 page you hit at the worst possible moment: you have just paid for a flight to Bali, and your
ticket is missing. An old computer takes over, and the more you panic, the less you can see.

**[Open the live site](https://ticket-404.vercel.app)** ·
**[Go straight to the missing ticket](https://ticket-404.vercel.app/tickets/download/BALI-7Q4)**

Made for the haX.baby 404 Hackathon. World: **Old computer, "Insert Disk 404"**.

## Try it in two minutes

1. On the [home page](https://ticket-404.vercel.app), choose a flight.
2. Select **Autofill demo details** (or leave the fields empty), continue, and pay. No card is needed.
3. Enjoy **CONFIRMED!**, then select **Download your ticket**. That address does not exist.
4. Select **Turn sound on**, then fight the errors. Or select **Step back** until you can pick up your
   ticket from the printer.
5. Select **Check in: choose seat**, pick a seat, a meal and a first view, and get your boarding pass.

## Where the idea came from

We did not want a 404 that only says "oops, you're lost".

We started by throwing ideas around: films and series we like, internet problems from the 1980s and
90s, and everyday situations that make people sweat. The one that stayed with us was simple and
painfully familiar: **the money has gone, and the ticket has not arrived.**

Nobody thinks calmly in that moment. We retry. We refresh. We blame the internet. We hover over
"pay again". And sometimes the answer is right in front of us while we look everywhere else.

That feeling became the game.

## The lost destination

The missing page is your own boarding pass. The download address, `/tickets/download/BALI-7Q4`, has
no file behind it, so the server answers with a real **HTTP 404**.

Behind the bright booking site sits one dusty computer from the end of the 1990s, and it brings that
era's habits with it:

- a download estimate that jumps from minutes to thousands of years
- Mum picking up the phone and cutting the dial-up connection
- "Keyboard not found. Press F1"
- a frozen window that leaves copies of itself
- a printer that cannot print in black because it is out of blue

Your friend keeps calling, the airport keeps announcing your flight, error boxes pile up, a red
**PAY AGAIN** button dodges your mouse, and the whole nightmare loops until you stop.

**The twist:** every panicky click pulls you closer to the screen. **Step back** and the desk slowly
appears. The first line on the screen already told you: `PRINTER: 1 PAGE PRINTED.` Your ticket was
there all along.

## What the 404 gives back

- **Your boarding pass**, with passenger, flight, boarding time and gate.
- **Check-in**: a seat on the plane, a meal and your first view of Bali, followed by a final boarding
  pass you can save or print.
- **An Overthinking Report** of how many errors you fought on the way.

## Never stranded

- **Home** and **My Trips** stay at the top of the 404 page. No puzzle has to be solved to leave.
- In a hurry? **Show my ticket** skips the whole story and hands the boarding pass over.
- Any other missing address works without a booking. The printer hands you a pass to the closest
  page it recognizes, such as My Trips or Help, or to Home.
- **PAY AGAIN** never charges anything. It points you to your booking first, which is good advice in
  real life too.

## Kind by design

- Sound is **off** until you turn it on, and every spoken line also appears on screen.
- The red button dodges only a mouse, and only a few times. **Step back** never moves.
- Actions are ordinary buttons and links, so they work by keyboard or tap. No timer can make you lose.
- If your device asks for reduced motion, the animations and automatic slideshow stop.
- Paperwing Air is fictional. Typing details is optional. Your name and city stay in your browser tab,
  email and phone are not saved, nothing you type is sent anywhere or put in the address, and there
  are no card fields or trackers.

## How we built it

Plain HTML, CSS and JavaScript, with no framework and no libraries. We compared several rough ideas,
chose this one, wrote it screen by screen, then reworked it after trying it: a more realistic airline
site, a plane-shaped seat map, photos of Bali, real voices and more tension.

## Run it on your computer

You need [Node.js](https://nodejs.org) (checked with version 26). There are no packages to install.

```bash
git clone https://github.com/tooLazyToNotAutomate/ticket-404.git
cd ticket-404
npm start
```

Open <http://localhost:4050>. To use another port, set the `PORT` environment variable.

Run the checks from the same folder:

```bash
npm test
```

## How the 404 works

Every missing address, single or nested, gets `public/404.html` **with status 404**. There is no
redirect, and no rewrite that sends unknown addresses to the home page, because that would return 200.

- **On Vercel:** `vercel.json` publishes the `public` folder as a static site, and Vercel serves its
  `404.html` for missing files.
- **Locally:** `serve.mjs` does the same.

Check the live site (in Windows PowerShell, type `curl.exe` instead of `curl`):

```bash
curl -I https://ticket-404.vercel.app/this-does-not-exist
curl -I https://ticket-404.vercel.app/a/b/c
```

The first line of each response should report `404`.

## How the styling is organised

Each booking page loads `base.css`, then `flow.css` if it is a booking step, then its own file. Rules
come in the order they must win, so later files override earlier ones. The 404 desk is separate:
`desk.css` for every screen and `phone.css` on top for narrow ones. `npm test` checks that every file a
page or stylesheet points to exists, and that no stylesheet is left unused.

## Where to make changes

| To change | Open |
|---|---|
| Booking pages | `public/` and `public/js/site.js` |
| Booking page styling | `public/css/base.css` (shared), `flow.css` (booking steps) and one small file per page, such as `seat.css` |
| The desk and its phone layout | `public/css/desk.css` and `phone.css` (phones only), built in `public/js/pc/scene.js` |
| Flights, seats, meals and views | `public/js/booking.js` (the HTML pages list them too) |
| The story and spoken words | `public/js/pc/story.js` |
| How the old computer behaves | `public/js/pc/main.js` |
| Sound, voices and music | `public/js/pc/sound.js`, `voice.js` and `public/audio/` |
| Typo guessing | `public/js/address.js` |
| Checks | `test/site.test.mjs` |

## AI disclosure

We used AI openly.

| Tool | What it did |
|---|---|
| Claude Code (Claude Sonnet and Claude Opus) | Explained the rules, suggested and ranked ideas, wrote the story script, code, tests and this README from our direction, and tested the site |
| OpenAI Codex (gpt-6.2-sol) | Fixed the audio timing so sounds follow each button press |
| ElevenLabs | Generated the spoken lines, sound effects and two music loops from our written lines and descriptions |
| ElevenLabs image generation (GPT Image) | Rendered the desk picture on the 404 page (`public/img/desk.jpg`) from our description |
| Gemini | Built rough prototypes of other ideas during the sprint. None of that code is in this project |

## Credits

Code and drawings were made during the sprint. Fonts are the ones on your device. The desk picture and the files in
`public/audio/` were generated during the sprint with [ElevenLabs](https://elevenlabs.io). Button
taps, computer noises, the heartbeat and the airport chime are generated by our code.

The photos below come from Wikimedia Commons (resized, and some cropped by the layout):

| Photo | Author | License |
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