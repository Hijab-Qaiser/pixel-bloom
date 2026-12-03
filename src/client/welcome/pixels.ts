import type { Palette } from './palette';

export type PixelRun = {
  x: number;
  y: number;
  width: number;
  color: string;
};

/** Collapses each row into horizontal runs of the same colour so the SVG stays light. */
export const toRuns = (
  rows: readonly string[],
  palette: Palette
): PixelRun[] => {
  const runs: PixelRun[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const char = row.charAt(x);
      let end = x + 1;
      while (end < row.length && row.charAt(end) === char) end += 1;
      const color = palette[char];
      if (color) runs.push({ x, y, width: end - x, color });
      x = end;
    }
  });
  return runs;
};

export const gridWidth = (rows: readonly string[]) =>
  rows.reduce((max, row) => Math.max(max, row.length), 0);

/** Builds a CSS-ready data URL, used for the repeating border strips. */
export const pixelDataUrl = (
  rows: readonly string[],
  palette: Palette
): string => {
  const rects = toRuns(rows, palette)
    .map(
      (run) =>
        `<rect x="${run.x}" y="${run.y}" width="${run.width}" height="1" fill="${run.color}"/>`
    )
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${gridWidth(rows)} ${rows.length}" shape-rendering="crispEdges">${rects}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};
