import { useEffect, useState } from 'react';
import { usePreferences } from './preferences';

const motionQuery = '(prefers-reduced-motion: reduce)';

/** Tracks the OS "reduce motion" preference live. */
const useSystemReducedMotion = (): boolean => {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(motionQuery).matches
  );
  useEffect(() => {
    const media = window.matchMedia(motionQuery);
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return reduced;
};

/** True when animations should be calmed: the in-game setting wins, "system" follows the OS. */
export const useReducedMotion = (): boolean => {
  const system = useSystemReducedMotion();
  const { motion } = usePreferences();
  return motion === 'reduced' || (motion === 'system' && system);
};

/** Current time, refreshed every `intervalMs` for countdowns. */
export const useNow = (intervalMs = 30_000): Date => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);
  return now;
};
