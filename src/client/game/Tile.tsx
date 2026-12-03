import { memo, type CSSProperties } from 'react';
import type { ThemeId } from '../../shared/game';
import { getShape } from '../../shared/puzzle/shapes';
import { ITEM_GRID } from '../themes/types';
import { kindLook, type TileLook } from '../themes';

/** Largest whole-multiple icon that fits a cell with a little breathing room. */
const iconSizeFor = (cellPx: number) => ITEM_GRID * Math.max(1, Math.floor((cellPx - 6) / ITEM_GRID));

type CssVars = CSSProperties & Record<`--${string}`, string>;

/** Tile colours, bevel and icon placed on whole pixels (no half-pixel blur). */
const tileStyle = (look: TileLook, cellPx: number): CssVars => {
  const iconPx = iconSizeFor(cellPx);
  const offset = Math.floor((cellPx - iconPx) / 2);
  return {
    '--tile': look.fill,
    '--tile-light': look.light,
    '--tile-dark': look.dark,
    '--bevel': cellPx >= 30 ? '3px' : '2px',
    backgroundImage: look.icon,
    backgroundSize: `${iconPx}px ${iconPx}px`,
    backgroundPosition: `${offset}px ${offset}px`,
  };
};

type TileProps = {
  look: TileLook;
  /** The cell's size in px; the icon snaps to a whole multiple inside it. */
  cellPx: number;
  className?: string;
};

/** One filled puzzle cell: tile colour, pixel bevel and the theme item icon. */
export const Tile = memo(({ look, cellPx, className }: TileProps) => (
  <span aria-hidden className={`pb-piece-tile ${className ?? ''}`} style={tileStyle(look, cellPx)} />
));
Tile.displayName = 'Tile';

type PieceViewProps = {
  shapeId: string;
  kind: number;
  themeId: ThemeId;
  cellPx: number;
  gap: number;
  className?: string;
};

/** A whole piece drawn on its own little grid (tray slots and the drag ghost). */
export const PieceView = memo(({ shapeId, kind, themeId, cellPx, gap, className }: PieceViewProps) => {
  const shape = getShape(shapeId);
  const look = kindLook(themeId, kind);
  const style: CSSProperties = {
    gridTemplateColumns: `repeat(${shape.cols}, ${cellPx}px)`,
    gridTemplateRows: `repeat(${shape.rows}, ${cellPx}px)`,
    gap: `${gap}px`,
  };
  return (
    <span className={`pb-piece ${className ?? ''}`} style={style} aria-hidden>
      {shape.cells.map(([row, col]) => (
        <span key={`${row}-${col}`} style={{ gridRow: row + 1, gridColumn: col + 1 }} className="pb-piece-cell">
          <Tile look={look} cellPx={cellPx} />
        </span>
      ))}
    </span>
  );
});
PieceView.displayName = 'PieceView';
