<div align="center">

<img src="docs/media/welcome.gif" alt="Pixel Bloom's welcome card as it appears in the Reddit feed: Haya walks in, waves hello and a little heart floats up beside her. Welcome to Pixel Bloom. Little blocks. Lovely victories." width="100%">

<h3>A cozy pixel block puzzle that blooms inside Reddit, every day.</h3>

Drop pieces onto an 8×8 garden, fill a row or a column, and watch it bloom away,<br>
with a fairy friend at your side and a fresh Daily Bloom shared by every Redditor.

<br>

[![Play on Reddit](https://img.shields.io/badge/Play_on_Reddit-r%2Fpixel__bloom__daily__dev-FF4500?style=for-the-badge&logo=reddit&logoColor=white)](https://www.reddit.com/r/pixel_bloom_daily_dev/)
[![Watch the demo](https://img.shields.io/badge/Watch_the_demo-YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://youtu.be/Zs9mr9yHEu4)
[![Pixel Bloom on Devvit](https://img.shields.io/badge/Reddit_Developer_Platform-pixel--bloom--daily-FF4500?style=for-the-badge&logo=reddit&logoColor=white)](https://developers.reddit.com/apps/pixel-bloom-daily)
[![Reddit Game of the Day Hackathon](https://img.shields.io/badge/Reddit-Game_of_the_Day_Hackathon-E0609A?style=for-the-badge)](https://redditgameofday2026.devpost.com/)

![Devvit Web](https://img.shields.io/badge/Devvit_Web-FF4500?style=flat-square&logo=reddit&logoColor=white)
![React 19](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Hono](https://img.shields.io/badge/Hono-E36002?style=flat-square&logo=hono&logoColor=white)
![Redis](https://img.shields.io/badge/Devvit_Redis-DC382D?style=flat-square&logo=redis&logoColor=white)
![Node.js 24](https://img.shields.io/badge/Node.js_24-339933?style=flat-square&logo=nodedotjs&logoColor=white)

[Overview](#overview) &nbsp;·&nbsp; [Play](#play) &nbsp;·&nbsp; [Features](#features) &nbsp;·&nbsp; [Architecture](#architecture) &nbsp;·&nbsp; [Getting started](#getting-started) &nbsp;·&nbsp; [About the Creator](#about-the-creator)

</div>

<br>

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/media/menu.gif" alt="Main menu: the equipped fairy idles and bobs on her pedestal above today's Daily Bloom, and tiles for Stages, Endless, Themes, Items, Fairies and Missions" width="100%"></td>
    <td align="center" width="33%"><img src="docs/media/gameplay.gif" alt="A real Daily Bloom run: pieces are picked from the tray, placed on the board, and completed rows clear with a sparkle and a score pop" width="100%"></td>
    <td align="center" width="33%"><img src="docs/media/fairies.gif" alt="Browsing the Fairies collection: Kiro, Glam, Darya and Haya pop onto the stage in turn; Glam is still a locked lavender silhouette, 6 shards from being befriended" width="100%"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Your garden</b></sub></td>
    <td align="center"><sub><b>A Daily Bloom run</b></sub></td>
    <td align="center"><sub><b>Fairy companions</b></sub></td>
  </tr>
</table>

---

## Overview

### The idea

Most of Reddit is scrolled past in a second. A daily game is different: it gives people a reason to come back, a small shared moment (*"did you get today's?"*) and something to talk about in the comments. The best daily games are quick to start, calm to play and satisfying to finish, and they never ask the player to leave the place they already are.

### The game

Pixel Bloom Daily is a block puzzle that runs directly inside a Reddit post. Three pieces wait in a tray; drop them onto an 8×8 garden, and every row or column you complete blooms away for points. Each day at 00:00 UTC a new **Daily Bloom** opens with the same deal for every player on Reddit. Around the puzzle sits a small garden to grow: fairy companions with real gameplay perks, six illustrated themes, power-ups, and missions that refresh daily, weekly and monthly.

Four principles shape the design:

- **Cozy, never stressful.** Soft pastels, hand-drawn pixel art and a cheerful companion. There is no timer, and a slow, thoughtful move is never punished.
- **One day, one puzzle, one community.** The Daily Bloom is dealt from a seed derived from the date, so everyone plays the same board and can compare scores in the comments.
- **Fair by construction.** The rules engine is shared by the client and the server. A game is a server-issued setup plus the moves the player made, so the server can replay it to check a result instead of trusting it.
- **Built for the feed.** The post shows a light, animated welcome card in the feed; the full game only loads once the player taps in.

---

## Play

| | |
|---|---|
| **Play on Reddit** | [r/pixel_bloom_daily_dev](https://www.reddit.com/r/pixel_bloom_daily_dev/) |
| **Demo video** | [Watch on YouTube](https://youtu.be/Zs9mr9yHEu4) |
| **Reddit Developer Platform** | [Pixel Bloom Daily on Devvit](https://developers.reddit.com/apps/pixel-bloom-daily) |
| **Source code** | [Hijab-Qaiser/pixel-bloom](https://github.com/Hijab-Qaiser/pixel-bloom) |
| **Platforms** | Reddit on desktop and mobile |

1. Open Pixel Bloom on Reddit. Haya, the Bloom Fairy, walks into the card and waves hello.
2. Tap **Tap to bloom** to launch the game.
3. Choose a mode: **Daily Bloom**, **Stages** or **Endless**.
4. Drag a piece onto the 8×8 board, or tap a piece and then tap where it should go.
5. Complete rows and columns to earn points and build combos.
6. Complete missions, earn rewards and unlock fairy companions.
7. Return every day for a fresh Daily Bloom challenge.

> Visitors who are not logged in can look around as guests. Scores, shards and progress are saved for logged-in Redditors.

---

## Features

### The core loop

<table>
  <tr>
    <td width="42%" align="center"><img src="docs/media/game.png" alt="The game screen: score and best at the top, the 8×8 board, three pieces in the tray, and the equipped fairy with the four power-ups below" width="100%"></td>
    <td width="58%">

**Place.** Drag a piece from the tray onto the board, or tap a piece and then tap where it should go. Every block placed scores a point.

**Bloom.** Fill a whole row or column and it clears with a burst of sparkles. Clearing several lines at once is worth far more: **20 × lines²** points.

**Combo.** Clear lines on consecutive turns to raise your combo multiplier, up to **×8**. A combo survives up to three placements without a clear, so there is room to set up the next one.

**Keep the garden open.** When all three pieces are used, a new set is dealt. The run ends when no remaining piece fits anywhere on the board.

</td>
  </tr>
</table>

### Three ways to play

<p align="center"><img src="docs/media/modes.png" alt="Choose a Mode screen with pixel-art cards for Daily, Stages and Endless" width="320"></p>

| Mode | How it works | What you chase |
|---|---|---|
| **Daily** | One deal per day, seeded from the date and identical for every player. Numbered from Daily Bloom #1 (1 December 2026), refreshed at 00:00 UTC. | Today's best score |
| **Stages** | Twelve goal-based puzzles. Goals rise from 150 to 1,250 points, and each stage starts with more blocks already in the garden (from 4 up to 24). Each attempt uses a stamina heart. | Clearing all twelve |
| **Endless** | A fresh random deal every time, played until the board fills up. | Your personal best |

Daily and Endless are always free to play. Stages draw on **five stamina hearts**: one heart comes back every 30 minutes, or right away with a Stamina item.

### Fairy companions

Every player starts with Haya. The others are befriended with **Fairy Shards**, and the equipped fairy's perk applies to the whole game. Fairies you have not met yet appear as soft lavender silhouettes, so you can see who is waiting without spoiling their colours.

| Fairy | | To befriend | Perk in play |
|---|---|---|---|
| **Haya** | Bloom Fairy | Starter | Every point scored +3% |
| **Kiro** | Moonlit Ghost | 20 shards | Combo Grace +1: a combo survives one extra placement without a clear |
| **Glam** | Sparkle Fairy | 40 shards | Fairy Shards earned +10% |
| **Darya** | Tide Fairy | 60 shards | Line-clear points +5% |

Each fairy is drawn pixel by pixel, with idle, sway, blink and happy frames. Your fairy bobs beside the board and lights up when a combo is running.

### Shards, missions and items

**Fairy Shards** are earned by playing: one for every 150 points, up to 12 a game, plus a bonus 3 the first time you clear a stage. Missions add more, along with power-ups.

<table>
  <tr>
    <td width="50%" align="center"><img src="docs/media/missions.png" alt="Missions screen with Daily, Weekly, Monthly and Achievement tabs, progress bars and claimable rewards" width="100%"></td>
    <td width="50%" align="center"><img src="docs/media/items.png" alt="Items screen listing power-ups and how many of each the player owns" width="100%"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Missions</b> · daily, weekly, monthly and lifetime</sub></td>
    <td align="center"><sub><b>Items</b> · power-ups and keepsakes</sub></td>
  </tr>
</table>

| Missions | Reset | For example |
|---|---|---|
| **Daily** | Every day, 00:00 UTC | Log in · Play 3 games · Finish the Daily Challenge |
| **Weekly** | Every Monday (ISO week) | Log in on 5 days · Clear 100 lines · Finish 3 Daily Challenges |
| **Monthly** | The 1st of each month | Log in on 15 days · Clear 10 stages · Score 50,000 in Endless |
| **Achievements** | Never | First bloom · Befriend every fairy · Play 100 games · Score 100,000 in Endless |

| Power-up | Effect |
|---|---|
| **Swap** | Trade the pieces in your tray for a fresh set |
| **Bomb** | Clear a 3×3 patch of the board |
| **Line Bomb** | Clear one full row or column of your choice |
| **Undo** | Take back your last placement |
| **Score Boost** | Earn 1.5× points for the whole game (switch it on before placing your first piece) |

### Six illustrated themes

<table>
  <tr>
    <td width="42%" align="center"><img src="docs/media/themes.gif" alt="A Daily Bloom board re-skinned mid-game from the pause menu through all six themes: Standard, Sakura, Fresh Green, Sea, Autumn and Snow" width="100%"></td>
    <td width="58%">

Every theme repaints the board and gives the pieces their own set of eight hand-drawn pixel tiles.

- **Standard**: glossy pink-and-black Y2K glam, with bows, gems and a disco ball
- **Sakura**: pastel blossoms and sweets, from macarons to boba tea
- **Fresh Green**: calm clovers, tulips, clouds and ribbons
- **Sea**: iridescent shells, pearls and jellyfish
- **Autumn**: pumpkins, falling leaves and bakery treats
- **Snow**: a cozy winter in icy blue, with warm cocoa

Themes can also be switched mid-game from the pause menu.

</td>
  </tr>
</table>

### Made for Reddit

- **A light feed card.** The inline view is a small entry point with a single animation; the full game loads only when the player taps in.
- **One shared clock.** Every reset happens at 00:00 UTC, so the whole community shares the same day, week and month.
- **Hello, u/you.** The garden greets each player by their Reddit username.
- **Never lose a run.** Games autosave to the server as you play. Close the post mid-game and the main menu offers **Continue Game**, picking up on exactly the same board.
- **Gentle on every player.** A Settings screen chooses the motion level: *Match device*, *Full sparkle* or *Calm*. Controls carry accessible labels, every piece can be placed by tapping instead of dragging, the keyboard can play the whole game, and <kbd>Esc</kbd> goes back a screen on desktop.
- **Quiet by default.** Pixel Bloom plays silently in this release. Sound effects are switched off, so the sound switch has no effect for now.

---

## Architecture

Pixel Bloom Daily is a Devvit Web app in three parts: two React entry points rendered inside the Reddit post, a Hono server running in Devvit's serverless Node environment, and Devvit's per-app Redis. The rules engine lives in `src/shared/` and is imported by both sides.

```
┌─ 1  THE REDDIT POST  ·  an iframe on Reddit ──────────────── src/client/ ─┐
│                                                                            │
│  Inline view    splash.html ──► welcome card                               │
│                 Haya walks in and waves  ·  "Tap to bloom"                 │
│                       │  requestExpandedMode('game')                       │
│                       ▼                                                    │
│  Expanded view  game.html ───► App: menu, modes, game, fairies,            │
│                 missions, items, themes                                    │
│                 PlayerProvider keeps one player snapshot for every screen  │
└──────────────────────────────────────┬─────────────────────────────────────┘
                                       │  fetch /api/*  (JSON)
                                       ▼
┌─ 2  DEVVIT SERVER  ·  Node serverless  ·  Hono ─────────────── src/server/ ─┐
│  player      load the garden, count today's log-in, themes, settings       │
│  fairies     equip, or spend shards to befriend                            │
│  missions    claim one, or claim everything ready in a list                │
│  game        start a session, sync its moves, spend items, finish          │
│  internal    create the game post (mod menu, and on app install)           │
└──────────────────────────────────────┬─────────────────────────────────────┘
                                       │  WATCH / MULTI  ·  HSETNX  ·  TTL per period
                                       ▼
┌─ 3  DEVVIT REDIS ─────────────────────────────────────────────────────────┐
│  pb:player:{userId}:profile                              profile (JSON)    │
│  pb:player:{userId}:session                              game in progress  │
│  pb:player:{userId}:results                              finished games    │
│  pb:player:{userId}:missions:{scope}:{period}:counters   metric → value    │
│                                              :claimed    missionId → time  │
│                                              :days       YYYY-MM-DD seen   │
└────────────────────────────────────────────────────────────────────────────┘

  src/shared/puzzle/   board, pieces, scoring, modes and sessions:
                       one deterministic engine used by both client and server
```

Decisions worth calling out:

- **Deterministic, replayable games.** The server issues each game's setup (mode, seed, fairy, stage); the client autosaves the ordered list of moves. Replaying the moves through the shared engine reproduces the exact game, which is how **Continue** restores a run and how the server scores a finished game itself instead of trusting the client.
- **Race-proof spending.** Profile changes run as a read-modify-write inside a Redis `WATCH`/`MULTI` transaction with retries, so two quick taps can never spend the same shards twice.
- **Claims that cannot double-pay.** A mission claim is recorded with `HSETNX` before its rewards are granted, and rolled back if granting fails.
- **Periods that clean up after themselves.** Mission keys carry their period in the name (`2026-12-03`, `2026-W49`, `2026-12` or `lifetime`) and expire once the period is over.
- **Defensive parsing, no casts.** Stored data is rebuilt field by field through type guards with safe defaults, and older saves are migrated so progress carries over.

---

## Getting started

### Prerequisites

- **Node.js 24.18 or later** (see `.nvmrc`)
- A **Reddit account** connected to the [Reddit Developer Platform](https://developers.reddit.com/)
- A **test subreddit you moderate**, set as `dev.subreddit` in `devvit.json`

### Run locally

```bash
npm install
npm run login        # connect the Devvit CLI to your Reddit account
npm run dev          # rebuild on every change and playtest live on your test subreddit
```

`npm run dev` starts a Devvit playtest session. Open your test subreddit, choose **Create a new post** from the moderator menu (a post is also created automatically when the app is installed), and the game loads right in the feed.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Playtest live on Reddit, rebuilding on every change |
| `npm run build` | Build the client and server bundles into `dist/` |
| `npm run test:types` | Type-check every project (`tsc --build`) |
| `npm run lint` | Lint `src/` and `tests/` with ESLint |
| `npm run test:unit` | Run unit tests (`tests/**/*.test.ts`) with Node's built-in test runner |
| `npm run deploy` | Type-check, lint and upload a new version of the app |
| `npm run launch` | Deploy, then publish the app for review |

CI runs the type check, lint, unit tests and build on every push and pull request to `main`.

### Refreshing the README media

Every image and GIF in `docs/media/` is recorded from the real game: the client is built on its own, served locally with a demo player, and driven in headless Chrome at 2× pixel density. The gameplay clip is a real Daily Bloom, planned move by move with the game's own engine. Requires Chrome, plus Python with Pillow and NumPy.

```bash
npx vite build --config tools/readme/vite.config.ts
npx rolldown tools/readme/capture.ts --format esm --platform node -o dist/readme-capture.mjs
node dist/readme-capture.mjs          # screenshots + raw frames (CAPTURE=menu,themes for just some scenes)
python tools/readme/encode.py         # frames -> crisp looping GIFs
```

### Repository layout

```
pixel-bloom-daily/
├── src/
│   ├── client/                     # Everything rendered inside the Reddit post
│   │   ├── splash.html / .tsx      # Inline view: the animated welcome card in the feed
│   │   ├── game.html / .tsx        # Expanded view: the full game
│   │   ├── welcome/                # Welcome card: Haya's pixel maps, palette, walk-and-wave sequence
│   │   ├── app/                    # App shell: navigator, PlayerProvider, API client, hooks
│   │   ├── screens/                # Main menu, modes, game, fairies, missions, items, themes
│   │   ├── game/                   # Board, tiles and piece rendering
│   │   ├── themes/                 # Six themes, each with eight hand-drawn tile sprites
│   │   ├── fairies/                # Fairy sprites and their idle / sway / blink / happy frames
│   │   ├── components/             # Shared UI: pixel buttons, layouts, fairy avatar
│   │   └── art/                    # Pixel icons, item art and mode scenes
│   ├── server/
│   │   ├── index.ts                # Hono app: /api and /internal routes
│   │   ├── routes/                 # Player and game API, menu items, forms, app-install trigger
│   │   └── core/                   # Redis access: profiles, game sessions, missions, post creation
│   └── shared/
│       ├── puzzle/                 # The rules engine: board, shapes, scoring, modes, sessions, seeded RNG
│       └── *.ts                    # Game data, missions, UTC time keys, API types
├── docs/media/                     # README screenshots and GIFs, recorded from the real game
├── docs/assets/                    # README border art
├── tools/                          # TypeScript project configs and the README capture tools
├── public/                         # Static files
├── .github/workflows/ci.yaml       # CI: type check, lint, unit tests, build
├── devvit.json                     # Devvit app config: entry points, menu items, triggers
└── vite.config.ts                  # Build config for the client and server bundles
```

---

## Disclaimer & acknowledgements

Pixel Bloom Daily is an independent game built for a hackathon on Reddit's Developer Platform. It is not made, sponsored or endorsed by Reddit, Inc. Reddit, Snoo and related marks are trademarks of Reddit, Inc. The game stores only what it needs to play: each player's profile, game sessions and mission progress, keyed by their Reddit user id inside the app's own Redis. All characters, artwork and pixel sprites, including the butterfly and rosebud border, are original work made for this project.

With thanks to:

- **[Reddit Developer Platform (Devvit)](https://developers.reddit.com/)**, which runs the game inside Reddit, and its React starter template, which this project began from (BSD-3-Clause)
- **[Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans)** by Stefie Justprince, served through [Fontsource](https://fontsource.org/) (SIL Open Font License)
- **[React](https://react.dev/)**, **[Vite](https://vite.dev/)**, **[Tailwind CSS](https://tailwindcss.com/)**, **[Hono](https://hono.dev/)** and **[TypeScript](https://www.typescriptlang.org/)**, the tools it is built with
- **[Reddit's Game of the Day Hackathon 2026](https://redditgameofday2026.devpost.com/)** — the event Pixel Bloom was built for.
- Every cozy daily puzzle that made a morning a little brighter

---

<div align="center">

<img src="docs/assets/divider.svg" alt="" width="100%">

## About the Creator

**Hijab Qaiser**

Founder · Game Designer · Pixel Artist & Full-Stack Developer

Pixel Bloom Daily was designed, drawn and built by Hijab Qaiser for Reddit's Game of the Day Hackathon 2026.

<p align="center">
✿ &nbsp; <i>"Little blocks."</i> &nbsp; ✿<br>
♥ &nbsp; <b>Lovely victories.</b> &nbsp; ♥
</p>

**Built with love for Reddit's Game of the Day Hackathon** 🌸

</div>
