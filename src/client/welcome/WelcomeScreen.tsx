import type { MouseEvent } from 'react';
import { requestExpandedMode } from '@devvit/web/client';
import { BORDER_PALETTE, GIRL_PALETTE, HEART_ROWS } from './palette';
import { PixelSprite } from './pixelArt';
import { pixelDataUrl } from './pixels';
import {
  BORDER_ROWS,
  GIRL_BASE,
  GIRL_FRAME_PATCHES,
  type GirlFrame,
} from './pixelMaps';
import { useWelcomeSequence } from './useWelcomeSequence';

const buildFrame = (frame: GirlFrame): readonly string[] => {
  const patch = GIRL_FRAME_PATCHES[frame];
  return GIRL_BASE.map((row, index) => patch[index] ?? row);
};

const GIRL_FRAMES: Record<GirlFrame, readonly string[]> = {
  idle: buildFrame('idle'),
  walkA: buildFrame('walkA'),
  walkB: buildFrame('walkB'),
  waveA: buildFrame('waveA'),
  waveB: buildFrame('waveB'),
};

const BORDER_IMAGE = pixelDataUrl(BORDER_ROWS, BORDER_PALETTE);

const BorderStrip = () => (
  <div
    aria-hidden
    className="bloom-border shrink-0"
    style={{ backgroundImage: BORDER_IMAGE }}
  />
);

const PixelHeart = ({ className }: { className: string }) => (
  <PixelSprite rows={HEART_ROWS} palette={GIRL_PALETTE} className={className} />
);

export const WelcomeScreen = () => {
  const { frame, hasArrived, waveCount, phase, reducedMotion } =
    useWelcomeSequence();

  const start = (event: MouseEvent<HTMLButtonElement>) =>
    requestExpandedMode(event.nativeEvent, 'game');

  return (
    <div className="flex h-full min-h-full flex-col overflow-hidden bg-white">
      <BorderStrip />

      <main className="flex flex-1 items-center justify-center overflow-hidden">
        <section className="mx-auto grid w-full max-w-3xl grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-center gap-3 px-4 sm:grid-cols-2 sm:gap-6">
          {/* Left half: the avatar walks in and waves */}
          <div className="flex justify-center">
            <div
              className={`relative ${reducedMotion ? '' : 'bloom-walk-in'}`}
            >
              {phase === 'wave' && (
                <PixelHeart
                  key={waveCount}
                  className="bloom-float-heart absolute -right-[6%] top-[14%] w-[18%]"
                />
              )}
              <PixelSprite
                rows={GIRL_FRAMES[frame]}
                palette={GIRL_PALETTE}
                label="Your pixel avatar waving hello"
                className={`bloom-girl ${frame === 'walkA' ? '-translate-y-[2px]' : ''}`}
              />
              <div aria-hidden className="bloom-shadow mx-auto" />
            </div>
          </div>

          {/* Right half: title, punch line, call to action */}
          <div
            className={`bloom-copy flex flex-col items-start gap-2 sm:gap-3 ${hasArrived ? 'is-visible' : ''}`}
          >
            <p className="font-pixel text-bloom-lavender bloom-kicker">
              Welcome to
            </p>
            <h1 className="font-pixel bloom-title text-bloom-pink">
              Pixel
              <br />
              Bloom
            </h1>
            <div aria-hidden className="flex items-center gap-1.5">
              <PixelHeart className="w-3" />
              <span className="bloom-dots" />
              <PixelHeart className="w-3" />
            </div>
            <p className="font-pixel bloom-tagline text-bloom-plum">
              Little blocks.
              <br />
              Lovely victories.
            </p>
            <button
              type="button"
              className="bloom-button font-pixel mt-1"
              onClick={start}
            >
              Tap to bloom
            </button>
          </div>
        </section>
      </main>

      <BorderStrip />
    </div>
  );
};
