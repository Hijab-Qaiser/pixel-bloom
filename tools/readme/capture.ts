/**
 * Records the README media from the real game: it serves the built client
 * (dist/client) with a demo player, drives headless Chrome at 2x pixel density,
 * and writes PNG screenshots plus raw frames for the animated GIFs.
 *
 * Run it through `tools/readme/capture.sh`, which builds, captures and encodes.
 */
import { spawn } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import type { MissionScope } from '../../src/shared/game';
import {
  buildDailyInfo,
  buildMissionScopes,
  defaultProfile,
  isThemeId,
  type PlayerSnapshot,
  type ScopeProgress,
} from '../../src/shared/player';
import { BOARD_SIZE, canPlace } from '../../src/shared/puzzle/board';
import { gameReducer, type GameState } from '../../src/shared/puzzle/game';
import { dailySeed } from '../../src/shared/puzzle/modes';
import {
  createSessionGame,
  emptyPowerCounts,
  type SessionSetup,
} from '../../src/shared/puzzle/session';
import type { GameSession } from '../../src/shared/api';
import { getShape } from '../../src/shared/puzzle/shapes';

const ROOT = process.cwd();
const CLIENT_DIR = join(ROOT, 'dist', 'readme-client');
const OUT_DIR = join(ROOT, 'docs', 'media');
const FRAMES_DIR = join(ROOT, 'dist', 'readme-frames');
const PORT = 5199;
const DEBUG_PORT = 9333;
const SCALE = 2;
/** Trays of three pieces played in the gameplay clip. */
const TRAYS = Number(process.env.TRAYS ?? 4);

const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

// ---------- demo player ----------

const now = new Date();

const demoSnapshot = (): PlayerSnapshot => {
  const profile = defaultProfile();
  profile.unlockedFairies = ['haya', 'kiro', 'darya'];
  profile.equippedFairy = 'haya';
  profile.themesTried = ['sakura', 'sea'];
  profile.inventory = {
    swap: 3,
    bomb: 2,
    lineBomb: 2,
    undo: 4,
    scoreBoost: 1,
    staminaOne: 2,
    staminaFive: 1,
    fairyShard: 34,
  };
  profile.records = { endlessBest: 6480, stagesCleared: 4, dailyBest: null };
  const progress: Record<MissionScope, ScopeProgress> = {
    achievements: {
      counters: {
        loginDays: 6,
        gamesPlayed: 41,
        linesCleared: 212,
        stagesCleared: 4,
        endlessBestScore: 6480,
      },
      claimed: new Set(['ach-first-bloom', 'ach-new-friend']),
    },
    daily: {
      counters: { loginDays: 1, gamesPlayed: 3 },
      claimed: new Set(['daily-login', 'daily-play-1']),
    },
    weekly: {
      counters: {
        loginDays: 4,
        gamesPlayed: 14,
        linesCleared: 63,
        dailyChallengesCompleted: 2,
      },
      claimed: new Set(),
    },
    monthly: {
      counters: { loginDays: 4, stagesCleared: 4, endlessBestScore: 6480 },
      claimed: new Set(),
    },
  };
  return {
    username: 'pixel_gardener',
    isGuest: false,
    profile,
    missions: buildMissionScopes(profile, progress, now),
    daily: buildDailyInfo(now),
    savedGame: null,
    serverTime: now.toISOString(),
  };
};

/** The Daily the real server would issue today: its seed comes from the date. */
const dailySetup = (): SessionSetup => {
  const dateKey = buildDailyInfo(now).dateKey;
  return {
    mode: 'daily',
    fairy: 'haya',
    seed: dailySeed(dateKey),
    stage: null,
    dateKey,
  };
};

const demoSession = (): GameSession => ({
  sessionId: 'readme-demo',
  setup: dailySetup(),
  actions: [],
  spent: emptyPowerCounts(),
  themeId: 'standard',
});

// ---------- static server ----------

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.map': 'application/json',
};

