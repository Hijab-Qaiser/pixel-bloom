# Pixel Bloom Daily 🌸

**Little blocks. Lovely victories.**

A cozy pixel block puzzle that blooms inside Reddit, every day. Drop pieces onto an 8×8 garden, fill a row or a column, and watch it bloom away, with a fairy friend at your side and a fresh Daily Bloom shared by every Redditor.

- **Play on Reddit:** [r/pixel_bloom_daily_dev](https://www.reddit.com/r/pixel_bloom_daily_dev/)
- **Watch the demo:** [Pixel Bloom on YouTube](https://youtu.be/Zs9mr9yHEu4)
- **Reddit Developer Platform:** [Pixel Bloom Daily on Devvit](https://developers.reddit.com/apps/pixel-bloom-daily)
- **Source code:** [Hijab-Qaiser/pixel-bloom on GitHub](https://github.com/Hijab-Qaiser/pixel-bloom)
- **Screenshots and GIFs:** [Illustrated README on GitHub](https://github.com/Hijab-Qaiser/pixel-bloom/blob/main/docs/README-github.md)

---

## How to play

1. Open Pixel Bloom on Reddit. Haya, the Bloom Fairy, walks into the card and waves hello.
2. Tap **Tap to bloom** to launch the game.
3. Choose a mode: **Daily Bloom**, **Stages** or **Endless**.
4. Drag a piece onto the 8×8 board, or tap a piece and then tap where it should go.
5. Complete rows and columns to earn points and build combos.
6. Complete missions, earn rewards and unlock fairy companions.
7. Return every day for a fresh Daily Bloom challenge.

Pixel Bloom works on Reddit on desktop and mobile. Visitors who are not logged in can look around as guests; scores, rewards and progress are saved for logged-in Redditors.

### Scoring

- Every block you place scores 1 point.
- Clearing lines scores **20 × lines²**, so clearing several at once is worth far more.
- Clear lines on consecutive turns to grow your combo multiplier, up to **×8**. A combo survives up to three placements without a clear, so there is time to set up the next one.
- When all three pieces in the tray are used, a new set is dealt. The run ends when no remaining piece fits anywhere on the board.

---

## Why Pixel Bloom

A daily game gives people a reason to come back, a small shared moment (*"did you get today's?"*) and something to talk about in the comments. Pixel Bloom is built around four ideas:

- **Cozy, never stressful.** Soft pastels, hand-drawn pixel art and a cheerful companion. There is no timer, and a slow, thoughtful move is never punished.
- **One day, one puzzle, one community.** Every player gets the same Daily Bloom board, so scores can be compared in the comments.
- **Fair by design.** The server replays each game's moves to check the final score rather than trusting it.
- **Light in the feed.** The post shows a small animated welcome card; the full game only loads once you tap in.

---

## Three ways to play

- **Daily Bloom:** one puzzle a day, the same for every player. Numbered from Daily Bloom #1 (1 December 2026), with a new one at 00:00 UTC. Chase today's best score.
- **Stages:** twelve goal-based puzzles. Goals rise from 150 to 1,250 points, and each stage starts with more blocks already in the garden (from 4 up to 24).
- **Endless:** a fresh random game every time, played until the board fills up. Chase your personal best.

Daily Bloom and Endless are always free to play. Each Stages attempt uses one of **five stamina hearts**; a heart comes back every 30 minutes, or right away with a Stamina item.

---

## Fairy companions

Every player starts with Haya. The other fairies are befriended with **Fairy Shards**, and the fairy you equip gives a perk for the whole game. Fairies you have not met yet appear as soft lavender silhouettes.

- **Haya, the Bloom Fairy** (starter): +3% to every point scored
- **Kiro, the Moonlit Ghost** (20 shards): a combo survives one extra placement without a clear
- **Glam, the Sparkle Fairy** (40 shards): +10% Fairy Shards earned
- **Darya, the Tide Fairy** (60 shards): +5% to line-clear points

Each fairy is drawn pixel by pixel, with idle, sway, blink and happy animations. Your fairy floats beside the board and lights up when a combo is running.

---

## Rewards, missions and power-ups

You earn one **Fairy Shard** for every 150 points, up to 12 a game, plus a bonus of 3 the first time you clear a stage. Missions give more shards and power-ups.

**Missions**

- **Daily** (new every day): log in, play 3 games, finish the Daily Challenge
- **Weekly** (new every Monday): log in on 5 days, clear 100 lines, finish 3 Daily Challenges
- **Monthly** (new on the 1st): log in on 15 days, clear 10 stages, score 50,000 in Endless
- **Achievements** (lifetime): first bloom, befriend every fairy, play 100 games, score 100,000 in Endless

**Power-ups**

- **Swap:** trade the pieces in your tray for a fresh set
- **Bomb:** clear a 3×3 patch of the board
- **Line Bomb:** clear one full row or column of your choice
- **Undo:** take back your last placement
- **Score Boost:** earn 1.5× points for the whole game (switch it on before placing your first piece)
- **Stamina +1 and Stamina +5:** restore hearts for Stages

---

## Six illustrated themes

Each theme repaints the board and gives the pieces their own set of eight hand-drawn pixel tiles. You can switch themes from the menu or mid-game from the pause menu.

- **Standard:** glossy pink-and-black Y2K glam, with bows, gems and a disco ball
- **Sakura:** pastel blossoms and sweets, from macarons to boba tea
- **Fresh Green:** calm clovers, tulips, clouds and ribbons
- **Sea:** iridescent shells, pearls and jellyfish
- **Autumn:** pumpkins, falling leaves and bakery treats
- **Snow:** a cozy winter in icy blue, with warm cocoa

---

## Made for Reddit

- **One shared clock.** Every daily, weekly and monthly reset happens at 00:00 UTC, so the whole community shares the same day.
- **Hello, u/you.** The garden greets each player by their Reddit username.
- **Never lose a run.** Games save as you play. Close the post mid-game and the main menu offers **Continue Game**, picking up on exactly the same board.
- **Gentle on every player.** Settings let you choose the motion level: *Match device*, *Full sparkle* or *Calm*. Every piece can be placed by tapping instead of dragging, the whole game can be played with a keyboard, and Esc goes back a screen on desktop.
- **Quiet by default.** Pixel Bloom plays silently in this release. Sound effects are switched off, so the sound switch has no effect for now.

---

## How it is built

Pixel Bloom Daily runs entirely on Reddit's Developer Platform, in three parts:

1. **The game in the post.** A small welcome card appears in the feed. Tapping in opens the full game: menu, modes, fairies, missions, items and themes.
2. **The game server.** It loads each player's garden, handles fairies, missions and items, and checks every finished game by replaying its moves.
3. **Storage.** Each player's profile, game in progress and mission progress are kept in the app's own Redis, keyed by their Reddit user id.

The puzzle rules (board, pieces, scoring and modes) are shared by the game and the server, so both always agree on the result. Spending shards and claiming mission rewards are protected so that a quick double tap can never count twice, and old mission progress clears itself once its day, week or month is over.

**Technology:** Devvit Web, React 19, TypeScript, Vite, Tailwind CSS 4, Hono, Devvit Redis and Node.js 24.

### For developers

You need Node.js 24.18 or later, a Reddit account connected to the [Reddit Developer Platform](https://developers.reddit.com/), and a test subreddit you moderate (set as `dev.subreddit` in `devvit.json`).

```bash
npm install
npm run login        # connect the Devvit CLI to your Reddit account
npm run dev          # playtest live on your test subreddit
```

The [illustrated README on GitHub](https://github.com/Hijab-Qaiser/pixel-bloom/blob/main/docs/README-github.md) covers the full architecture, the repository layout and every script.

---

## About the Creator

**Hijab Qaiser**

Founder · Game Designer · Pixel Artist & Full-Stack Developer

Pixel Bloom Daily was designed, drawn and built by Hijab Qaiser for Reddit's Game of the Day Hackathon 2026.

---

## Disclaimer and acknowledgements

Pixel Bloom Daily is an independent game built for a hackathon on Reddit's Developer Platform. It is not made, sponsored or endorsed by Reddit, Inc. Reddit, Snoo and related marks are trademarks of Reddit, Inc.

The game stores only what it needs to play: each player's profile, game sessions and mission progress, keyed by their Reddit user id inside the app's own Redis. All characters, artwork and pixel sprites are original work made for this project.

With thanks to:

- [Reddit Developer Platform (Devvit)](https://developers.reddit.com/), which runs the game inside Reddit, and its React starter template, which this project began from (BSD-3-Clause)
- [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) by Stefie Justprince, served through [Fontsource](https://fontsource.org/) (SIL Open Font License)
- [React](https://react.dev/), [Vite](https://vite.dev/), [Tailwind CSS](https://tailwindcss.com/), [Hono](https://hono.dev/) and [TypeScript](https://www.typescriptlang.org/), the tools it is built with
- [Reddit's Game of the Day Hackathon 2026](https://redditgameofday2026.devpost.com/), the event Pixel Bloom was built for
- Every cozy daily puzzle that made a morning a little brighter

Built with love for Reddit's Game of the Day Hackathon 2026.
