# Mergy 🍉

A polished, juicy **Suika-style merge puzzle game**. Drop pieces into the jar — when two of the same tier touch, they merge into the next tier. Keep the chain going and chase your best score before the jar overflows.

Built with **Phaser 3 + Matter.js physics + Vite**. No backend — the high score is saved in `localStorage`. Fully responsive on desktop and mobile (portrait).

## Features

- **Realistic physics** — pieces fall, roll, stack, and settle with Matter.js (not Arcade).
- **Reliable merges** with a hard double-merge guard (merges are queued and resolved after each physics step).
- **Juicy feedback** — particle bursts, scale-pop/squash-stretch, expanding flash ring, tier-scaled screen shake, and pitch-rising merge sounds.
- **Procedural visuals** — glossy gradient orbs, a glass jar, and an ambient animated background, all generated at runtime (no image assets).
- **Procedural audio** via Web Audio (drop / merge / game over / new-best), with a mute toggle. Silent until first interaction (autoplay-safe).
- **Data-driven theme** — edit `src/config/tiers.js` (a ready-made planets/gems theme is included).
- Works with **mouse, touch, and keyboard** (`Space`/click to drop, `←/→` or `A/D` for fine aim).

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
```

Other scripts:

```bash
npm run build    # production build -> dist/
npm run preview  # serve the built dist/ locally
```

## How to play

- Move the hovering piece with your pointer (or `A`/`D`, `←`/`→`).
- **Tap / click / press Space** to drop it straight down.
- Two pieces of the **same tier** that touch merge into the **next** tier and score points (bigger merges score more).
- Don't let the stack rest above the **red danger line** for more than ~2 seconds — that's game over.

## Project structure

```
├── index.html            # viewport meta, anti-scroll/zoom, ambient page backdrop
├── vite.config.js        # build -> dist, base './'
├── vercel.json           # Vite framework preset
└── src/
    ├── main.js               # Phaser config + Matter physics + boot
    ├── config/
    │   ├── constants.js      # logical resolution + jar geometry + danger line
    │   └── tiers.js          # merge chain (fruit + planets themes), spawn rules
    ├── scenes/
    │   ├── BootScene.js      # generate textures + loading state
    │   ├── MenuScene.js      # animated title, best, Tap to Start
    │   ├── GameScene.js      # core loop: jar, dropper, scoring, danger/game-over
    │   └── GameOverScene.js  # final score, best (localStorage), Play Again
    ├── objects/
    │   ├── Piece.js          # a Matter body + glossy orb sprite
    │   └── MergeManager.js   # collision -> merge logic + double-merge guard
    └── utils/
        ├── textures.js       # procedural orbs / particle / ring / bokeh
        ├── background.js     # gradient + drifting bokeh ambience
        ├── effects.js        # burst / flash ring / shake / pop tween
        ├── audio.js          # Web Audio synth + mute
        └── storage.js        # localStorage best-score + mute helpers
```

## Customize

- **Swap the theme:** in `src/config/tiers.js`, set `export const TIERS = PLANET_TIERS;` (or edit the arrays / add your own).
- **Which pieces spawn:** `SPAWNABLE_TIERS` in the same file (only low tiers spawn; big ones exist only by merging).
- **Difficulty / feel:** tune gravity in `src/main.js`, and `DROP_COOLDOWN` / `OVERFLOW_LIMIT` in `src/scenes/GameScene.js`.
- **Jar size & danger line:** `src/config/constants.js`.

## Deploy to Vercel

The build is a static Vite app that outputs to `dist/`.

**Option A — GitHub + Vercel dashboard**

1. Push this repo to GitHub.
2. In Vercel, **New Project → Import** the repo.
3. Vercel auto-detects the settings (or set them explicitly):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. **Deploy.** Every push redeploys automatically.

**Option B — Vercel CLI**

```bash
npm i -g vercel
vercel          # first run: link/create the project, accept the detected settings
vercel --prod   # deploy to production
```

`vercel.json` already pins the Vite preset, build command, and output directory, so no extra configuration is needed.
