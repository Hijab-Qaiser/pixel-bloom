import { useCallback, useEffect, useState } from 'react';
import type { GameMode, MissionScope } from '../../shared/game';

export type Screen =
  | { name: 'menu' }
  | { name: 'modes' }
  | { name: 'themes' }
  | { name: 'items' }
  | { name: 'fairies' }
  | { name: 'missions'; scope: MissionScope }
  | { name: 'settings' }
  /** `resume` continues the saved game instead of starting a new one. */
  | { name: 'play'; mode: GameMode; resume: boolean };

export type Navigation = {
  screen: Screen;
  /** Depth of the stack, handy as a transition key. */
  depth: number;
  push: (screen: Screen) => void;
  back: () => void;
  home: () => void;
};

/** A tiny stack navigator. Escape also goes back on desktop. */
export const useNavigation = (): Navigation => {
  const [stack, setStack] = useState<Screen[]>([{ name: 'menu' }]);

  const push = useCallback((screen: Screen) => setStack((s) => [...s, screen]), []);
  const back = useCallback(() => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)), []);
  const home = useCallback(() => setStack([{ name: 'menu' }]), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      // Screens that use Escape themselves (the puzzle) mark it handled.
      if (event.key === 'Escape' && !event.defaultPrevented) back();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [back]);

  return {
    screen: stack[stack.length - 1] ?? { name: 'menu' },
    depth: stack.length,
    push,
    back,
    home,
  };
};
