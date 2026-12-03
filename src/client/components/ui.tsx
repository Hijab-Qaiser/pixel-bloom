import type { ReactNode } from 'react';
import type { Sprite } from '../art/types';
import { ITEM_ICONS, UI_ICONS, type UiIconId } from '../art/icons';
import type { ItemId } from '../../shared/game';
import { PixelSprite } from '../welcome/pixelArt';

type IconProps = { className?: string; label?: string };

export const PixelIcon = ({ sprite, className, label }: IconProps & { sprite: Sprite }) => (
  <PixelSprite rows={sprite.rows} palette={sprite.palette} label={label} className={`pb-pixel ${className ?? ''}`} />
);

export const UiIcon = ({ id, ...rest }: IconProps & { id: UiIconId }) => (
  <PixelIcon sprite={UI_ICONS[id]} {...rest} />
);

export const ItemIcon = ({ id, ...rest }: IconProps & { id: ItemId }) => (
  <PixelIcon sprite={ITEM_ICONS[id]} {...rest} />
);

/** Fairy Shard balance pill. */
export const ShardChip = ({ amount }: { amount: number }) => (
  <span className="pb-chip" aria-label={`${amount} Fairy Shards`}>
    <ItemIcon id="fairyShard" className="h-4 w-4" />
    <span>×{amount}</span>
  </span>
);

/** Dark "x8" quantity badge. */
export const CountBadge = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className={`pb-count ${className ?? ''}`}>{children}</span>
);

/** Little "!" dot for things ready to claim. */
export const AlertDot = ({ className }: { className?: string }) => (
  <span aria-hidden className={`pb-alert ${className ?? ''}`}>
    !
  </span>
);

/** Marks features waiting on the puzzle mechanics phase. */
export const PendingTag = ({ children = 'Unlocks with gameplay' }: { children?: ReactNode }) => (
  <span className="pb-pending">{children}</span>
);

type PixelButtonProps = {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'pink' | 'lavender' | 'ghost' | 'muted';
  disabled?: boolean;
  className?: string;
  label?: string;
};

export const PixelButton = ({ children, onClick, variant = 'pink', disabled, className, label }: PixelButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    className={`pb-btn pb-btn-${variant} ${className ?? ''}`}
  >
    {children}
  </button>
);
