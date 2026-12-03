import { useEffect, useRef, useState } from 'react';
import { FAIRIES, ITEMS, STAGE_COUNT, THEMES, type GameMode, type ItemId } from '../../shared/game';
import { notify } from '../app/api';
import { usePlayer } from '../app/playerContext';
import { FairyAvatar } from '../components/FairyAvatar';
import { ItemIcon, PixelButton, ShardChip, UiIcon } from '../components/ui';

const BOARD_SIZE = 8;
const CELLS = Array.from({ length: BOARD_SIZE * BOARD_SIZE }, (_, index) => index);
const PIECE_SLOTS = [0, 1, 2];
const COMBO_STEPS = [0, 1, 2];

const POWER_UPS: readonly { id: ItemId; label: string; tone: string }[] = [
  { id: 'swap', label: 'Swap', tone: 'pb-power-mint' },
  { id: 'bomb', label: 'Bomb', tone: 'pb-power-peach' },
  { id: 'lineBomb', label: 'Line', tone: 'pb-power-lilac' },
  { id: 'undo', label: 'Undo', tone: 'pb-power-sky' },
];

const PENDING_MESSAGE = 'Power-ups wake up when the puzzle pieces arrive ✿';

type GameScreenProps = { mode: GameMode; onHome: () => void; onBack: () => void };

export const GameScreen = ({ mode, onHome, onBack }: GameScreenProps) => {
  const { snapshot } = usePlayer();
  const { profile, daily } = snapshot;
  const [paused, setPaused] = useState(false);
  const resumeRef = useRef<HTMLButtonElement>(null);
  const theme = THEMES[profile.themeId];
  const fairy = FAIRIES[profile.equippedFairy];

  // Placeholder score until puzzle mechanics exist.
  const score = 0;
  const stageNumber = Math.min(profile.records.stagesCleared + 1, STAGE_COUNT);
  const modeLabel = mode === 'daily' ? `Daily Bloom #${daily.puzzleNumber}` : mode === 'stages' ? `Stage ${stageNumber}` : 'Endless';
  const best =
    mode === 'endless'
      ? profile.records.endlessBest
      : mode === 'daily' && profile.records.dailyBest?.dateKey === daily.dateKey
        ? profile.records.dailyBest.score
        : 0;

  useEffect(() => {
    if (paused) resumeRef.current?.focus();
  }, [paused]);

  return (
    <div className="pb-game flex h-full min-h-0 flex-col">
      <header className="pb-game-top">
        <div className="flex min-w-0 flex-col">
          <span className="pb-best">Best {best.toLocaleString()}</span>
          <span className="pb-mode-tag">{modeLabel}</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="pb-score-label">Score</span>
          <span className="pb-score" aria-live="polite">
            {score.toLocaleString()}
          </span>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-2">
            <ShardChip amount={profile.inventory.fairyShard} />
            <button type="button" className="pb-pause" onClick={() => setPaused(true)} aria-label="Pause">
              <UiIcon id="pause" className="h-6 w-6" />
            </button>
          </div>
          <div className="pb-combo" aria-label="Combo grace: none yet">
            <span>Combo</span>
            {COMBO_STEPS.map((step) => (
              <span key={step} className="pb-combo-dot" />
            ))}
          </div>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-3">
        <div className="pb-board" style={{ backgroundColor: theme.wash }} role="grid" aria-label="Empty 8 by 8 puzzle board">
          {CELLS.map((cell) => (
            <span key={cell} className="pb-cell" />
          ))}
          <span className="pb-board-note" aria-hidden>
            <UiIcon id="sparkle" className="h-6 w-6" />
            Puzzle pieces are blooming soon
          </span>
        </div>

        <div className="pb-slots" aria-label="Upcoming pieces (coming soon)">
          {PIECE_SLOTS.map((slot) => (
            <span key={slot} className="pb-slot">
              <UiIcon id="sparkle" className="h-6 w-6 opacity-40" />
            </span>
          ))}
        </div>
      </main>

      <footer className="pb-game-bottom">
        <div className="flex min-w-0 items-center gap-2">
          <FairyAvatar id={profile.equippedFairy} bob className="pb-game-fairy" />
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
              className={`pb-power ${power.tone}`}
              onClick={() => notify(PENDING_MESSAGE)}
              aria-label={`${ITEMS[power.id].name}, ${profile.inventory[power.id]} owned (available once puzzles arrive)`}
            >
              <ItemIcon id={power.id} className="h-4 w-4" />
              <span className="pb-power-label">{power.label}</span>
              <span className="pb-power-count">×{profile.inventory[power.id]}</span>
            </button>
          ))}
        </div>
      </footer>

      {paused && (
        <div className="pb-overlay" role="dialog" aria-modal="true" aria-labelledby="pause-title">
          <div className="pb-panel pb-pause-card">
            <h2 id="pause-title" className="pb-heading justify-center">
              <UiIcon id="pause" className="h-6 w-6" /> Paused
            </h2>
            <p className="pb-note text-center">{modeLabel}</p>
            <PixelButton onClick={() => setPaused(false)} className="w-full justify-center">
              <span ref={resumeRef} tabIndex={-1} className="flex items-center gap-2 outline-none">
                <UiIcon id="play" className="h-3 w-3" /> Resume
              </span>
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
    </div>
  );
};
