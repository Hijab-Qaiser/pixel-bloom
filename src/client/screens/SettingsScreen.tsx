import { MOTION_SETTINGS, type MotionSetting } from '../../shared/player';
import { usePlayer } from '../app/playerContext';
import { usePreferences } from '../app/preferences';
import { BottomBar, ScreenHeader, ScreenLayout } from '../components/ScreenLayout';
import { useSoundToggle } from '../audio/useSoundToggle';
import { UiIcon } from '../components/ui';

const MOTION_LABELS: Record<MotionSetting, { label: string; note: string }> = {
  system: { label: 'Match device', note: "Follows your device's reduce-motion setting" },
  full: { label: 'Full sparkle', note: 'All animations and celebrations' },
  reduced: { label: 'Calm', note: 'No bouncing, flashing or moving effects' },
};

export const SettingsScreen = ({ onBack }: { onBack: () => void }) => {
  const { saveSettings, snapshot } = usePlayer();
  const settings = usePreferences();
  const soundSwitch = useSoundToggle();

  return (
    <ScreenLayout header={<ScreenHeader title="Settings" icon="settings" />} footer={<BottomBar onBack={onBack} />}>
      <div className="mx-auto flex max-w-xl flex-col gap-4 pt-2">
        <section className="pb-panel pb-setting">
          <UiIcon id={settings.sound ? 'soundOn' : 'soundOff'} className="h-9 w-9 shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="pb-card-title" id="sound-label">
              Sound effects
            </span>
            <span className="pb-card-sub">Soft chimes for your moves. No music or voices.</span>
          </div>
          <button
            type="button"
            role="switch"
            data-sfx="off"
            aria-checked={settings.sound}
            aria-labelledby="sound-label"
            className={`pb-switch ${settings.sound ? 'is-on' : ''}`}
            onClick={() => void soundSwitch.toggle()}
          >
            <span>{settings.sound ? 'On' : 'Off'}</span>
          </button>
        </section>

        <section className="pb-panel pb-setting pb-setting-stack" aria-labelledby="motion-label">
          <div className="flex items-center gap-3">
            <UiIcon id="sparkle" className="h-9 w-9 shrink-0" />
            <div className="flex min-w-0 flex-col">
              <span className="pb-card-title" id="motion-label">
                Animations
              </span>
              <span className="pb-card-sub">Sparkles, fairy dances and screen effects</span>
            </div>
          </div>
          <div className="pb-choice-row" role="radiogroup" aria-labelledby="motion-label">
            {MOTION_SETTINGS.map((motion) => (
              <button
                key={motion}
                type="button"
                role="radio"
                aria-checked={settings.motion === motion}
                className={`pb-choice ${settings.motion === motion ? 'is-selected' : ''}`}
                onClick={() => void saveSettings({ ...settings, motion })}
              >
                <span className="pb-choice-label">{MOTION_LABELS[motion].label}</span>
                <span className="pb-choice-note">{MOTION_LABELS[motion].note}</span>
              </button>
            ))}
          </div>
        </section>

        <p className="pb-note text-center">
          {snapshot.isGuest ? 'Saved on this device.' : 'Saved to your garden, on every device.'}
        </p>
      </div>
    </ScreenLayout>
  );
};
