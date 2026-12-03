import { THEME_IDS, THEMES } from '../../shared/game';
import { usePlayer } from '../app/playerContext';
import { BottomBar, ScreenHeader, ScreenLayout } from '../components/ScreenLayout';
import { UiIcon } from '../components/ui';
import { ThemePreview } from '../game/ThemePreview';
import { THEME_ART } from '../themes';

export const ThemesScreen = ({ onBack }: { onBack: () => void }) => {
  const { snapshot, setTheme } = usePlayer();
  const selected = snapshot.profile.themeId;

  return (
    <ScreenLayout
      header={<ScreenHeader title="Themes" icon="themes" />}
      footer={<BottomBar onBack={onBack} tabs={[{ id: 'pieces', label: 'Puzzle pieces' }]} active="pieces" />}
    >
      <div className="mx-auto max-w-xl pt-2">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3" role="radiogroup" aria-label="Themes">
          {THEME_IDS.map((id) => {
            const isSelected = id === selected;
            const theme = THEMES[id];
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={`${theme.name}: ${theme.tagline}. Pieces: ${THEME_ART[id].items.map((item) => item.name).join(', ')}`}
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
                <ThemePreview themeId={id} tilePx={26} className="self-center" />
                <span className="pb-theme-name">{theme.name}</span>
                <span className="pb-theme-tagline">{theme.tagline}</span>
              </button>
            );
          })}
        </div>
        <p className="pb-note mt-5 text-center">Your theme dresses every puzzle piece and the board. Switch anytime, even mid-game from the pause menu.</p>
      </div>
    </ScreenLayout>
  );
};