/** Just enough of the game API for a demo run; everything else politely fails. */
const apiReply = (
  path: string,
  body: string,
  snapshot: PlayerSnapshot
): object => {
  switch (path) {
    case '/api/player':
      return { status: 'ok', snapshot };
    case '/api/player/theme': {
      // Theme switches stick for the rest of the scene.
      const request: unknown = body ? JSON.parse(body) : {};
      if (typeof request === 'object' && request !== null && 'themeId' in request && isThemeId(request.themeId)) {
        snapshot.profile.themeId = request.themeId;
      }
      return { status: 'ok', snapshot };
    }
    case '/api/game/start':
      return { status: 'ok', snapshot, session: demoSession() };
    case '/api/game/sync': {
      const request: unknown = body ? JSON.parse(body) : {};
      const from =
        typeof request === 'object' &&
        request !== null &&
        'from' in request &&
        typeof request.from === 'number'
          ? request.from
          : 0;
      const actions =
        typeof request === 'object' &&
        request !== null &&
        'actions' in request &&
        Array.isArray(request.actions)
          ? request.actions.length
          : 0;
      return { status: 'ok', synced: from + actions };
    }
    default:
      return { status: 'error', message: 'Demo mode' };
  }
};

const startServer = (snapshot: PlayerSnapshot) =>
  new Promise<() => void>((resolve) => {
    const server = createServer((req, res) => {
      const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
      if (url.pathname.startsWith('/api/')) {
        let body = '';
        req.on('data', (chunk) => (body += String(chunk)));
        req.on('end', () => {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(apiReply(url.pathname, body, snapshot)));
        });
        return;
      }
      const file = normalize(join(CLIENT_DIR, url.pathname));
      if (!file.startsWith(CLIENT_DIR) || !existsSync(file)) {
        res.writeHead(404);
        res.end();
        return;
      }
      res.writeHead(200, {
        'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
      });
      res.end(readFileSync(file));
    });
    server.listen(PORT, () => resolve(() => server.close()));
  });

// ---------- Chrome DevTools Protocol ----------

const CHROME_PATHS = [
  process.env.CHROME_PATH ?? '',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];

type Point = { x: number; y: number };

const isPoint = (value: unknown): value is Point =>
  typeof value === 'object' &&
  value !== null &&
  'x' in value &&
  'y' in value &&
  typeof value.x === 'number' &&
  typeof value.y === 'number';

type Pending = {
  resolve: (value: Record<string, unknown>) => void;
  reject: (error: Error) => void;
};

class Browser {
  private nextId = 0;
  private pending = new Map<number, Pending>();
  private session = '';
  /** Screenshot in flight, and whether a tap is in progress: the two never overlap,
   *  or the game can read a tap as a tiny drag and drop the piece in the wrong place. */
  private shooting: Promise<unknown> | null = null;
  private tapping = false;
  private listeners = new Map<string, (() => void)[]>();

  /** Resolves the next time Chrome emits `method`. */
  once(method: string): Promise<void> {
    return new Promise((resolve) =>
      this.listeners.set(method, [
        ...(this.listeners.get(method) ?? []),
        resolve,
      ])
    );
  }

  private constructor(private ws: WebSocket) {
    ws.addEventListener('message', (event) => {
      const message: {
        id?: number;
        method?: string;
        result?: Record<string, unknown>;
        error?: { message: string };
      } = JSON.parse(String(event.data));
      if (message.method) {
        const waiters = this.listeners.get(message.method) ?? [];
        this.listeners.delete(message.method);
        for (const resolve of waiters) resolve();
      }
      if (message.id === undefined) return;
      const waiting = this.pending.get(message.id);
      if (!waiting) return;
      this.pending.delete(message.id);
      if (message.error) waiting.reject(new Error(message.error.message));
      else waiting.resolve(message.result ?? {});
    });
  }

