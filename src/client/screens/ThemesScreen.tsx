import { THEME_IDS, THEMES, type ThemeId } from '../../shared/game';
import { usePlayer } from '../app/playerContext';
import { BottomBar, ScreenHeader, ScreenLayout } from '../components/ScreenLayout';
import { PendingTag, UiIcon } from '../components/ui';

/** Placeholder swatches until each theme's illustrated item set arrives. */
export const ThemeSwatches = ({ themeId, className }: { themeId: ThemeId; className?: string }) => {
  const theme = THEMES[themeId];
  return (
    <span className={`pb-swatches ${className ?? ''}`} style={{ backgroundColor: theme.wash }} aria-hidden>
      {theme.swatches.map((color, index) => (
        <span key={`${color}-${index}`} className="pb-swatch" style={{ backgroundColor: color }} />
      ))}
    </span>
  );
};

export const ThemesScreen = ({ onBack }: { onBack: () => void }) => {
  const { snapshot, setTheme } = usePlayer();
  const selected = snapshot.profile.themeId;

  return (
    <ScreenLayout
      header={<ScreenHeader title="Themes" icon="themes" />}
      footer={<BottomBar onBack={onBack} tabs={[{ id: 'colors', label: 'Colors' }]} active="colors" />}
    >
      <div className="mx-auto max-w-xl pt-2">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3" role="radiogroup" aria-label="Themes">
          {THEME_IDS.map((id) => {
            const isSelected = id === selected;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`pb-panel pb-theme ${isSelected ? 'is-selected' : ''}`}
                onClick={() => {
                  if (!isSelected) void setTheme(id);
                }}
              >
                {isSelected && (
                  <span className="pb-check" aria-hidden>
                    <UiIcon id="check" className="h-3 w-3" />
                  </span>
                )}
                <ThemeSwatches themeId={id} />
                <span className="pb-theme-name">{THEMES[id].name}</span>
              </button>
            );
          })}
        </div>
        <p className="pb-note mt-5 flex flex-wrap items-center justify-center gap-2 text-center">
          <PendingTag>Illustrated item sets coming soon</PendingTag>
          <span>Each theme will bloom with its own set of puzzle pieces.</span>
        </p>
      </div>
    </ScreenLayout>
  );
};
