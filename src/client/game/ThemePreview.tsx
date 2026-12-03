import type { CSSProperties } from 'react';
import type { ThemeId } from '../../shared/game';
import { THEME_ART, tileLook } from '../themes';
import { Tile } from './Tile';

type ThemePreviewProps = {
  themeId: ThemeId;
  /** Tile size in px; icons snap to whole multiples inside it. */
  tilePx: number;
  columns?: number;
  className?: string;
};

/** The theme's eight puzzle pieces laid out like a tiny board. */
export const ThemePreview = ({ themeId, tilePx, columns = 4, className }: ThemePreviewProps) => {
  const art = THEME_ART[themeId];
  const style: CSSProperties = {
    gridTemplateColumns: `repeat(${columns}, ${tilePx}px)`,
    gridAutoRows: `${tilePx}px`,
    backgroundColor: art.board.wash,
    borderColor: art.board.frame,
  };
  return (
    <span className={`pb-theme-preview ${className ?? ''}`} style={style} aria-hidden>
      {art.items.map((item) => (
        <Tile key={item.id} look={tileLook(item)} cellPx={tilePx} />
      ))}
    </span>
  );
};