  static async launch(): Promise<{ browser: Browser; close: () => void }> {
    const chrome = CHROME_PATHS.find((path) => path && existsSync(path));
    if (!chrome) throw new Error('Chrome not found. Set CHROME_PATH.');
    const profileDir = join(tmpdir(), `pixel-bloom-capture-${Date.now()}`);
    const child = spawn(
      chrome,
      [
        '--headless=new',
        `--remote-debugging-port=${DEBUG_PORT}`,
        `--user-data-dir=${profileDir}`,
        '--hide-scrollbars',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        '--font-render-hinting=none',
        // Keep the page rendering at full speed; throttled frames stall screenshots.
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding',
        'about:blank',
      ],
      { stdio: 'ignore' }
    );
    let endpoint = '';
    for (let attempt = 0; attempt < 100 && !endpoint; attempt += 1) {
      await sleep(200);
      try {
        const info: { webSocketDebuggerUrl: string } = await (
          await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/version`)
        ).json();
        endpoint = info.webSocketDebuggerUrl;
      } catch {
        // Chrome is still starting.
      }
    }
    if (!endpoint) throw new Error('Chrome did not start');
    const ws = new WebSocket(endpoint);
    await new Promise((resolve) =>
      ws.addEventListener('open', resolve, { once: true })
    );
    const browser = new Browser(ws);
    // Use the window Chrome opened: background tabs never paint, so screenshots would hang.
    const { targetInfos } = await browser.raw('Target.getTargets');
    const page = Array.isArray(targetInfos)
      ? targetInfos.find(
          (info) =>
            typeof info === 'object' &&
            info !== null &&
            'type' in info &&
            info.type === 'page'
        )
      : undefined;
    const targetId =
      typeof page === 'object' && page !== null && 'targetId' in page
        ? page.targetId
        : undefined;
    if (typeof targetId !== 'string')
      throw new Error('No page target in Chrome');
    await browser.raw('Target.activateTarget', { targetId });
    const { sessionId } = await browser.raw('Target.attachToTarget', {
      targetId,
      flatten: true,
    });
    browser.session = String(sessionId);
    await browser.send('Page.enable');
    await browser.send('Runtime.enable');
    return {
      browser,
      close: () => {
        ws.close();
        child.kill();
        setTimeout(() => {
          try {
            rmSync(profileDir, { recursive: true, force: true });
          } catch {
            // Chrome may still hold the profile for a moment; it lives in the temp folder anyway.
          }
        }, 1500);
      },
    };
  }

  private raw(
    method: string,
    params: object = {},
    sessionId?: string,
    timeoutMs = 15_000
  ): Promise<Record<string, unknown>> {
    const id = ++this.nextId;
    this.ws.send(
      JSON.stringify(
        sessionId ? { id, method, params, sessionId } : { id, method, params }
      )
    );
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(
          new Error(
            `Chrome did not answer ${method} within ${timeoutMs / 1000}s`
          )
        );
      }, timeoutMs);
      this.pending.set(id, {
        resolve: (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        reject: (error) => {
          clearTimeout(timer);
          reject(error);
        },
      });
    });
  }

  send(method: string, params: object = {}, timeoutMs?: number) {
    return this.raw(method, params, this.session, timeoutMs);
  }

  async viewport(width: number, height: number) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: SCALE,
      mobile: false,
    });
  }

  async open(page: string) {
    await this.send('Page.navigate', {
      url: `http://localhost:${PORT}/${page}`,
    });
    await this.waitFor(
      'document.readyState === "complete" && document.fonts.status === "loaded"'
    );
  }

  /** Runs an expression in the page and returns its JSON value, unchecked. */
  async evaluate(expression: string): Promise<unknown> {
    const response = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    const result = response.result;
    if (typeof result !== 'object' || result === null || !('value' in result)) {
      throw new Error(
        `Evaluation failed: ${expression}\n${JSON.stringify(response)}`
      );
    }
    return result.value;
  }

  async waitFor(condition: string, timeoutMs = 10_000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (
        (await this.evaluate(`Boolean(${condition})`).catch(() => false)) ===
        true
      )
        return;
      await sleep(100);
    }
    throw new Error(`Timed out waiting for: ${condition}`);
  }

  async screenshot(): Promise<Buffer> {
    while (this.tapping) await sleep(10);
    const request = this.send(
      'Page.captureScreenshot',
      { format: 'png', optimizeForSpeed: true },
      4000
    );
    this.shooting = request;
    try {
      const { data } = await request;
      return Buffer.from(String(data), 'base64');
    } finally {
      this.shooting = null;
    }
  }

  /** Real mouse press and release at the centre of the matching element. */
  async tap(selector: string, index = 0) {
    const point = await this.evaluate(`(() => {
      const el = document.querySelectorAll(${JSON.stringify(selector)})[${index}];
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    })()`);
    if (!isPoint(point))
      throw new Error(`No element for ${selector}[${index}]`);
    const base = {
      x: point.x,
      y: point.y,
      button: 'left',
      clickCount: 1,
      pointerType: 'mouse',
    };
    this.tapping = true;
    try {
      if (this.shooting) await this.shooting.catch(() => undefined);
      await this.send('Input.dispatchMouseEvent', {
        type: 'mouseMoved',
        x: point.x,
        y: point.y,
      });
      await this.send('Input.dispatchMouseEvent', {
        type: 'mousePressed',
        ...base,
      });
      await sleep(60);
      await this.send('Input.dispatchMouseEvent', {
        type: 'mouseReleased',
        ...base,
      });
    } finally {
      this.tapping = false;
    }
  }

