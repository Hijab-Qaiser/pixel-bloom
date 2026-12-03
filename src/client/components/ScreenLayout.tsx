import type { ReactNode } from 'react';
import type { UiIconId } from '../art/icons';
import { BORDER_PALETTE } from '../welcome/palette';
import { BORDER_ROWS } from '../welcome/pixelMaps';
import { pixelDataUrl } from '../welcome/pixels';
import { SoundToggle } from './SoundToggle';
import { AlertDot, UiIcon } from './ui';

const BORDER_IMAGE = pixelDataUrl(BORDER_ROWS, BORDER_PALETTE);

/** The welcome screen's butterfly & rosebud strip, in a slimmer size. */
export const ButterflyStrip = ({ className }: { className?: string }) => (
  <div aria-hidden className={`pb-strip ${className ?? ''}`} style={{ backgroundImage: BORDER_IMAGE }} />
);

type ScreenHeaderProps = {
  title: string;
  icon: UiIconId;
  /** Right-hand slot, e.g. a Claim All button or shard balance. */
  action?: ReactNode;
};

export const ScreenHeader = ({ title, icon, action }: ScreenHeaderProps) => (
  <header className="flex items-end justify-between gap-3 px-4 pt-4 pb-2">
    <h1 className="pb-heading">
      <UiIcon id={icon} className="h-6 w-6 shrink-0" />
      <span>{title}</span>
    </h1>
    <div className="flex shrink-0 items-center gap-2">
      {action}
      <SoundToggle />
    </div>
  </header>
);

export type Tab<T extends string> = {
  id: T;
  label: string;
  /** Small second line, e.g. "Coming soon". */
  note?: string;
  disabled?: boolean;
  alert?: boolean;
};

type BottomBarProps<T extends string> = {
  onBack: () => void;
  tabs?: readonly Tab<T>[];
  active?: T;
  onTab?: (id: T) => void;
};

export const BottomBar = <T extends string>({ onBack, tabs, active, onTab }: BottomBarProps<T>) => (
  <nav className="pb-bottombar" aria-label="Screen navigation">
    <button type="button" className="pb-back" onClick={onBack} aria-label="Back">
      <UiIcon id="back" className="h-6 w-6" />
    </button>
    {tabs && tabs.length > 0 && (
      <div className="pb-tabs" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === active}
            disabled={tab.disabled}
            className={`pb-tab ${tab.id === active ? 'is-active' : ''}`}
            onClick={() => onTab?.(tab.id)}
          >
            <span>{tab.label}</span>
            {tab.note && <span className="pb-tab-note">{tab.note}</span>}
            {tab.alert && <AlertDot className="absolute -top-1.5 right-0.5" />}
          </button>
        ))}
      </div>
    )}
  </nav>
);

type ScreenLayoutProps = {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
};

/** Header on top, scrolling body, bottom bar pinned — mirrors the reference layout. */
export const ScreenLayout = ({ header, footer, children }: ScreenLayoutProps) => (
  <div className="flex h-full min-h-0 flex-col">
    {header}
    <div className="pb-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-4">{children}</div>
    {footer}
  </div>
);
