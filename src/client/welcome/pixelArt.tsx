import { useMemo } from 'react';
import type { Palette } from './palette';
import { gridWidth, toRuns } from './pixels';

type PixelSpriteProps = {
  rows: readonly string[];
  palette: Palette;
  className?: string | undefined;
  label?: string | undefined;
};

export const PixelSprite = ({
  rows,
  palette,
  className,
  label,
}: PixelSpriteProps) => {
  const runs = useMemo(() => toRuns(rows, palette), [rows, palette]);
  return (
    <svg
      viewBox={`0 0 ${gridWidth(rows)} ${rows.length}`}
      shapeRendering="crispEdges"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {runs.map((run) => (
        <rect
          key={`${run.x}-${run.y}`}
          x={run.x}
          y={run.y}
          width={run.width}
          height={1}
          fill={run.color}
        />
      ))}
    </svg>
  );
};