  /** Clicks the first button whose visible text contains `text`. */
  async clickText(text: string) {
    const ok = await this.evaluate(`(() => {
      const el = [...document.querySelectorAll('button')].find((b) => b.innerText.includes(${JSON.stringify(text)}));
      if (!el) return false;
      el.click();
      return true;
    })()`);
    if (ok !== true) throw new Error(`No button with text "${text}"`);
    await sleep(700);
  }
}

// ---------- recording ----------

type Frame = { file: string; ms: number };

/** How the scripted actions wait: real milliseconds, or virtual ones while recording. */
type Clock = { wait: (ms: number) => Promise<void> };

const framesDir = (name: string) => {
  const dir = join(FRAMES_DIR, name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  return dir;
};

const saveFrames = (
  dir: string,
  name: string,
  frames: Frame[],
  seconds: number
) => {
  writeFileSync(join(dir, 'frames.json'), JSON.stringify(frames));
  console.log(
    `recorded ${name}: ${frames.length} frames, ${seconds.toFixed(1)}s`
  );
};

/** Real-time recording: screenshots as fast as Chrome produces them. */
const record = async (
  browser: Browser,
  name: string,
  act: () => Promise<void>
) => {
  const dir = framesDir(name);
  const frames: Frame[] = [];
  let recording = true;
  const start = Date.now();
  const loop = (async () => {
    let last = start;
    while (recording) {
      // A stalled frame is skipped rather than ending the whole recording.
      const png = await browser.screenshot().catch(() => null);
      if (!png) continue;
      const at = Date.now();
      const file = join(dir, `${String(frames.length).padStart(4, '0')}.png`);
      writeFileSync(file, png);
      const previous = frames[frames.length - 1];
      if (previous) previous.ms = at - last;
      frames.push({ file, ms: 100 });
      last = at;
    }
  })();
  await act();
  recording = false;
  await loop;
  saveFrames(dir, name, frames, (Date.now() - start) / 1000);
};

const FRAME_MS = 80;

/**
 * Virtual-time recording: page time is paused and advanced exactly FRAME_MS
 * between screenshots, so animations play back smoothly however slow capture is.
 * It leaves the page paused, so it must be the last thing done on that page.
 */
const recordVirtual = async (
  browser: Browser,
  name: string,
  act: (clock: Clock) => Promise<void>
) => {
  const dir = framesDir(name);
  const frames: Frame[] = [];
  /** A paused page sometimes has no frame ready; nudge time by one display frame and ask again. */
  const shoot = async (): Promise<Buffer> => {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const png = await browser.screenshot().catch(() => null);
      if (png) return png;
      if (process.env.CAPTURE_DEBUG) console.log(`frame ${frames.length}: screenshot stalled, nudging the clock`);
      const expired = browser.once('Emulation.virtualTimeBudgetExpired');
      await browser.send('Emulation.setVirtualTimePolicy', { policy: 'advance', budget: 16 });
      await expired;
    }
    return browser.screenshot();
  };
  const capture = async () => {
    const file = join(dir, `${String(frames.length).padStart(4, '0')}.png`);
    writeFileSync(file, await shoot());
    frames.push({ file, ms: FRAME_MS });
  };
  // Make sure the page is painting before time stops, then let one frame run.
  await browser.screenshot();
  await browser.send('Emulation.setVirtualTimePolicy', { policy: 'pause' });
  const settled = browser.once('Emulation.virtualTimeBudgetExpired');
  await browser.send('Emulation.setVirtualTimePolicy', { policy: 'advance', budget: FRAME_MS });
  await settled;
  if (process.env.CAPTURE_DEBUG) console.log(`${name}: clock paused`);
  await capture();
  const clock: Clock = {
    wait: async (ms) => {
      for (let elapsed = 0; elapsed < ms; elapsed += FRAME_MS) {
        const expired = browser.once('Emulation.virtualTimeBudgetExpired');
        await browser.send('Emulation.setVirtualTimePolicy', {
          policy: 'advance',
          budget: FRAME_MS,
        });
        await expired;
        await capture();
      }
    },
  };
  await act(clock);
  saveFrames(dir, name, frames, (frames.length * FRAME_MS) / 1000);
};

