import {
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { FAIRIES, ITEMS, THEME_IDS, THEMES, type GameMode, type ItemId } from '../../shared/game';
import {
  BOARD_SIZE,
  bombCells,
  canPlace,
  cellIndex,
  fitsAnywhere,
  fullLines,
  lineBombCells,
  lineCellSet,
  placeShape,
  shapeCells,
} from '../../shared/puzzle/board';
import type { GameState } from '../../shared/puzzle/game';
import { shardsForGame, stageAt } from '../../shared/puzzle/modes';
import type { LoggedAction } from '../../shared/puzzle/session';
import { getShape } from '../../shared/puzzle/shapes';
import { playSfx, stopAllSfx } from '../audio/sfx';
import { notify } from '../app/api';
import { useReducedMotion } from '../app/hooks';
import { usePlayer } from '../app/playerContext';
import { FairyAvatar } from '../components/FairyAvatar';
import { HeartsMeter } from '../components/Hearts';
import { useSoundToggle } from '../audio/useSoundToggle';
import { SoundToggle } from '../components/SoundToggle';
import { ItemIcon, PixelButton, ShardChip, UiIcon } from '../components/ui';
import { BoardView, type BoardPreview } from '../game/BoardView';
import { clearSize, clearTitle, planClear } from '../game/clearFx';
import { describeShape, describeSpot, keyCommand, moveAnchor, moveCell } from '../game/keyboard';
import { linesCleared, snapAnchor, startAnchor, type Anchor } from '../game/placement';
import { ThemePreview } from '../game/ThemePreview';
import { PieceView } from '../game/Tile';
import { BOARD_PAD, CELL_GAP, TRAY_GAP, trayCellFor, useBoardMetrics } from '../game/useBoardMetrics';
import { useGameSession, type GameSessionControls, type PlayState } from '../game/useGameSession';
import { THEME_ART, kindLook } from '../themes';

type PowerId = 'swap' | 'bomb' | 'lineBomb' | 'undo';

const POWER_UPS: readonly { id: PowerId; label: string; tone: string }[] = [
  { id: 'swap', label: 'Swap', tone: 'pb-power-mint' },
  { id: 'bomb', label: 'Bomb', tone: 'pb-power-peach' },
  { id: 'lineBomb', label: 'Line', tone: 'pb-power-lilac' },
  { id: 'undo', label: 'Undo', tone: 'pb-power-sky' },
];

const MODE_NAMES: Record<GameMode, string> = { daily: 'Daily', stages: 'Stages', endless: 'Endless' };

const CENTRE_CELL = cellIndex(3, 3);

type Aim =
  | { item: 'bomb'; cell: number | null }
  | { item: 'lineBomb'; axis: 'row' | 'col'; cell: number | null };

type DragInfo = {
  slot: number;
  pointerId: number;
  startX: number;
  startY: number;
  moved: boolean;
  touch: boolean;
};

type GameResult = {
  saved: boolean;
  message: string | null;
  shards: number;
  newBest: boolean;
  won: boolean;
};

type Flash = { text: string; id: number };

/** The fairy's little hop after a clear; `big` adds floating hearts. */
type Cheer = { id: number; big: boolean };

type CssVars = CSSProperties & Record<`--${string}`, string>;

const CHEERS = ['Sparkly!', 'Lovely!', 'So pretty!', 'Bloom!'];

const sparkStyle = (index: number): CssVars => ({ '--i': String(index) });

// ---------- entry: session gate ----------

type GameScreenProps = { mode: GameMode; resume: boolean; onHome: () => void; onBack: () => void };

export const GameScreen = ({ mode, resume, onHome, onBack }: GameScreenProps) => {
  const session = useGameSession(mode, resume);
  const { phase, play } = session;

  if (phase.kind === 'ready' && play) {
    return <Puzzle key={play.serial} play={play} session={session} onHome={onHome} onBack={onBack} />;
  }
  return <SessionGate session={session} mode={mode} onBack={onBack} />;
};

const SessionGate = ({ session, mode, onBack }: { session: GameSessionControls; mode: GameMode; onBack: () => void }) => {
  const { snapshot, busy, restoreHearts } = usePlayer();
  const { phase } = session;
  const inventory = snapshot.profile.inventory;

  if (phase.kind === 'choose') {
    const saved = phase.saved;
    return (
      <div className="pb-overlay pb-overlay-static" role="dialog" aria-modal="true" aria-labelledby="choose-title">
        <div className="pb-panel pb-pause-card">
          <h2 id="choose-title" className="pb-heading justify-center">
            <UiIcon id="play" className="h-6 w-6" /> Unfinished game
          </h2>
          <p className="pb-note text-center">
            You have a saved {MODE_NAMES[saved.mode]}
            {saved.stage ? ` (Stage ${saved.stage})` : ''} game with <strong>{saved.score.toLocaleString()}</strong> points.
          </p>
          <PixelButton onClick={session.chooseContinue} className="w-full justify-center">
            <UiIcon id="play" className="h-3 w-3" /> Continue saved game
          </PixelButton>
          <PixelButton variant="lavender" onClick={session.chooseNew} className="w-full justify-center">
            <UiIcon id="restart" className="h-3 w-3" /> Start new {MODE_NAMES[mode]}
            {mode === 'stages' ? ' (1 heart)' : ''}
          </PixelButton>
          <p className="pb-note text-center">Starting a new game discards the saved one.</p>
          <PixelButton variant="ghost" onClick={onBack} className="w-full justify-center">
            <UiIcon id="back" className="h-3 w-3" /> Back
          </PixelButton>
        </div>
      </div>
    );
  }

  if (phase.kind === 'blocked') {
    const staminaItems = (['staminaOne', 'staminaFive'] as const).filter((id) => inventory[id] > 0);
    return (
      <div className="pb-overlay pb-overlay-static" role="dialog" aria-modal="true" aria-labelledby="blocked-title">
        <div className="pb-panel pb-pause-card">
          <h2 id="blocked-title" className="pb-heading justify-center">
            <UiIcon id="heart" className="h-6 w-6" /> {mode === 'stages' ? 'Stage hearts' : 'Hold on'}
          </h2>
          <p className="pb-note text-center">{phase.message}</p>
          {mode === 'stages' && <HeartsMeter className="self-center" />}
          {mode === 'stages' &&
            staminaItems.map((id) => (
              <PixelButton
                key={id}
                variant="lavender"
                disabled={busy}
                onClick={() => {
                  void restoreHearts(id).then((ok) => {
                    if (ok) session.retry();
                  });
                }}
                className="w-full justify-center"
              >
                <ItemIcon id={id} className="h-4 w-4" /> Use {ITEMS[id].name} ×{inventory[id]}
              </PixelButton>
            ))}
          {mode === 'stages' && staminaItems.length === 0 && (
            <p className="pb-note text-center">Daily and Endless never need hearts. Stamina items come from Missions.</p>
          )}
          {phase.canRetry && (
            <PixelButton onClick={session.retry} className="w-full justify-center">
              <UiIcon id="restart" className="h-3 w-3" /> Try again
            </PixelButton>
          )}
          <PixelButton variant="ghost" onClick={onBack} className="w-full justify-center">
            <UiIcon id="back" className="h-3 w-3" /> Back
          </PixelButton>
        </div>
      </div>
    );
  }

  return (
    <div className="grid h-full place-items-center" role="status">
      <p className="pb-note">Opening your garden…</p>
    </div>
  );
};

// ---------- the puzzle ----------

type PuzzleProps = {
  play: PlayState;
  session: GameSessionControls;
  onHome: () => void;
  onBack: () => void;
};

const Puzzle = ({ play, session, onHome, onBack }: PuzzleProps) => {
  const { snapshot, busy, setTheme } = usePlayer();
  const soundSwitch = useSoundToggle();
  const reducedMotion = useReducedMotion();
  const { profile, daily } = snapshot;
  const { game, setup, sessionId } = play;
  const mode = setup.mode;
  const themeId = profile.themeId;
  const art = THEME_ART[themeId];
  const fairy = FAIRIES[setup.fairy];
  const stage = mode === 'stages' ? stageAt(setup.stage ?? 1) : null;

  const [paused, setPaused] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [aim, setAim] = useState<Aim | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [keyboardMode, setKeyboardMode] = useState(false);
  const [cursor, setCursor] = useState<Anchor | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [shake, setShake] = useState<{ slot: number; id: number } | null>(null);
  const [fairyLine, setFairyLine] = useState<Flash | null>(null);
  const [cheer, setCheer] = useState<Cheer | null>(null);
  const [announcement, setAnnouncement] = useState<Flash>({ text: '', id: 0 });
  const submittedRef = useRef(false);
  const flashIdRef = useRef(0);

  const { areaRef, metrics } = useBoardMetrics();
  const boardRef = useRef<HTMLDivElement>(null);
  const step = metrics.cell + CELL_GAP;

  const nextId = () => {
    flashIdRef.current += 1;
    return flashIdRef.current;
  };
  const announce = (text: string) => setAnnouncement({ text, id: nextId() });
  const say = (text: string) => setFairyLine({ text, id: nextId() });

  // Fairy lines and tray shakes fade on their own.
  useEffect(() => {
    if (!fairyLine) return;
    const timer = window.setTimeout(() => setFairyLine(null), 1800);
    return () => window.clearTimeout(timer);
  }, [fairyLine]);
  useEffect(() => {
    if (!shake) return;
    const timer = window.setTimeout(() => setShake(null), 400);
    return () => window.clearTimeout(timer);
  }, [shake]);
  useEffect(() => {
    if (!cheer) return;
    const timer = window.setTimeout(() => setCheer(null), 1100);
    return () => window.clearTimeout(timer);
  }, [cheer]);

  // ---------- applying moves with feedback ----------

  const feedback = (before: GameState, after: GameState, action: LoggedAction) => {
    const messages: string[] = [];
    const clear = after.lastClear;
    if (clear && clear.id !== before.lastClear?.id) {
      const lines = clear.rows.length + clear.cols.length;
      setCheer({ id: clear.id, big: lines >= 2 || clear.combo > 1 });
      if (clear.combo > 1) {
        playSfx('combo', clear.combo);
        say(`Combo ×${clear.combo}!`);
      } else {
        playSfx('clear');
        say(CHEERS[clear.id % CHEERS.length] ?? 'Sparkly!');
      }
      messages.push(
        `Cleared ${lines} line${lines === 1 ? '' : 's'} for ${clear.points} points${clear.combo > 1 ? `, combo ${clear.combo}` : ''}. Score ${after.score}.`
      );
    } else if (action.type === 'place') {
      playSfx('place');
      messages.push(`Placed. Score ${after.score}.`);
    } else if (action.type === 'bomb' || action.type === 'lineBomb') {
      playSfx('clear');
      messages.push('Blocks cleared.');
    } else {
      playSfx('select');
      messages.push(action.type === 'swap' ? 'New pieces swapped in.' : action.type === 'undo' ? 'Last move undone.' : 'Score Boost on.');
    }
    if (action.type === 'place' && before.tray.filter(Boolean).length <= 1 && after.tray.every(Boolean)) {
      messages.push('New pieces dealt.');
    }
    if (after.status === 'won' && before.status !== 'won') {
      playSfx('stage');
      say('We did it!');
      messages.push(`Stage goal reached with ${after.score} points!`);
    } else if (after.status === 'over' && before.status !== 'over') {
      playSfx('gameover');
      say('Phew! Good try!');
      messages.push('No room left for these pieces.');
    }
    announce(messages.join(' '));
  };

  const perform = (action: LoggedAction): boolean => {
    const before = game;
    const outcome = session.act(action);
    if (!outcome.ok) {
      playSfx('invalid');
      announce(outcome.reason);
      return false;
    }
    feedback(before, outcome.state, action);
    return true;
  };

  const rejectDrop = (slot: number) => {
    playSfx('invalid');
    setShake({ slot, id: nextId() });
    announce("That piece doesn't fit there.");
  };

  // ---------- selecting pieces ----------

  const selectSlot = (slot: number, viaKeyboard: boolean) => {
    const piece = game.tray[slot];
    if (!piece || game.status !== 'playing') return;
    const shape = getShape(piece.shapeId);
    setAim(null);
    setSelected(slot);
    setKeyboardMode(viaKeyboard);
    playSfx('select');
    if (viaKeyboard) {
      const anchor = startAnchor(game.board, shape, cursor);
      setCursor(anchor);
      const fits = canPlace(game.board, shape, anchor.row, anchor.col);
      announce(
        `Piece ${slot + 1} selected: ${kindLook(themeId, piece.kind).name}, ${describeShape(shape)}. ${describeSpot(anchor, fits, linesCleared(game.board, shape, anchor))} Arrow keys move, Enter places, Escape cancels.`
      );
    }
  };

  const clearSelection = () => {
    setSelected(null);
    setKeyboardMode(false);
  };

  // ---------- drag & drop ----------

  const dragRef = useRef<DragInfo | null>(null);
  const hoverRef = useRef<{ anchor: Anchor | null; overBoard: boolean } | null>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const [dragSlot, setDragSlot] = useState<number | null>(null);
  const [floatStart, setFloatStart] = useState({ x: 0, y: 0 });
  const [hover, setHover] = useState<Anchor | null>(null);

  /** Top-left of the dragged piece; on touch it floats above the finger. */
  const floatPosition = (drag: DragInfo, x: number, y: number) => {
    const shape = getShape(game.tray[drag.slot]?.shapeId ?? 'dot');
    const width = shape.cols * step - CELL_GAP;
    const height = shape.rows * step - CELL_GAP;
    return {
      x: Math.round(x - width / 2),
      y: Math.round(drag.touch ? y - height - Math.max(28, metrics.cell * 0.9) : y - height / 2),
    };
  };

  const updateHover = (slot: number, left: number, top: number) => {
    const board = boardRef.current;
    const piece = game.tray[slot];
    if (!board || !piece) return;
    const rect = board.getBoundingClientRect();
    const row = (top - (rect.top + board.clientTop + BOARD_PAD)) / step;
    const col = (left - (rect.left + board.clientLeft + BOARD_PAD)) / step;
    const shape = getShape(piece.shapeId);
    const anchor = snapAnchor(game.board, shape, row, col);
    const overBoard = row > -shape.rows && row < BOARD_SIZE && col > -shape.cols && col < BOARD_SIZE;
    hoverRef.current = { anchor, overBoard };
    setHover((prev) => (prev === anchor || (prev && anchor && prev.row === anchor.row && prev.col === anchor.col) ? prev : anchor));
  };

  const endDrag = () => {
    dragRef.current = null;
    hoverRef.current = null;
    setDragSlot(null);
    setHover(null);
  };

  const onTrayDown = (slot: number) => (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (game.status !== 'playing' || aim || paused || !game.tray[slot]) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      slot,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
      touch: event.pointerType !== 'mouse',
    };
  };

  const onTrayMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (!drag.moved) {
      // Touch starts dragging sooner so pieces feel attached to the finger.
      if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < (drag.touch ? 4 : 6)) return;
      drag.moved = true;
      clearSelection();
      setFloatStart(floatPosition(drag, event.clientX, event.clientY));
      setDragSlot(drag.slot);
    }
    const pos = floatPosition(drag, event.clientX, event.clientY);
    if (floatRef.current) floatRef.current.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
    updateHover(drag.slot, pos.x, pos.y);
  };

  const onTrayUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const target = hoverRef.current;
    if (drag.moved) {
      if (target?.anchor) {
        perform({ type: 'place', slot: drag.slot, row: target.anchor.row, col: target.anchor.col });
      } else if (target?.overBoard) {
        rejectDrop(drag.slot);
      }
    } else if (selected === drag.slot) {
      clearSelection();
    } else {
      selectSlot(drag.slot, false);
    }
    endDrag();
  };

  /** Keyboard activation of a tray slot (Enter/Space on the focused piece). */
  const onTrayClick = (slot: number) => (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (event.detail === 0) selectSlot(slot, true);
  };

  // ---------- previews ----------

  const preview = useMemo<BoardPreview | null>(() => {
    const slot = dragSlot ?? (keyboardMode ? selected : null);
    const anchor = dragSlot !== null ? hover : cursor;
    if (slot === null || !anchor) return null;
    const piece = game.tray[slot];
    if (!piece) return null;
    const shape = getShape(piece.shapeId);
    const fits = canPlace(game.board, shape, anchor.row, anchor.col);
    if (!fits && dragSlot !== null) return null;
    return {
      cells: new Set(shapeCells(shape, anchor.row, anchor.col) ?? []),
      kind: piece.kind,
      clears: fits ? lineCellSet(fullLines(placeShape(game.board, shape, anchor.row, anchor.col, piece.kind))) : new Set(),
      valid: fits,
    };
  }, [dragSlot, hover, keyboardMode, selected, cursor, game.board, game.tray]);

  const aimTarget = useMemo(() => {
    if (!aim || aim.cell === null) return null;
    const row = Math.floor(aim.cell / BOARD_SIZE);
    const col = aim.cell % BOARD_SIZE;
    if (aim.item === 'bomb') return new Set(bombCells(row, col));
    return new Set(lineBombCells(aim.axis, aim.axis === 'row' ? row : col));
  }, [aim]);

  // ---------- power-ups ----------

  const owned = (id: ItemId) => profile.inventory[id];

  const canSpend = (id: ItemId) => {
    if (snapshot.isGuest || !sessionId) {
      notify('Log in to Reddit to use power-ups');
      return false;
    }
    if (owned(id) <= 0) {
      notify(`No ${ITEMS[id].name} left. Earn more from missions!`);
      return false;
    }
    return true;
  };

  const confirmAim = async (index: number) => {
    if (!aim) return;
    const row = Math.floor(index / BOARD_SIZE);
    const col = index % BOARD_SIZE;
    if (!(await session.spend(aim.item))) return;
    perform(aim.item === 'bomb' ? { type: 'bomb', row, col } : { type: 'lineBomb', axis: aim.axis, index: aim.axis === 'row' ? row : col });
    setAim(null);
  };

  const triggerPower = async (id: PowerId) => {
    if (game.status === 'won' || busy || !canSpend(id)) return;
    clearSelection();
    if (id === 'bomb' || id === 'lineBomb') {
      setAim((current) =>
        current?.item === id ? null : id === 'bomb' ? { item: 'bomb', cell: null } : { item: 'lineBomb', axis: 'row', cell: null }
      );
      announce(`${ITEMS[id].name}: choose a spot with the arrow keys or by tapping, then confirm.`);
      return;
    }
    setAim(null);
    if (id === 'undo' && !game.previous) {
      notify('Nothing to undo yet');
      return;
    }
    if (await session.spend(id)) perform(id === 'swap' ? { type: 'swap' } : { type: 'undo' });
  };

  const boost = async () => {
    if (!canSpend('scoreBoost') || game.rules.boosted) return;
    if (await session.spend('scoreBoost')) {
      perform({ type: 'boost' });
      notify('Score Boost on: 1.5× points this game ✿');
    }
  };

  // ---------- board taps ----------

  const onCellTap = (row: number, col: number) => {
    const index = cellIndex(row, col);
    if (aim) {
      if (aim.cell !== index) setAim({ ...aim, cell: index });
      else void confirmAim(index);
      return;
    }
    if (selected === null) return;
    const piece = game.tray[selected];
    if (!piece) return;
    const shape = getShape(piece.shapeId);
    const anchor = { row: row - Math.floor((shape.rows - 1) / 2), col: col - Math.floor((shape.cols - 1) / 2) };
    if (canPlace(game.board, shape, anchor.row, anchor.col) && perform({ type: 'place', slot: selected, row: anchor.row, col: anchor.col })) {
      clearSelection();
    } else {
      rejectDrop(selected);
    }
  };

  // ---------- keyboard ----------

  const placeWithKeyboard = () => {
    if (selected === null || !cursor) return;
    const piece = game.tray[selected];
    if (!piece) return;
    const shape = getShape(piece.shapeId);
    if (!canPlace(game.board, shape, cursor.row, cursor.col)) {
      rejectDrop(selected);
      return;
    }
    const outcome = session.act({ type: 'place', slot: selected, row: cursor.row, col: cursor.col });
    if (!outcome.ok) {
      rejectDrop(selected);
      return;
    }
    feedback(game, outcome.state, { type: 'place', slot: selected, row: cursor.row, col: cursor.col });
    // Keep playing from the keyboard: pick the next piece that is left.
    const next = outcome.state.tray.findIndex((p) => p !== null);
    const nextPiece = outcome.state.tray[next];
    if (outcome.state.status === 'playing' && nextPiece) {
      setSelected(next);
      setCursor(startAnchor(outcome.state.board, getShape(nextPiece.shapeId), cursor));
    } else {
      clearSelection();
    }
  };

  const overlayOpen = paused || confirmRestart || result !== null || (game.status === 'over' && !aim);

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const command = keyCommand(event.key);
    if (!command) return;
    if (command.type === 'cancel') {
      // Escape is ours on this screen: never navigate away mid-game.
      event.preventDefault();
      if (confirmRestart) setConfirmRestart(false);
      else if (paused) setPaused(false);
      else if (overlayOpen) return;
      else if (aim) setAim(null);
      else if (selected !== null) {
        clearSelection();
        announce('Selection cancelled.');
      } else setPaused(true);
      return;
    }
    if (overlayOpen || game.status !== 'playing') return;
    if (command.type === 'select') {
      event.preventDefault();
      selectSlot(command.slot, true);
      return;
    }
    if (command.type === 'move') {
      if (aim) {
        event.preventDefault();
        const cell = moveCell(aim.cell ?? CENTRE_CELL, aim.cell === null ? 0 : command.rows, aim.cell === null ? 0 : command.cols);
        setAim({ ...aim, cell });
        announce(`Row ${Math.floor(cell / BOARD_SIZE) + 1}, column ${(cell % BOARD_SIZE) + 1}. Enter to confirm.`);
        return;
      }
      if (selected === null) return;
      const piece = game.tray[selected];
      if (!piece) return;
      event.preventDefault();
      const shape = getShape(piece.shapeId);
      const from = keyboardMode && cursor ? cursor : startAnchor(game.board, shape, cursor);
      const anchor = keyboardMode && cursor ? moveAnchor(from, command.rows, command.cols, shape) : from;
      setKeyboardMode(true);
      setCursor(anchor);
      announce(describeSpot(anchor, canPlace(game.board, shape, anchor.row, anchor.col), linesCleared(game.board, shape, anchor)));
      return;
    }
    // Enter / Space
    if (aim && aim.cell !== null) {
      event.preventDefault();
      void confirmAim(aim.cell);
    } else if (selected !== null && keyboardMode) {
      event.preventDefault();
      placeWithKeyboard();
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener('keydown', listener, true);
    return () => window.removeEventListener('keydown', listener, true);
  }, []);

  // ---------- finishing ----------

  const finish = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const won = game.status === 'won';
    const save = await session.finish();
    const outcome = save.outcome;
    setResult({
      saved: save.saved,
      message: save.message,
      shards: outcome ? outcome.shards : shardsForGame(game.score, setup.fairy, won && mode === 'stages'),
      newBest: outcome ? outcome.newBest : mode !== 'stages' && game.score > play.bestAtStart,
      won,
    });
    if (!save.saved && sessionId) submittedRef.current = false;
  }, [game.status, game.score, session, setup.fairy, mode, play.bestAtStart, sessionId]);

  useEffect(() => {
    if (game.status === 'won') void finish();
  }, [game.status, finish]);

  const startOver = () => {
    setConfirmRestart(false);
    setPaused(false);
    session.restart();
  };

  // ---------- view ----------

  const resumeRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!paused) return;
    // Pausing silences the game right away.
    stopAllSfx();
    resumeRef.current?.focus();
  }, [paused]);
  // Leaving the game (home, back, closing) cuts any sound still ringing.
  useEffect(() => stopAllSfx, []);

  const modeLabel = mode === 'daily' ? `Daily Bloom #${daily.puzzleNumber}` : stage ? `Stage ${stage.number}` : 'Endless';
  const best = Math.max(play.bestAtStart, game.score);
  const graceDots = Array.from({ length: game.rules.comboGrace }, (_, i) => i < (game.combo > 0 ? game.graceLeft : 0));
  const showBoost =
    !game.rules.boosted && game.piecesPlaced === 0 && game.status === 'playing' && owned('scoreBoost') > 0 && !snapshot.isGuest && sessionId !== null;
  const draggedPiece = dragSlot !== null ? game.tray[dragSlot] : null;
  const lastClear = game.lastClear;
  const clearPlan = lastClear ? planClear(lastClear) : null;
  const themeVars: CssVars = {
    '--pb-board-frame': art.board.frame,
    '--pb-board-wash': art.board.wash,
    '--pb-empty': art.board.empty,
    '--pb-empty-edge': art.board.emptyEdge,
    '--pb-accent': art.board.accent,
    '--pb-accent-ink': art.board.accentInk,
  };
  const restartNote =
    mode === 'stages' ? 'This attempt ends and a new one uses 1 heart.' : 'Your current score will be discarded.';

  return (
    <div className="pb-game flex h-full min-h-0 flex-col" style={themeVars}>
      <p className="sr-only" aria-live="polite" key={announcement.id}>
        {announcement.text}
      </p>

      <header className="pb-game-top">
        <div className="flex min-w-0 flex-col">
          {stage ? (
            <span className="pb-best">Goal {stage.target.toLocaleString()}</span>
          ) : (
            <span className="pb-best">Best {best.toLocaleString()}</span>
          )}
          <span className="pb-mode-tag">{modeLabel}</span>
          <span className="pb-hud-shards">
            <ShardChip amount={profile.inventory.fairyShard} />
          </span>
        </div>
        <div className="flex flex-col items-center">
          <span className="pb-score-label">{game.rules.boosted ? 'Score ×1.5' : 'Score'}</span>
          <span className="pb-score">{game.score.toLocaleString()}</span>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-2">
            <SoundToggle className="pb-hud-sound" />
            <button type="button" className="pb-pause" onClick={() => setPaused(true)} aria-label="Pause (Escape)">
              <UiIcon id="pause" className="h-6 w-6" />
            </button>
          </div>
          <div className={`pb-combo ${game.combo > 0 ? 'is-live' : ''}`} aria-label={`Combo ${game.combo}`}>
            <span>{game.combo > 1 ? `Combo ×${game.combo}` : 'Combo'}</span>
            {graceDots.map((on, i) => (
              <span key={i} className={`pb-combo-dot ${on ? 'is-on' : ''}`} />
            ))}
          </div>
        </div>
      </header>

      {stage && (
        <div className="pb-goal" aria-label={`Stage goal ${Math.min(game.score, stage.target)} of ${stage.target}`}>
          <div className="pb-progress pb-goal-bar">
            <span style={{ width: `${Math.min(100, Math.round((game.score / stage.target) * 100))}%` }} />
          </div>
        </div>
      )}

      <main ref={areaRef} className="pb-play">
        <div className="pb-board-wrap">
          <BoardView
            board={game.board}
            themeId={themeId}
            cellPx={metrics.cell}
            gap={CELL_GAP}
            pad={BOARD_PAD}
            preview={preview}
            target={aimTarget}
            flash={lastClear}
            calm={reducedMotion}
            interactive={aim !== null || selected !== null}
            onCellTap={onCellTap}
            boardRef={boardRef}
          />
          {/* The points float up from where the lines cleared; bigger clears, bigger text. */}
          {lastClear && clearPlan && (
            <span
              key={lastClear.id}
              className={`pb-score-pop is-size-${clearSize(clearPlan.lines)}`}
              // Below the "Combo ×N" banner when both show.
              style={{ left: `${clearPlan.centre.x}%`, top: `${lastClear.combo > 1 ? Math.max(clearPlan.centre.y, 44) : clearPlan.centre.y}%` }}
              aria-hidden
            >
              +{lastClear.points.toLocaleString()}
              {clearTitle(clearPlan.lines) && <small>{clearTitle(clearPlan.lines)}</small>}
            </span>
          )}
          {lastClear && lastClear.combo > 1 && !reducedMotion && (
            <span key={`combo-${lastClear.id}`} className="pb-combo-burst" aria-hidden>
              <span className="pb-combo-burst-text">Combo ×{lastClear.combo}!</span>
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} className="pb-burst-spark" style={sparkStyle(i)} />
              ))}
            </span>
          )}
          {showBoost && (
            <button type="button" className="pb-boost" onClick={() => void boost()} disabled={busy}>
              <ItemIcon id="scoreBoost" className="h-4 w-4" /> Boost ×1.5 <span className="pb-boost-count">×{owned('scoreBoost')}</span>
            </button>
          )}
        </div>

        <div className="pb-tray" role="group" aria-label="Your pieces. Press 1, 2 or 3 to pick one.">
          {game.tray.map((piece, slot) => {
            const shape = piece ? getShape(piece.shapeId) : null;
            const blocked = shape ? !fitsAnywhere(game.board, shape) : false;
            return (
              <button
                key={piece?.id ?? `empty-${slot}`}
                type="button"
                data-sfx="off"
                className={`pb-slot ${selected === slot ? 'is-selected' : ''} ${dragSlot === slot ? 'is-dragging' : ''} ${blocked ? 'is-blocked' : ''} ${shake?.slot === slot ? 'is-shake' : ''}`}
                style={{ width: metrics.slotWidth, height: metrics.slotHeight }}
                disabled={!piece || game.status !== 'playing'}
                aria-pressed={selected === slot}
                aria-label={
                  piece && shape
                    ? `Piece ${slot + 1}: ${kindLook(themeId, piece.kind).name}, ${describeShape(shape)}${blocked ? ', no room on the board' : ''}`
                    : `Slot ${slot + 1}, empty`
                }
                onPointerDown={onTrayDown(slot)}
                onPointerMove={onTrayMove}
                onPointerUp={onTrayUp}
                onPointerCancel={endDrag}
                onClick={onTrayClick(slot)}
              >
                {piece && shape && (
                  <PieceView shapeId={piece.shapeId} kind={piece.kind} themeId={themeId} cellPx={trayCellFor(shape, metrics)} gap={TRAY_GAP} />
                )}
              </button>
            );
          })}
        </div>
      </main>

      {aim && (
        <div className="pb-aim" role="status">
          <span className="min-w-0 flex-1">
            {aim.cell === null
              ? aim.item === 'bomb'
                ? 'Pick a spot to clear a 3×3 patch'
                : 'Pick a spot to clear its line'
              : 'Tap again or press Enter to confirm'}
          </span>
          {aim.item === 'lineBomb' && (
            <span className="pb-aim-axis" role="radiogroup" aria-label="Line direction">
              {(['row', 'col'] as const).map((axis) => (
                <button
                  key={axis}
                  type="button"
                  role="radio"
                  aria-checked={aim.axis === axis}
                  className={aim.axis === axis ? 'is-active' : ''}
                  onClick={() => setAim({ ...aim, axis })}
                >
                  {axis === 'row' ? 'Row' : 'Column'}
                </button>
              ))}
            </span>
          )}
          <button type="button" className="pb-aim-cancel" onClick={() => setAim(null)}>
            Cancel
          </button>
        </div>
      )}

      <footer className="pb-game-bottom">
        <div className="pb-game-fairy-wrap flex min-w-0 items-center gap-2">
          <span className="relative">
            {/* Alternating two identical hops restarts the animation on every clear without remounting the sprite. */}
            <span className={`pb-fairy-hop ${cheer && !reducedMotion ? (cheer.id % 2 === 0 ? 'is-hop-a' : 'is-hop-b') : ''}`}>
              <FairyAvatar id={setup.fairy} bob happy={fairyLine !== null || game.combo > 1} className="pb-game-fairy" />
            </span>
            {cheer?.big && !reducedMotion && (
              <span key={cheer.id} className="pb-fairy-hearts" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <span key={i} className="pb-fairy-heart" style={sparkStyle(i)}>
                    <UiIcon id="heart" className="h-3 w-3" />
                  </span>
                ))}
              </span>
            )}
            {fairyLine && (
              <span key={fairyLine.id} className="pb-fairy-bubble" aria-hidden>
                {fairyLine.text}
              </span>
            )}
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="pb-card-title truncate">{fairy.name}</span>
            <span className="pb-tile-detail flex items-center gap-1">
              <UiIcon id="heart" className="h-3 w-3" /> {fairy.perk}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {POWER_UPS.map((power) => (
            <button
              key={power.id}
              type="button"
              className={`pb-power ${power.tone} ${aim?.item === power.id ? 'is-active' : ''}`}
              onClick={() => void triggerPower(power.id)}
              disabled={busy}
              aria-label={`${ITEMS[power.id].name}, ${owned(power.id)} owned`}
            >
              <ItemIcon id={power.id} className="h-4 w-4" />
              <span className="pb-power-label">{power.label}</span>
              <span className="pb-power-count">×{owned(power.id)}</span>
            </button>
          ))}
        </div>
      </footer>

      {/* The piece under your finger / cursor. */}
      {draggedPiece && (
        <div ref={floatRef} className="pb-float" style={{ transform: `translate(${floatStart.x}px, ${floatStart.y}px)` }} aria-hidden>
          <PieceView shapeId={draggedPiece.shapeId} kind={draggedPiece.kind} themeId={themeId} cellPx={metrics.cell} gap={CELL_GAP} />
        </div>
      )}

      {game.status === 'over' && !aim && !result && (
        <div className="pb-overlay" role="dialog" aria-modal="true" aria-labelledby="over-title">
          <div className="pb-panel pb-pause-card">
            <h2 id="over-title" className="pb-heading justify-center">
              <UiIcon id="sparkle" className="h-6 w-6" /> Out of room!
            </h2>
            <p className="pb-note text-center">
              Score <strong>{game.score.toLocaleString()}</strong>. A power-up can open some space.
            </p>
            {owned('swap') > 0 && sessionId && (
              <PixelButton variant="lavender" onClick={() => void triggerPower('swap')} className="w-full justify-center" disabled={busy}>
                <ItemIcon id="swap" className="h-4 w-4" /> Swap pieces ×{owned('swap')}
              </PixelButton>
            )}
            {owned('bomb') > 0 && sessionId && (
              <PixelButton variant="lavender" onClick={() => void triggerPower('bomb')} className="w-full justify-center" disabled={busy}>
                <ItemIcon id="bomb" className="h-4 w-4" /> Use a Bomb ×{owned('bomb')}
              </PixelButton>
            )}
            <PixelButton onClick={() => void finish()} className="w-full justify-center">
              <UiIcon id="check" className="h-3 w-3" /> Finish
            </PixelButton>
          </div>
        </div>
      )}

      {result && (
        <div className="pb-overlay" role="dialog" aria-modal="true" aria-labelledby="result-title">
          <div className={`pb-panel pb-pause-card pb-result ${result.won ? 'is-won' : ''}`}>
            <h2 id="result-title" className="pb-heading justify-center">
              <UiIcon id={result.won ? 'trophy' : 'star'} className="h-6 w-6" />
              {result.won && stage ? `Stage ${stage.number} cleared!` : 'Garden complete'}
            </h2>
            <p className="pb-result-score">{game.score.toLocaleString()}</p>
            {result.newBest && <p className="pb-result-best">New personal best!</p>}
            <dl className="pb-result-stats">
              <div>
                <dt>Lines</dt>
                <dd>{game.linesCleared}</dd>
              </div>
              <div>
                <dt>Best combo</dt>
                <dd>×{game.maxCombo}</dd>
              </div>
              <div>
                <dt>Pieces</dt>
                <dd>{game.piecesPlaced}</dd>
              </div>
            </dl>
            <p className="pb-note text-center" role="status">
              {result.saved
                ? (result.message ?? 'Saved to your garden')
                : snapshot.isGuest || !sessionId
                  ? `Log in to Reddit to save scores and earn ${result.shards} Fairy Shards.`
                  : (result.message ?? "Couldn't save this game.")}
            </p>
            {!result.saved && sessionId && (
              <PixelButton variant="lavender" onClick={() => void finish()} className="w-full justify-center">
                <UiIcon id="restart" className="h-3 w-3" /> Try saving again
              </PixelButton>
            )}
            <PixelButton onClick={startOver} className="w-full justify-center">
              <UiIcon id="restart" className="h-3 w-3" />
              {result.won && mode === 'stages' ? 'Next stage' : 'Play again'}
              {mode === 'stages' && sessionId ? ' (1 heart)' : ''}
            </PixelButton>
            <PixelButton variant="ghost" onClick={onHome} className="w-full justify-center">
              <UiIcon id="home" className="h-3 w-3" /> Main menu
            </PixelButton>
          </div>
        </div>
      )}

      {paused && !confirmRestart && (
        <div className="pb-overlay" role="dialog" aria-modal="true" aria-labelledby="pause-title">
          <div className="pb-panel pb-pause-card">
            <h2 id="pause-title" className="pb-heading justify-center">
              <UiIcon id="pause" className="h-6 w-6" /> Paused
            </h2>
            <p className="pb-note text-center">
              {modeLabel}
              {sessionId ? ' · saved automatically' : ''}
            </p>
            {mode === 'stages' && <HeartsMeter className="self-center" />}
            <div className="pb-theme-switch" role="radiogroup" aria-label="Theme">
              {THEME_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={id === themeId}
                  aria-label={THEMES[id].name}
                  className={id === themeId ? 'is-selected' : ''}
                  onClick={() => {
                    if (id !== themeId) void setTheme(id);
                  }}
                >
                  <ThemePreview themeId={id} tilePx={14} columns={4} />
                </button>
              ))}
            </div>
            <button
              type="button"
              role="switch"
              data-sfx="off"
              aria-checked={soundSwitch.sound}
              className={`pb-switch pb-switch-wide ${soundSwitch.sound ? 'is-on' : ''}`}
              onClick={() => void soundSwitch.toggle()}
            >
              <UiIcon id={soundSwitch.sound ? 'soundOn' : 'soundOff'} className="h-4 w-4" />
              <span>Sound {soundSwitch.sound ? 'on' : 'off'}</span>
            </button>
            <PixelButton onClick={() => setPaused(false)} className="w-full justify-center">
              <span ref={resumeRef} tabIndex={-1} className="flex items-center gap-2 outline-none">
                <UiIcon id="play" className="h-3 w-3" /> Resume
              </span>
            </PixelButton>
            <PixelButton variant="lavender" onClick={() => setConfirmRestart(true)} className="w-full justify-center">
              <UiIcon id="restart" className="h-3 w-3" /> Restart
            </PixelButton>
            <PixelButton variant="lavender" onClick={onBack} className="w-full justify-center">
              <UiIcon id="back" className="h-3 w-3" /> Change mode
            </PixelButton>
            <PixelButton variant="ghost" onClick={onHome} className="w-full justify-center">
              <UiIcon id="home" className="h-3 w-3" /> Main menu
            </PixelButton>
          </div>
        </div>
      )}

      {confirmRestart && (
        <div className="pb-overlay" role="alertdialog" aria-modal="true" aria-labelledby="restart-title" aria-describedby="restart-note">
          <div className="pb-panel pb-pause-card">
            <h2 id="restart-title" className="pb-heading justify-center">
              <UiIcon id="restart" className="h-6 w-6" /> Start over?
            </h2>
            <p id="restart-note" className="pb-note text-center">
              {restartNote}
            </p>
            <PixelButton onClick={startOver} className="w-full justify-center">
              <UiIcon id="restart" className="h-3 w-3" /> Yes, restart
            </PixelButton>
            <PixelButton variant="ghost" onClick={() => setConfirmRestart(false)} className="w-full justify-center">
              <UiIcon id="back" className="h-3 w-3" /> Keep playing
            </PixelButton>
          </div>
        </div>
      )}
    </div>
  );
};
