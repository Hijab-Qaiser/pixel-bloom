import type { FairyId } from '../../shared/game';
import { FAIRIES } from '../../shared/game';
import { useReducedMotion } from '../app/hooks';
import { FAIRY_ART, FAIRY_FRAMES, FAIRY_SILHOUETTES } from '../fairies/fairyArt';
import { useFairyFrame } from '../fairies/useFairyFrame';
import { PixelSprite } from '../welcome/pixelArt';

type FairyAvatarProps = {
  id: FairyId;
  /** Show the delighted expression (equip / select moments). */
  happy?: boolean;
  /** Not befriended yet: draw a lilac silhouette, no animation. */
  locked?: boolean;
  /** Gentle bobbing on top of the frame animation. */
  bob?: boolean;
  className?: string;
};

export const FairyAvatar = ({ id, happy = false, locked = false, bob = false, className }: FairyAvatarProps) => {
  const reducedMotion = useReducedMotion();
  const animate = !reducedMotion && !locked;
  const frame = useFairyFrame(animate, happy && !locked);
  const fairy = FAIRIES[id];
  return (
    <div className={`pb-fairy ${bob && animate ? 'pb-bob' : ''} ${className ?? ''}`}>
      <PixelSprite
        rows={FAIRY_FRAMES[id][locked ? 'idle' : frame]}
        palette={locked ? FAIRY_SILHOUETTES[id] : FAIRY_ART[id].palette}
        label={locked ? `${fairy.name}, not befriended yet` : `${fairy.name} the ${fairy.title}`}
        className="pb-pixel h-full w-full"
      />
      {happy && !locked && animate && <span aria-hidden className="pb-sparkle-burst" />}
    </div>
  );
};
