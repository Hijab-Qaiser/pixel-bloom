import { useEffect, useState } from 'react';
import type { FairyFrame } from '../art/types';

const SWAY_MS = 620;
const BLINK_EVERY_MS = 3400;
const BLINK_MS = 170;

/**
 * Idle loop: alternate idle/sway, blink every few seconds.
 * `happy` overrides everything; reduced motion keeps a still pose.
 */
export const useFairyFrame = (animate: boolean, happy: boolean): FairyFrame => {
  const [sway, setSway] = useState(false);
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    if (!animate) return;
    const swayTimer = window.setInterval(() => setSway((s) => !s), SWAY_MS);
    let blinkOff: number | undefined;
    // Offset blinks a little so a row of fairies doesn't blink in unison.
    const blinkTimer = window.setInterval(
      () => {
        setBlinking(true);
        blinkOff = window.setTimeout(() => setBlinking(false), BLINK_MS);
      },
      BLINK_EVERY_MS + Math.floor(Math.random() * 900)
    );
    return () => {
      window.clearInterval(swayTimer);
      window.clearInterval(blinkTimer);
      window.clearTimeout(blinkOff);
    };
  }, [animate]);

  if (happy) return 'happy';
  if (!animate) return 'idle';
  if (blinking) return 'blink';
  return sway ? 'sway' : 'idle';
};
