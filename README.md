<div align="center">

<img src="docs/assets/banner.svg" alt="Pixel Bloom Daily animated banner: Haya, the Bloom Fairy, walks into the garden and waves. Little blocks. Lovely victories." width="100%">

**A cozy pixel block puzzle that lives inside a Reddit post.**

**Drop pieces, fill rows, and watch them bloom away, with a fairy friend at your side.**
**One shared puzzle a day for the whole of Reddit, plus stages, an endless mode and a garden to grow.**

<!-- TODO: replace the "coming soon" links below with the live Reddit post, the hackathon page and the demo video. -->
![Play on Reddit](https://img.shields.io/badge/▶_PLAY_ON_REDDIT-coming_soon-FF4500?style=for-the-badge&logo=reddit&logoColor=white)
![Reddit Game of the Day Hackathon](https://img.shields.io/badge/🌸_Reddit-Game_of_the_Day_Hackathon-F2789F?style=for-the-badge)
![Demo video](https://img.shields.io/badge/Demo_video-coming_soon-FF0000?style=for-the-badge&logo=youtube&logoColor=white)

![Devvit Web](https://img.shields.io/badge/Devvit_Web-0.15-FF4500?style=flat-square&logo=reddit&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Hono](https://img.shields.io/badge/Hono-E36002?style=flat-square&logo=hono&logoColor=white)
![Redis](https://img.shields.io/badge/Devvit_Redis-DC382D?style=flat-square&logo=redis&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js_24-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Pixel art](https://img.shields.io/badge/art-hand--made_pixels-B02D66?style=flat-square)

</div>

<!--
  TODO: drop a short screen recording of a real run here once it is captured, e.g.
  <p align="center"><img src="docs/assets/gameplay.gif" alt="Pixel Bloom gameplay" width="360"></p>
-->

---

## 🌸 Overview

### The idea

Most of Reddit is scrolled past in a second. A daily game is different: it gives people a reason to come back, a small shared moment ("did you get today's?"), and something to talk about in the comments. The best daily games are quick to start, calm to play and satisfying to finish, and they never ask the player to leave the place they already are.

### The game

Pixel Bloom Daily is a block puzzle that runs directly inside a Reddit post. Pieces drop onto an 8×8 garden board; complete a row or a column and it blooms away for points. Every day at 00:00 UTC a new **Daily Bloom** puzzle opens, and it is the same puzzle for every player on Reddit. Around that sits a small garden to grow: fairy companions to befriend, themes to try, items to collect and missions that reset daily, weekly and monthly.

Four principles shape the design:

- **Cozy, not stressful.** Soft pastels, hand-made pixel art and a cheerful companion. There are no timers in the core loop and no punishment for a slow, thoughtful move.
- **One day, one puzzle, one community.** The Daily Bloom is numbered from day one and shared by everyone, so every player is talking about the same board.
- **Fair, server-side progress.** Inventory, fairies and mission rewards live on the server. Claims are atomic, so a double tap can never grant a reward twice or spend the same shard twice.
- **Built for the feed.** The post shows a lightweight animated welcome card in the feed; the full game only loads once the player taps in.

---

## ▶️ Play

| | |
|---|---|
| **Play on Reddit** | <!-- TODO: link to the live post or subreddit --> _Link coming soon_ |
| **Demo video** | <!-- TODO: link to the demo video --> _Coming soon_ |
| **Platform** | Any Reddit client that supports interactive posts, on desktop and mobile |

1. Open the Pixel Bloom post. Haya, the Bloom Fairy, walks into the card and waves hello.
2. Tap **Tap to bloom** to open the full game.
3. Pick a mode, place your pieces, and come back tomorrow for the next Daily Bloom.

> Not logged in? You can still look around as a guest. Progress is only saved for logged-in Redditors.

---

## ✨ Features

### A day in the garden

```
  ┌────────────┐   ┌────────────┐   ┌────────────┐   ┌────────────┐   ┌────────────┐   ┌────────────┐
  │1  WELCOME  │──►│2  GARDEN   │──►│3  CHOOSE   │──►│4  BLOOM    │──►│5  CLAIM    │──►│6  GROW     │
  │            │   │            │   │    A MODE  │   │            │   │            │   │            │
  │Haya walks  │   │your fairy, │   │Daily,      │   │place pieces│   │finish      │   │befriend    │
  │into the    │   │shards and  │   │Stages or   │   │fill lines, │   │missions,   │   │fairies,    │
  │post and    │   │today's     │   │Endless     │   │chain combos│   │collect     │   │try themes, │
  │waves       │   │progress    │   │            │   │            │   │rewards     │   │stock items │
  └────────────┘   └────────────┘   └────────────┘   └────────────┘   └────────────┘   └────────────┘
```

### The core loop

<p align="center"><img src="docs/assets/core-loop.svg" alt="Animated board: a three-block piece slides from the tray into a gap, completes the row, and the row bursts into sparkles for +160 points" width="100%"></p>

Three pieces wait in the tray. Drop one anywhere it fits on the 8×8 board; fill a full row or column and it clears with a burst of sparkles. Clear lines back to back to build a combo, and keep the board open for as long as you can. When no remaining piece fits, the run is over.

### Three ways to play

<p align="center"><img src="docs/assets/modes.svg" alt="Three mode cards drawn in pixel art: Daily with a calendar heart and a sunny meadow, Stages with a winding path to a flag, Endless with a sleepy moon among the stars" width="100%"></p>

| Mode | What it is | What you are chasing |
|---|---|---|
| **Daily** | One shared puzzle per day, numbered from Daily Bloom #1 (1 December 2026) and reset at 00:00 UTC | Today's best score, and bragging rights in the comments |
| **Stages** | A path of 12 goal-based puzzles | Clearing every stage |
| **Endless** | A classic run that only ends when the board fills up | Your personal best |

### Fairy companions

<p align="center"><img src="docs/assets/fairies.svg" alt="Four animated fairy cards: Haya the Bloom Fairy, Kiro the Moonlit Ghost, Glam the Sparkle Fairy and Darya the Tide Fairy, each gently bobbing and blinking" width="100%"></p>

Every player starts with Haya. The others are befriended with **Fairy Shards** earned from missions, and the equipped fairy keeps you company on the board, each with a perk of their own.

| Fairy | Kind | To befriend | Perk |
|---|---|---|---|
| **Haya**, Bloom Fairy | Starter | Free | Score +3% |
| **Kiro**, Moonlit Ghost | Ghost | 20 shards | Combo Grace +1 |
| **Glam**, Sparkle Fairy | Glam | 40 shards | Shard drops +10% |
| **Darya**, Tide Fairy | Mermaid | 60 shards | Line clears +5% |

Fairies you have not met yet appear as soft lavender silhouettes, so you can see who is waiting without spoiling their colours. Every fairy has idle, sway, blink and happy frames, all drawn pixel by pixel.

### Missions and rewards

Missions measure only what really happened: progress moves when the server records a real event for the player, and nothing is simulated.

| List | Resets | Examples |
|---|---|---|
| **Daily** | Every day at 00:00 UTC | Log in · Play 3 games · Finish the Daily Challenge |
| **Weekly** | Every Monday (ISO week) | Log in on 5 days · Clear 100 lines · Finish 3 Daily Challenges |
| **Monthly** | On the 1st of the month | Log in on 15 days · Clear 10 stages · Score 50,000 in Endless |
| **Achievements** | Never | First bloom · Befriend every fairy · Play 100 games · Score 100,000 in Endless |

Rewards can be claimed one at a time or all at once with **Claim all**, and the main menu shows a badge whenever something is ready.

### Items and power-ups

| Item | Effect | Used |
|---|---|---|
| **Swap** | Trade your three upcoming pieces for a fresh set | In play |
| **Bomb** | Clear a 3×3 patch of the board | In play |
| **Line Bomb** | Clear one full row or column | In play |
| **Undo** | Take back your last placement | In play |
| **Score Boost** | Earn 1.5× points for the next game | Before a game |
| **Stamina +1 / +5** | Restore stamina hearts for Stages | Stages |
| **Fairy Shard** | Glittering keepsakes used to befriend new fairies | Fairies |

### Six themes

Repaint the garden to suit your mood: **Standard**, **Sakura**, **Fresh Green**, **Sea**, **Autumn** and **Snow**. Your choice is saved to your profile and follows you to every post.

### Made for Reddit

- **A light feed card.** The inline view is a small React entry point with one animation; the full game (`game.html`) loads only when the player taps in.
- **One shared clock.** Every reset happens at 00:00 UTC, so the whole community shares the same day, week and month.
- **Hello, u/you.** The garden greets each player by their Reddit username, and visitors who are not logged in can still look around as guests.
- **Gentle on every player.** All animation respects `prefers-reduced-motion`, controls carry accessible labels, and <kbd>Esc</kbd> goes back a screen on desktop.

---

## 🏗️ Architecture

Pixel Bloom Daily is a Devvit Web app with three parts: two React entry points rendered inside the Reddit post, a Hono server running in Devvit's serverless Node environment, and Devvit's per-app Redis for storage.

```
┌─ 1  THE REDDIT POST  ·  runs in an iframe on Reddit ──────── src/client/ ─┐
│                                                                            │
│  Inline view    splash.html ──► WelcomeScreen                              │
│                 Haya walks in and waves  ·  "Tap to bloom"                 │
│                        │  requestExpandedMode('game')                      │
│                        ▼                                                   │
│  Expanded view  game.html ───► App  (stack navigator, Esc goes back)       │
│                 MainMenu · Modes · Game · Fairies · Missions · Items ·     │
│                 Themes                                                     │
│                 PlayerProvider keeps one PlayerSnapshot for every screen   │
└──────────────────────────────────────┬─────────────────────────────────────┘
                                       │  fetch /api/*  ·  JSON  ·  { status, snapshot, message }
                                       ▼
┌─ 2  DEVVIT SERVER  ·  Node serverless  ·  Hono ─────────────── src/server/ ─┐
│  GET  /api/player              load the garden, count today's log-in       │
│  POST /api/player/theme        apply a theme                               │
│  POST /api/fairies/equip       equip a befriended fairy                    │
│  POST /api/fairies/unlock      spend shards to befriend a fairy            │
│  POST /api/missions/claim      claim one mission                           │
│  POST /api/missions/claim-all  claim everything ready in one list          │
│  /internal/menu · /internal/triggers   create the game post (mod menu,     │
│                                        and automatically on app install)   │
└──────────────────────────────────────┬─────────────────────────────────────┘
                                       │  WATCH / MULTI  ·  HSETNX  ·  TTL per period
                                       ▼
┌─ 3  DEVVIT REDIS ─────────────────────────────────────────────────────────┐
│  pb:player:{userId}:profile                              profile (JSON)    │
│  pb:player:{userId}:missions:{scope}:{period}:counters   metric → value    │
│                                              :claimed    missionId → time  │
│                                              :days       YYYY-MM-DD seen   │
└────────────────────────────────────────────────────────────────────────────┘

        src/shared/  ·  game data, mission rules, UTC period keys and type guards,
                        imported by both the client and the server
```

A few decisions worth calling out:

- **One snapshot, everywhere.** Every API call returns the player's complete `PlayerSnapshot` (profile, all four mission lists and today's Daily Bloom), so the client never has to merge partial updates.
- **Race-proof spending.** Profile changes run as a read-modify-write inside a Redis `WATCH`/`MULTI` transaction with retries, so two quick taps cannot double-spend shards.
- **Claims that cannot double-pay.** A claim is recorded with `HSETNX` before rewards are granted, and rolled back if granting fails.
- **Periods that clean up after themselves.** Mission keys carry their period in the name (`2026-12-03`, `2026-W49`, `2026-12` or `lifetime`) and expire on their own once the period is over.
- **Defensive parsing, no casts.** Stored data is rebuilt field by field through type guards and falls back to safe defaults, and fairy ids from earlier builds are migrated so saved progress carries over.

---

## 🧑‍💻 Getting Started

### Prerequisites

- **Node.js 24.18 or later** (see `.nvmrc`)
- A **Reddit account** connected to the [Reddit Developer Platform](https://developers.reddit.com/)
- A **test subreddit you moderate**, set under `dev.subreddit` in `devvit.json`

### Run locally

```bash
npm install
npm run login        # connect the Devvit CLI to your Reddit account
npm run dev          # build in watch mode and playtest live on your test subreddit
```

`npm run dev` starts a Devvit playtest session. Open your test subreddit, use the moderator menu item **Create a new post** (a post is also created automatically when the app is installed), and the game loads right in the feed.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Playtest live on Reddit, rebuilding on every change |
| `npm run build` | Build the client and server bundles into `dist/` |
| `npm run test:types` | Type-check every project (`tsc --build`) |
| `npm run lint` | Lint `src/` with ESLint |
| `npm run test:unit` | Run unit tests (`src/**/*.test.ts`) with Node's built-in test runner |
| `npm run deploy` | Type-check, lint and upload a new version of the app |
| `npm run launch` | Deploy, then publish the app for review |

CI runs the type check, lint, unit tests and build on every push and pull request to `main`.

### Regenerating the README art

Everything in `docs/assets/` is rendered from the game's own pixel data, so the README always matches what ships. After changing a sprite, palette or fairy:

```bash
npx rolldown tools/readme-art.ts --format esm --platform node -o dist/readme-art.mjs
node dist/readme-art.mjs
```

### Repository layout

```
pixel-bloom-daily/
├── src/
│   ├── client/                     # Everything rendered inside the Reddit post
│   │   ├── splash.html / .tsx      # Inline view: the animated welcome card in the feed
│   │   ├── game.html / .tsx        # Expanded view: the full game
│   │   ├── welcome/                # Welcome screen: Haya's pixel maps, palette, walk-and-wave sequence
│   │   ├── app/                    # App shell: navigator, PlayerProvider, API client, hooks
│   │   ├── screens/                # Main menu, modes, game, fairies, missions, items, themes
│   │   ├── components/             # Shared UI: pixel buttons, layouts, fairy avatar
│   │   ├── fairies/                # Fairy sprites and their idle / sway / blink / happy frames
│   │   └── art/                    # Pixel icons, item art and mode scenes
│   ├── server/
│   │   ├── index.ts                # Hono app: /api and /internal routes
│   │   ├── routes/                 # Player API, menu items, forms, app-install trigger
│   │   └── core/                   # Redis access: profiles, missions, post creation
│   └── shared/                     # Game data, mission rules, UTC time keys, API types
├── docs/assets/                    # README artwork (animated SVGs)
├── tools/                          # TypeScript project configs and the README art generator
├── public/                         # Static files
├── .github/workflows/ci.yaml       # CI: type check, lint, unit tests, build
├── devvit.json                     # Devvit app config: entry points, menu items, triggers
└── vite.config.ts                  # Build config for the client and server bundles
```

---

## ⚖️ Disclaimer & Acknowledgements

Pixel Bloom Daily is an independent game built for a hackathon on Reddit's Developer Platform. It is not made, sponsored or endorsed by Reddit, Inc. Reddit, Snoo and related marks are trademarks of Reddit, Inc. The game stores only what it needs to play: each player's profile and mission progress, keyed by their Reddit user id inside the app's own Redis. All characters, artwork and pixel sprites are original work made for this project.

<!-- TODO: add the source of the butterfly and rosebud bead-chart border if it was adapted from someone else's pattern. -->

With thanks to:

- **[Reddit Developer Platform (Devvit)](https://developers.reddit.com/)**, which runs the game inside Reddit, and its React starter template, which this project began from (BSD-3-Clause)
- **[Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans)** by Stefie Justprince, served through [Fontsource](https://fontsource.org/) (SIL Open Font License)
- **[React](https://react.dev/)**, **[Vite](https://vite.dev/)**, **[Tailwind CSS](https://tailwindcss.com/)**, **[Hono](https://hono.dev/)** and **[TypeScript](https://www.typescriptlang.org/)**, the tools it is built with
- <!-- TODO: hackathon name and link --> **Reddit's Game of the Day Hackathon**, the event this was built for
- Every cozy daily puzzle that made a morning a little brighter

---

<div align="center">

<img src="docs/assets/divider.svg" alt="" width="100%">

### 🌸 Team Pixel Bloom

| Role | Name |
|:---:|:---:|
| Founder · Game Designer, Pixel Artist & Full-Stack Developer | **Hijab Qaiser** |
<!-- New team members: add a row above this comment, e.g. | Role | **Name** | -->

<p align="center">
✿ &nbsp; <i>"Little blocks."</i> &nbsp; ✿<br>
♥ &nbsp; <b>Lovely victories.</b> &nbsp; ♥
</p>

**Built with love for Reddit's Game of the Day Hackathon** 🌸

</div>