const still = async (browser: Browser, name: string) => {
  writeFileSync(join(OUT_DIR, `${name}.png`), await browser.screenshot());
  console.log(`saved docs/media/${name}.png`);
};

// ---------- planning a real Daily game ----------

type Move = { slot: number; row: number; col: number };

/** Rewards nearly-full rows and columns, which set up the next clears. */
const potential = (state: GameState) => {
  let total = 0;
  for (let i = 0; i < BOARD_SIZE; i += 1) {
    let row = 0;
    let col = 0;
    for (let j = 0; j < BOARD_SIZE; j += 1) {
      if (state.board[i * BOARD_SIZE + j] !== 0) row += 1;
      if (state.board[j * BOARD_SIZE + i] !== 0) col += 1;
    }
    total += row * row + col * col;
  }
  return total;
};

/** Best order and spots for the current tray: most lines first, then the best set-up for the next clears. */
const planTray = (state: GameState): Move[] => {
  // A mutable holder rather than `let best = null`, so TypeScript keeps its type inside the closure.
  const best: { moves: Move[]; value: number } = {
    moves: [],
    value: Number.NEGATIVE_INFINITY,
  };
  const search = (current: GameState, moves: Move[]) => {
    const open = current.tray
      .map((piece, slot) => (piece ? slot : -1))
      .filter((slot) => slot >= 0);
    const done =
      open.length === 0 || current.status !== 'playing' || moves.length === 3;
    if (done && moves.length > 0) {
      const alive = current.status === 'playing' ? 0 : -1_000_000;
      const value =
        alive +
        (current.linesCleared - state.linesCleared) * 10_000 +
        potential(current);
      if (value > best.value) {
        best.moves = moves;
        best.value = value;
      }
      return;
    }
    for (const slot of open) {
      const piece = current.tray[slot];
      if (!piece) continue;
      const shape = getShape(piece.shapeId);
      for (let row = 0; row < BOARD_SIZE; row += 1) {
        for (let col = 0; col < BOARD_SIZE; col += 1) {
          if (!canPlace(current.board, shape, row, col)) continue;
          search(gameReducer(current, { type: 'place', slot, row, col }), [
            ...moves,
            { slot, row, col },
          ]);
        }
      }
    }
  };
  search(state, []);
  return best.moves;
};

const playDaily = async (browser: Browser, trays: number, clock: Clock) => {
  let state = createSessionGame(dailySetup());
  for (let round = 0; round < trays && state.status === 'playing'; round += 1) {
    for (const move of planTray(state)) {
      const piece = state.tray[move.slot];
      if (!piece) continue;
      const shape = getShape(piece.shapeId);
      // A tap on the board centres the piece on that cell (see GameScreen onCellTap).
      const row = move.row + Math.floor((shape.rows - 1) / 2);
      const col = move.col + Math.floor((shape.cols - 1) / 2);
      await browser.tap('.pb-tray .pb-slot', move.slot);
      await clock.wait(480);
      await browser.tap('.pb-board .pb-cell', row * BOARD_SIZE + col);
      const lines = state.linesCleared;
      state = gameReducer(state, { type: 'place', ...move });
      // Linger on clears so the sparkle burst and score pop play out in full.
      await clock.wait(state.linesCleared > lines ? 1500 : 560);
      if (process.env.CAPTURE_DEBUG) {
        const shown = await browser.evaluate(
          `document.querySelector('.pb-score')?.textContent`
        );
        console.log(
          `move slot ${move.slot} -> ${move.row},${move.col} | score ${String(shown)} (plan ${state.score})`
        );
      }
    }
  }
  const shown = String(
    await browser.evaluate(
      `document.querySelector('.pb-score')?.textContent ?? ''`
    )
  );
  console.log(
    `daily demo: planned score ${state.score}, on screen ${shown}, lines ${state.linesCleared}`
  );
};

// ---------- run ----------

/**
 * Each scene runs in its own browser and demo server, so one scene's state
 * (a theme switch, a paused virtual clock) never leaks into the next.
 * `CAPTURE=menu,themes` records just those; no CAPTURE records everything.
 */
type Scene = 'welcome' | 'menu' | 'fairies' | 'stills' | 'themes' | 'gameplay';
const SCENES: readonly Scene[] = ['welcome', 'menu', 'fairies', 'stills', 'themes', 'gameplay'];

const isScene = (value: string): value is Scene => SCENES.some((scene) => scene === value);

