import { useSoundToggle } from '../audio/useSoundToggle';
import { UiIcon } from './ui';

/** The mute button shown on every screen. */
export const SoundToggle = ({ className }: { className?: string }) => {
  const { sound, toggle } = useSoundToggle();
  return (
    <button
      type="button"
      data-sfx="off"
      className={`pb-icon-btn ${sound ? '' : 'is-muted'} ${className ?? ''}`}
      aria-label="Sound effects"
      aria-pressed={sound}
      title={sound ? 'Sound on: tap to mute' : 'Sound off: tap to unmute'}
      onClick={() => void toggle()}
    >
      <UiIcon id={sound ? 'soundOn' : 'soundOff'} className="h-6 w-6" />
    </button>
  );
};
