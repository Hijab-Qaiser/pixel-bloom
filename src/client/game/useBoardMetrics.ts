import { useLayoutEffect, useRef, useState } from 'react';
import { BOARD_SIZE } from '../../shared/puzzle/board';
import type { Shape } from '../../shared/puzzle/shapes';

export const CELL_GAP = 3;
export const BOARD_PAD = 6;
/** Frame border drawn around the board (see .pb-board). */
const FRAME = 4;
/** Room between board and tray. */
const STACK_SPACING = 14;
/** Horizontal padding of the play area and the gap between tray slots. */
const SIDE_PAD = 16;
const SLOT_GAP = 8;
/** Inner padding of a tray slot. */
const SLOT_PAD = 12;
export const TRAY_GAP = 2;
const MIN_CELL = 22;
const MAX_CELL = 58;
/** Tray pieces may grow to this share of a board cell. */
const TRAY_RATIO = 0.78;

export type BoardMetrics = {
  /** Board cell size in whole pixels. */
  cell: number;
  /** Tray cell size for pieces up to 3 cells long. */
  trayCell: number;
  slotWidth: number;
  slotHeight: number;
};

const boardSize = (cell: number) => BOARD_SIZE * cell + (BOARD_SIZE - 1) * CELL_GAP + 2 * BOARD_PAD + 2 * FRAME;

const span = (cells: number, cell: number) => cells * cell + (cells - 1) * TRAY_GAP;

/**
 * Picks the biggest board that leaves room for a generous tray. Slots are a
 * third of the width; pieces up to 3 long fill them at `trayCell`, longer
 * ones shrink to fit (see trayCellFor).
 */
export const computeMetrics = (width: number, height: number): BoardMetrics => {
  const slotWidth = Math.max(60, Math.floor((width - SIDE_PAD - 2 * SLOT_GAP) / 3));
  const trayFromWidth = Math.floor((slotWidth - SLOT_PAD - 2 * TRAY_GAP) / 3);
  for (let cell = MAX_CELL; cell > MIN_CELL; cell -= 1) {
    if (boardSize(cell) > width - SIDE_PAD) continue;
    const trayCell = Math.max(12, Math.min(trayFromWidth, Math.floor(cell * TRAY_RATIO)));
    const slotHeight = span(3, trayCell) + SLOT_PAD;
    if (boardSize(cell) + STACK_SPACING + slotHeight <= height) {
      return { cell, trayCell, slotWidth: Math.min(slotWidth, Math.max(slotHeight, span(4, trayCell) + SLOT_PAD)), slotHeight };
    }
  }
  const trayCell = Math.max(12, Math.min(trayFromWidth, Math.floor(MIN_CELL * TRAY_RATIO)));
  return { cell: MIN_CELL, trayCell, slotWidth, slotHeight: span(3, trayCell) + SLOT_PAD };
};

/** Cell size for a tray piece: full size up to 3 long, longer pieces shrink to fit the slot. */
export const trayCellFor = (shape: Shape, metrics: BoardMetrics) => {
  const fitWide = Math.floor((metrics.slotWidth - SLOT_PAD - (shape.cols - 1) * TRAY_GAP) / shape.cols);
  const fitTall = Math.floor((metrics.slotHeight - SLOT_PAD - (shape.rows - 1) * TRAY_GAP) / shape.rows);
  return Math.max(8, Math.min(metrics.trayCell, fitWide, fitTall));
};

/** Measures the play area and picks crisp, whole-pixel sizes for it. */
export const useBoardMetrics = () => {
  const areaRef = useRef<HTMLDivElement>(null);
  const [metrics, setMetrics] = useState<BoardMetrics>(() => computeMetrics(360, 520));

  useLayoutEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    const update = () => {
      const next = computeMetrics(area.clientWidth, area.clientHeight - 12);
      setMetrics((prev) =>
        prev.cell === next.cell && prev.trayCell === next.trayCell && prev.slotWidth === next.slotWidth && prev.slotHeight === next.slotHeight
          ? prev
          : next
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  return { areaRef, metrics };
};
