import { MAX_HEARTS, nextHeartAt, settleStamina } from '../../shared/stamina';
import { useNow } from '../app/hooks';
import { usePlayer } from '../app/playerContext';
import { UiIcon } from './ui';

/** "12:05" style countdown. */
const formatCountdown = (ms: number) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
};

/** Stage hearts with the refill countdown, measured on the server's clock. */
const useHearts = () => {
  const { snapshot, clockOffset } = usePlayer();
  const now = useNow(1000).getTime() + clockOffset;
  const { hearts } = settleStamina(snapshot.profile.stamina, now);
  const next = nextHeartAt(snapshot.profile.stamina, now);
  return { hearts, nextIn: next === null ? null : formatCountdown(next - now), tracked: !snapshot.isGuest };
};

/** Five pixel hearts plus "next in 12:05". */
export const HeartsMeter = ({ className }: { className?: string }) => {
  const { hearts, nextIn, tracked } = useHearts();
  if (!tracked) return null;
  return (
    <span className={`pb-hearts ${className ?? ''}`} role="img" aria-label={`${hearts} of ${MAX_HEARTS} stage hearts${nextIn ? `, next heart in ${nextIn}` : ''}`}>
      <span className="pb-hearts-row" aria-hidden>
        {Array.from({ length: MAX_HEARTS }, (_, i) => (
          <UiIcon key={i} id={i < hearts ? 'heart' : 'heartEmpty'} className="h-3 w-3" />
        ))}
      </span>
      <span className="pb-hearts-next" aria-hidden>
        {nextIn ? `+1 in ${nextIn}` : 'Full'}
      </span>
    </span>
  );
};
