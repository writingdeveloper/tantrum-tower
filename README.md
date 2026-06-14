# Tantrum Tower (호통 반장)

A comedic **PS2-retro construction-management game**. You play a hot-tempered foreman 호통 반장
who picks fights with incompetent workers to keep them building floors — push them and output rises but
so does their 빡침(rage); too much and they slack, sabotage, flee, or riot. Hire AI managers to delegate
the nagging and watch your tower rise.

Extracted from the [Mini-Games portfolio](https://github.com/writingdeveloper/Mini-Games) into its own
repo (2026-06-05).

> **🔗 Live:** https://tantrum-tower.writingdeveloper.blog

## Run it

Build-free — no bundler. The game is plain ES modules with Three.js loaded from a CDN importmap.

```bash
npm install          # only dev tooling (vitest / playwright / typescript); the game itself needs no build
npm run dev          # → http://localhost:3000  (static server)
```

Then open http://localhost:3000 and click **현장 투입**.

## Gates

```bash
npm test             # Vitest unit tests (pure THREE-free logic in src/logic/)
npm run type-check   # tsc --noEmit over the tests
npm run test:e2e     # Playwright (boots the static server, drives the game, asserts 0 console errors)
```

## Tech

- **Three.js 0.184** via importmap CDN — no build step, no bundler.
- **PS2 retro pipeline**: vertex snap, low-res render-target upscale, Bayer dither + posterize, fog, flat/Lambert.
- **Pure logic** in `src/logic/` (config, workerState, rage, tactics, production, managers, events, site,
  difficulty, spawn, scoring, economy) — deterministic (`mulberry32`), unit-tested with Vitest (jsdom).
- **Engine** in `src/core/` + entities/world/render/camera/ui/audio.

## Layout

```
index.html, style.css      # the game shell (relative paths + CDN importmap)
src/                       # game source (logic + engine)
assets/                    # CC0 props (crane, fences, cones, barrier); chars/sfx/voice drop-in folders
tests/unit/                # Vitest unit tests
e2e/                       # Playwright e2e
scripts/static-server.mjs  # tiny MIME-correct static server (dev + e2e)
docs/                      # design specs + the asset-acquisition guide
```

## Deploy (Vercel, static — no build)

Connect this repo as a Vercel project with **Framework Preset: Other**, **Build Command: (empty)**,
**Output Directory: `.`** (repo root). `vercel.json` sets `Cache-Control: max-age=0, must-revalidate`
so the build-free ESM module graph never serves stale after a deploy. GitHub Pages also works (serve the
repo root).

## Assets

Committed props are **CC0** (see `assets/CREDITS.md`). To add a CC0 animated worker, real construction
SFX, or pre-generated Korean foreman voice, see `docs/assets-acquisition.md` — drop files in
`assets/{chars,sfx,voice}/` and they're picked up with graceful fallback.

## License

Code MIT. Assets per `assets/CREDITS.md` (CC0).
