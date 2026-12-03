/** A block-puzzle piece outline: the [row, col] offsets of its filled cells. */
export type Shape = {
  id: string;
  cells: readonly (readonly [number, number])[];
  rows: number;
  cols: number;
  /** Relative chance of being dealt. */
  weight: number;
};

/** Builds a shape from a tiny picture, e.g. ['##', '#.']. */
const shape = (id: string, weight: number, picture: readonly string[]): Shape => {
  const cells: (readonly [number, number])[] = [];
  picture.forEach((line, row) => {
    [...line].forEach((char, col) => {
      if (char === '#') cells.push([row, col]);
    });
  });
  return {
    id,
    cells,
    rows: picture.length,
    cols: Math.max(...picture.map((line) => line.length)),
    weight,
  };
};

export const SHAPES: readonly Shape[] = [
  shape('dot', 2, ['#']),
  shape('h2', 3, ['##']),
  shape('v2', 3, ['#', '#']),
  shape('h3', 3, ['###']),
  shape('v3', 3, ['#', '#', '#']),
  shape('h4', 2, ['####']),
  shape('v4', 2, ['#', '#', '#', '#']),
  shape('h5', 1, ['#####']),
  shape('v5', 1, ['#', '#', '#', '#', '#']),
  shape('sq2', 3, ['##', '##']),
  shape('sq3', 1, ['###', '###', '###']),
  shape('r23', 1, ['###', '###']),
  shape('r32', 1, ['##', '##', '##']),
  // Small corners (3 cells)
  shape('c3a', 2, ['##', '#.']),
  shape('c3b', 2, ['##', '.#']),
  shape('c3c', 2, ['#.', '##']),
  shape('c3d', 2, ['.#', '##']),
  // Big corners (5 cells)
  shape('c5a', 1, ['###', '#..', '#..']),
  shape('c5b', 1, ['###', '..#', '..#']),
  shape('c5c', 1, ['#..', '#..', '###']),
  shape('c5d', 1, ['..#', '..#', '###']),
  // L pieces (4 cells)
  shape('l4a', 1, ['#.', '#.', '##']),
  shape('l4b', 1, ['.#', '.#', '##']),
  shape('l4c', 1, ['##', '#.', '#.']),
  shape('l4d', 1, ['##', '.#', '.#']),
  shape('l4e', 1, ['###', '#..']),
  shape('l4f', 1, ['###', '..#']),
  shape('l4g', 1, ['#..', '###']),
  shape('l4h', 1, ['..#', '###']),
  // T pieces
  shape('t4a', 1, ['###', '.#.']),
  shape('t4b', 1, ['.#.', '###']),
  shape('t4c', 1, ['#.', '##', '#.']),
  shape('t4d', 1, ['.#', '##', '.#']),
  // S / Z pieces
  shape('s4a', 1, ['.##', '##.']),
  shape('s4b', 1, ['##.', '.##']),
  shape('s4c', 1, ['#.', '##', '.#']),
  shape('s4d', 1, ['.#', '##', '#.']),
];

const BY_ID = new Map(SHAPES.map((s) => [s.id, s]));

const FALLBACK: Shape = SHAPES[0] ?? shape('dot', 1, ['#']);

export const getShape = (id: string): Shape => BY_ID.get(id) ?? FALLBACK;

export const TOTAL_WEIGHT = SHAPES.reduce((sum, s) => sum + s.weight, 0);
