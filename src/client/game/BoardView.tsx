import { memo, type CSSProperties, type Ref } from 'react';
import type { ThemeId } from '../../shared/game';
import { BOARD_SIZE, EMPTY, cellIndex } from '../../shared/puzzle/board';
import type { ClearEvent } from '../../shared/puzzle/game';
import { kindLook } from '../themes';
import { planClear } from './clearFx';
import { Tile } from './Tile';

export type BoardPreview = {
  /** Cells the dragged piece would cover. */
  cells: ReadonlySet<number>;
  kind: number;
  /** Cells in rows/columns that this placement would clear. */
  clears: ReadonlySet<number>;
  /** False for the keyboard cursor sitting on a spot that doesn't fit. */
  valid: boolean;
};

/** Cells highlighted while aiming a Bomb or Line Bomb. */
export type BoardTarget = ReadonlySet<number>;

type BoardViewProps = {
  board: readonly number[];
  themeId: ThemeId;
  cellPx: number;
  gap: number;
  pad: number;
  preview: BoardPreview | null;
  target: BoardTarget | null;
  flash: ClearEvent | null;
  /** Reduced motion: tiles simply vanish, no beams or sparkles. */
  calm: boolean;
  interactive: boolean;
  onCellTap: (row: number, col: number) => void;
  boardRef: Ref<HTMLDivElement>;
};

const ROWS = Array.from({ length: BOARD_SIZE }, (_, i) => i);

type CssVars = CSSProperties & Record<`--${string}`, string>;

const SPARK_TONES = ['is-accent', 'is-gold', 'is-white'];

export const BoardView = memo(
  ({ board, themeId, cellPx, gap, pad, preview, target, flash, calm, interactive, onCellTap, boardRef }: BoardViewProps) => {
    const step = cellPx + gap;
    const plan = flash && !calm ? planClear(flash) : null;
    /** Pixel position of a point given in cells (0.5 = middle of the first cell). */
    const at = (cells: number) => pad + cells * step - gap / 2;
    const span = BOARD_SIZE * step - gap;
    const gridStyle: CSSProperties = {
      gridTemplateColumns: `repeat(${BOARD_SIZE}, ${cellPx}px)`,
      gridTemplateRows: `repeat(${BOARD_SIZE}, ${cellPx}px)`,
      gap: `${gap}px`,
      padding: `${pad}px`,
    };
    const ghostLook = preview ? kindLook(themeId, preview.kind) : null;

    return (
      <div ref={boardRef} className="pb-board" style={gridStyle} role="grid" aria-label="Puzzle board, 8 by 8">
        {ROWS.map((row) =>
          ROWS.map((col) => {
            const index = cellIndex(row, col);
            const kind = board[index] ?? EMPTY;
            const ghost = preview?.cells.has(index) ?? false;
            const blocked = ghost && preview?.valid === false;
            const clearing = preview?.clears.has(index) ?? false;
            const aimed = target?.has(index) ?? false;
            return (
              <span
                key={index}
                role="gridcell"
                aria-label={`Row ${row + 1}, column ${col + 1}: ${kind === EMPTY ? 'empty' : kindLook(themeId, kind).name}`}
                className={`pb-cell ${clearing ? 'is-clearing' : ''} ${aimed ? 'is-aimed' : ''} ${blocked ? 'is-blocked' : ''} ${interactive ? 'is-interactive' : ''}`}
                onClick={interactive ? () => onCellTap(row, col) : undefined}
              >
                {kind !== EMPTY && <Tile look={kindLook(themeId, kind)} cellPx={cellPx} />}
                {ghost && ghostLook && !blocked && <Tile look={ghostLook} cellPx={cellPx} className="is-ghost" />}
              </span>
            );
          })
        )}

        {/* Line clear: the lines flash in a quick chain, their tiles pop outward
            from the centre and sparkles burst off each line, all on one clock. */}
        {plan && flash && (
          <span key={flash.id} className={`pb-flash-layer ${plan.lines >= 2 ? 'is-multi' : ''}`} aria-hidden>
            {plan.beams.map(({ axis, index, delayMs }) => {
              const style: CSSProperties =
                axis === 'row'
                  ? { left: pad, top: pad + index * step, width: span, height: cellPx, animationDelay: `${delayMs}ms` }
                  : { left: pad + index * step, top: pad, width: cellPx, height: span, animationDelay: `${delayMs}ms` };
              return <span key={`${axis}-${index}`} className={`pb-clear-beam is-${axis}`} style={style} />;
            })}
            {plan.cells.map(({ index, kind, delayMs }) => {
              const style: CSSProperties = {
                left: pad + (index % BOARD_SIZE) * step,
                top: pad + Math.floor(index / BOARD_SIZE) * step,
                width: cellPx,
                height: cellPx,
                animationDelay: `${delayMs}ms`,
              };
              return (
                <span key={index} className="pb-flash-cell" style={style}>
                  <Tile look={kindLook(themeId, kind)} cellPx={cellPx} />
                </span>
              );
            })}
            {plan.sparks.map((spark, i) => {
              const style: CssVars = {
                left: at(spark.x),
                top: at(spark.y),
                animationDelay: `${spark.delayMs}ms`,
                '--dx': `${Math.round(spark.dx * cellPx)}px`,
                '--dy': `${Math.round(spark.dy * cellPx)}px`,
              };
              return <span key={i} className={`pb-clear-spark ${SPARK_TONES[spark.tone] ?? ''}`} style={style} />;
            })}
          </span>
        )}
      </div>
    );
  }
);
BoardView.displayName = 'BoardView';
