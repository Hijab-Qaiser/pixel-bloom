import { useEffect, useState } from 'react';
import type { GirlFrame } from './pixelMaps';

export type WelcomePhase = 'enter' | 'wave' | 'rest';

/** How long each phase lasts, and how fast its two frames alternate. */
const PHASES: Record<WelcomePhase, { duration: number; frameMs: number }> = {
  enter: { duration: 2200, frameMs: 180 },
  wave: { duration: 1900, frameMs: 230 },
  rest: { duration: 2800, frameMs: 0 },
};

const NEXT_PHASE: Record<WelcomePhase, WelcomePhase> = {
  enter: 'wave',
  wave: 'rest',
  rest: 'wave',
};

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const frameFor = (phase: WelcomePhase, tick: number): GirlFrame => {
  if (phase === 'enter') return tick % 2 === 0 ? 'walkA' : 'walkB';
  if (phase === 'wave') return tick % 2 === 0 ? 'waveA' : 'waveB';
  return 'idle';
};

/**
 * Drives the welcome animation: walk in from the left, wave, rest, wave again.
 * With reduced motion she simply stands in place, mid-wave.
 */
export const useWelcomeSequence = (): WelcomeSequence => {
  const [reducedMotion] = useState(prefersReducedMotion);
  const [phase, setPhase] = useState<WelcomePhase>(
    reducedMotion ? 'rest' : 'enter'
  );
  const [tick, setTick] = useState(0);
  const [waveCount, setWaveCount] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const { duration, frameMs } = PHASES[phase];
    const frameTimer =
      frameMs > 0
        ? window.setInterval(() => setTick((t) => t + 1), frameMs)
        : undefined;
    const phaseTimer = window.setTimeout(() => {
      const next = NEXT_PHASE[phase];
      setTick(0);
      if (next === 'wave') setWaveCount((count) => count + 1);
      setPhase(next);
    }, duration);
    return () => {
      window.clearInterval(frameTimer);
      window.clearTimeout(phaseTimer);
    };
  }, [phase, reducedMotion]);

  return {
    phase,
    frame: reducedMotion ? 'waveA' : frameFor(phase, tick),
    hasArrived: phase !== 'enter',
    waveCount,
    reducedMotion,
  };
};

export type WelcomeSequence = {
  phase: WelcomePhase;
  frame: GirlFrame;
  hasArrived: boolean;
  waveCount: number;
  reducedMotion: boolean;
};
