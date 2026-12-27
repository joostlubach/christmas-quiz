# Joey & Mary – A Queer Christmas Miracle 🎄

A Kahoot-style live quiz for Christmas (forked from the Perugia reunion quiz): one big screen (TV) driving the game, everyone else answers on their phone.

## Stack

- `server/` — NestJS API (rooms, questions, scoring)
- `web/` — React + Vite frontend, both host (TV) and player (phone) UI
- `api/index.js` — thin Vercel serverless entry that wraps the compiled Nest app
- Single Vercel deployment serves both: static site + `/api/*` functions

## Pages

1. `/host`: the big screen (TV) that drives the game.
2. `/play`: players join here on their phones, through the QR code or by typing the address.
3. `/questions`: try every question on your own phone, without a room.
4. `/photo`: take the group photo with your phone. Gemini adds Penny Wise, baby Cheeses and Fairy Halsema, and you accept the result on your phone. The slides after the final standings: waiting for the photo, the photo, the credits (`web/src/credits.yaml`), and the photo with its caption. Without an accepted photo they show a dummy one. Needs `GEMINI_API_KEY` (locally in `.env` at the repo root, deployed in Vercel's environment variables); `GEMINI_IMAGE_MODEL` overrides the model. If that one fails, `gemini-3-pro-image` takes over. Without a key, make the picture on gemini.google.com and add it with "Upload an already edited photo".

Any other address shows a 404 page.

## How it works

- Host opens `/host` and types the password (there's no input box: it's checked once you stop typing; the password is `HOST_PASSWORD`, locally in `.env` at the repo root, deployed in Vercel's environment variables; on `localhost` there's no password), which creates the room, or mirrors the one that's already there. J opens the Go To box: a miniature of every slide per act (press one, or type its number; a question that was answered before opens at its results), a Reset button that starts over in a new room, and during a question one to call time on it. Navigating never wipes answers: a question that was answered before stays closed, with everyone's result on their phone, until you press "Restart question" in the top right corner of its results or its answering screen. A question is one slide in three parts: its title (7a), answering (7b) and its results (7c). Space goes through all of them. The right arrow goes to the next slide (6 → 7a → 8); the left arrow opens a question that has answers at its results (8 → 7c → 6), any other at its title (8 → 7a → 6, 7b → 7a). The lobby shows a QR code for `/play` on the TV.
- For a runthrough, add NPCs in the lobby: each plays a random guest who hasn't joined and answers randomly. Join on your own phone as well, and remove an NPC with its ✕ if it took your spot.
- Players go to `/play` on their phones, pick who they are.
- Host goes through it with the space bar (there are no buttons for it on the screen): Start → (question countdown, auto-reveals when time's up or host clicks early) → Reveal → next question → ... → Ranking the parents (a minigame: the closer your top 5 is to everyone's together, the more points) → Final results/podium → Group photo → Credits.
- Sync between host and players is done by polling (every ~1–1.2s), not WebSockets — this keeps it fully compatible with Vercel serverless functions, at the cost of ~1s of latency, which is unnoticeable for this kind of game.
- Only "multiple choice / single correct answer" questions are supported for now, matching what you asked for. The types (`server/src/game/types.ts`) are structured so more question types can be added later.

## Local development

```bash
npm install
just dev
```

This runs the Nest API on `http://localhost:3001` and Vite on `https://localhost:5180` (which proxies `/api` to the Nest server). Open `https://localhost:5180`.

The HTTPS certificate comes from [mkcert](https://github.com/FiloSottile/mkcert) (`brew install mkcert`); `just dev` makes it on first run, in `web/.cert/`. It covers localhost, this Mac's `.local` name and its current LAN address: run `just cert` again when that address changes. Phones only trust it once mkcert's root CA (`mkcert -CAROOT`) is installed and trusted on them; without the certificate, Vite falls back to plain HTTP.

## Customizing questions

On the host setup screen there's a "Customize Questions" option where you can paste a JSON array of questions before creating the room — no code changes needed. Default questions live in `server/src/game/questions.sample.ts` if you want to edit the defaults directly instead.

Each question looks like:

```json
{
  "type": "multiple_choice",
  "text": "Which reindeer has a very shiny nose?",
  "options": ["Rudolph", "Blitzen", "Comet", "Dancer"],
  "correctIndex": 0,
  "timeLimitSec": 20,
  "points": 1000
}
```

## Reactions (soundboard)

Players can send Christmas reactions from their phone (🎅 Ho ho ho, 🔔 Jingle, ❄️ Let it snow, 😤 Humbug, 🧝 Elf, 🎄 Merry Christmas, 🛷 Let's go). The big screen speaks them out loud with the browser's voice. To use real sound clips instead, drop mp3s in `web/public/audio/` and list them in `SOUND_URLS` in `web/src/reactions.ts`. Wording lives in `web/src/texts.yaml` under `reactions`.

## Audio

There's no music for now. To add some, put mp3s in `web/public/audio/` and fill in their paths in `SOUND_FILES` in `web/src/audio.ts` (see `web/public/audio/SOURCES.md`).

## Deploying to Vercel

1. Push this repo to GitHub (or run `vercel` from this folder directly).
2. Import the project in Vercel. The root `vercel.json` already tells it how to build both the API function and the static site — no manual config needed.
3. **Recommended:** add a free Redis integration (Vercel dashboard → your project → Storage → Marketplace → any "Redis"/Upstash option) so game state is stored reliably instead of in each serverless function's memory. Without it, the app still works (falls back to in-memory state), but state can behave inconsistently if Vercel spins up multiple instances of the function under load — riskier for a live event with lots of phones polling at once. The code auto-detects either the legacy `KV_REST_API_URL`/`KV_REST_API_TOKEN` or newer `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` env vars, whichever the integration sets.
4. Deploy. The site and API are served from the same domain, so there's nothing else to wire up.

## Notes / things worth knowing

- Room state expires after 12h when using Redis; the in-memory fallback just lives as long as the function stays warm.
- Host and player sessions are remembered in `localStorage`, so a refreshed phone/TV tab rejoins the same room automatically.
- There's a mute button (top-right) on the host screen. Phones never make a sound.
