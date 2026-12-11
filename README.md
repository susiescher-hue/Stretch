# Stretch

A phone-friendly stretch recipe book for **Susie Scher**.

**On your phone (no install):** [https://susiescher-hue.github.io/Stretch/](https://susiescher-hue.github.io/Stretch/)

Browse routines and individual stretches, filter by body area, and pick moves into your own session. Every routine opens like a recipe card, with the original reel or YouTube demo and a guided timer. The timer dings when a side is done, when a segment ends, and when the session ends. Rep moves show the rep count and a countdown you can skip with Next.

No login. Picked stretches, recipe checkmarks, mute, and streak stay in `localStorage` on this phone.

If the link 404s the first time, enable Pages once: repo **Settings → Pages → Source: GitHub Actions**.

## In the book

1. **Daily 10-Minute Stretch** — the original flow, with the same holds, side switches, and YouTube demos
2. **Evening Recovery Stretch** — John Lindsey, 7 min
3. **5-Min Leg Day Hip Mobility** — Kas Hammer
4. **4-Step Safe Hamstring Stretch** — DJ Kim
5. **6-Minute Daily Mobility** — James Stirling
6. **Hip & Leg Day Mobility Warmup** — @juliiaannne14
7. **Safe Hamstring Stretch (Don't Lock Your Knees)** — DJ Kim, 6 min
8. **Hamstring Release & Activation Sequence** — DJ Kim, 8 min, including core

Moves that show up in more than one reel (hip hurdles, seated leg raises, 90/90 hip extensions) are listed once.

## Safety

For everyday stiffness and mobility — not medical treatment. Move in a comfortable range. Stop if you feel sharp or radiating pain.

## Run it

```bash
npm install
npm run dev
```

Then open `http://localhost:5173/Stretch/` (the app is built for GitHub Pages at `/Stretch/`).

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Start the Vite + React + TypeScript app |
| `npm test` | Run routine, timer, and catalog checks |
| `npm run build` | Typecheck and production build |
| `npm run preview` | Serve the production build |

Add the page to your home screen if you like. It is a standalone web app named **Stretch**, with the **S** icon.