const realClock: Clock = { wait: sleep };

const home = async (browser: Browser) => {
  await browser.open('game.html');
  await browser.waitFor(`document.body.innerText.includes('pixel_gardener')`);
  await sleep(900);
};

const startDaily = async (browser: Browser) => {
  await home(browser);
  await browser.tap('.pb-daily');
  await browser.waitFor(`document.querySelector('.pb-board')`);
  await sleep(900);
};

const runScene = async (scene: Scene) => {
  const stopServer = await startServer(demoSnapshot());
  // If Chrome fails to start, the server still has to stop or node never exits.
  const launched = await Browser.launch().catch((error: unknown) => {
    stopServer();
    throw error;
  });
  const { browser, close } = launched;
  try {
    if (scene === 'welcome') {
      // The feed card: Haya walks in and waves.
      await browser.viewport(760, 400);
      // Navigate before recording: Chrome drops a screenshot that is in flight when a page commits.
      await browser.send('Page.navigate', { url: `http://localhost:${PORT}/splash.html` });
      await record(browser, 'welcome', () => sleep(8600));
      return;
    }

    // Everything else is the expanded game, phone-sized.
    await browser.viewport(430, 880);

    if (scene === 'menu') {
      // The equipped fairy idles, sways and bobs on her pedestal.
      await home(browser);
      await recordVirtual(browser, 'menu', (clock) => clock.wait(3600));
      return;
    }

    if (scene === 'fairies') {
      // Browse the collection: each friend pops onto the stage; Glam waits as a silhouette.
      await home(browser);
      await browser.clickText('Fairies');
      // Real time: Chrome won't paint this screen while its clock is paused.
      await record(browser, 'fairies', async () => {
        await sleep(900);
        for (const index of [1, 2, 3, 0]) {
          await browser.tap('.pb-roster', index);
          await sleep(1350);
        }
      });
      return;
    }

    if (scene === 'stills') {
      await home(browser);
      await browser.clickText('Play');
      await still(browser, 'modes');
      for (const [label, name] of [
        ['Missions', 'missions'],
        ['Items', 'items'],
      ]) {
        await home(browser);
        await browser.clickText(label);
        await still(browser, name);
      }
      await startDaily(browser);
      await still(browser, 'game');
      return;
    }

    if (scene === 'themes') {
      // A real Daily board, re-skinned mid-game through all six themes from the pause menu.
      await startDaily(browser);
      await playDaily(browser, TRAYS, realClock);
      await sleep(600);
      const count = Number(await browser.evaluate(`document.querySelectorAll('.pb-theme-switch button').length || 6`));
      await recordVirtual(browser, 'themes', async (clock) => {
        await clock.wait(900);
        for (let step = 1; step <= count; step += 1) {
          await browser.tap('.pb-pause');
          await clock.wait(320);
          await browser.tap('.pb-theme-switch button', step % count);
          await clock.wait(400);
          await browser.clickText('Resume');
          await clock.wait(1040);
        }
      });
      return;
    }

    // gameplay: a planned Daily Bloom, recorded in virtual time.
    await startDaily(browser);
    await recordVirtual(browser, 'gameplay', async (clock) => {
      await clock.wait(500);
      await playDaily(browser, TRAYS, clock);
      await clock.wait(800);
    });
  } finally {
    close();
    stopServer();
  }
};

const main = async () => {
  const requested = (process.env.CAPTURE ?? '').split(',').map((name) => name.trim()).filter(Boolean);
  const unknown = requested.filter((name) => !isScene(name));
  if (unknown.length > 0) throw new Error(`Unknown scene(s): ${unknown.join(', ')}. Scenes: ${SCENES.join(', ')}`);
  const scenes = requested.length > 0 ? SCENES.filter((scene) => requested.includes(scene)) : [...SCENES];
  const needsGame = scenes.some((scene) => scene !== 'welcome');
  for (const page of needsGame ? ['splash.html', 'game.html'] : ['splash.html']) {
    if (!existsSync(join(CLIENT_DIR, page)))
      throw new Error('Build the client first: npx vite build --config tools/readme/vite.config.ts');
  }
  mkdirSync(OUT_DIR, { recursive: true });
  for (const scene of scenes) {
    console.log(`-- ${scene}`);
    await runScene(scene);
    // Give Chrome time to release its debugging port before the next scene.
    await sleep(2500);
  }
};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
