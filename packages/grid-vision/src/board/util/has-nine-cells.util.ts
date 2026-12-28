import { GRID_VISION } from "../../@generic/constant/grid-vision.constant.ts";

import type { GrayImageInterface } from "../../image/interface/gray-image.interface.ts";
import type { PointInterface } from "../interface/point.interface.ts";

const { CELL_SIZE, GRID_SIZE, MAXIMUM_GRAY, PIXEL_CENTER } = GRID_VISION;
const SAMPLE_COUNT = 9;
const SAMPLE_INSET = 0.15;
const LINE_REACH = 6;
const PAPER_DISTANCE = 13;
const MINIMUM_LINE_DEPTH = 0.04 * MAXIMUM_GRAY;
const COVERED_SAMPLE = 6;
const MAXIMUM_EMPTY_SHARE = 0.1;
const MINIMUM_OUTSIDE_RATIO = 0.7;
const MINIMUM_OUTSIDE_DEPTH = 0.5;
const HALF_BOX_MARGIN = 0.5;
const MINIMUM_VISIBLE_SHARE = 0.4;
const MIDDLE_CELLS = [1, 4, 7];
const OUTER_CELLS = [0, 1, GRID_SIZE - 2, GRID_SIZE - 1];
const OUTSIDE_CELLS = [-1, GRID_SIZE];
const LINES = Array.from({ length: GRID_SIZE + 1 }, (_, line) => line);
const CELL_LINES = [1, 2, 4, 5, 7, 8];
const HALF_BOX_LINES = [1.5, 4.5, 7.5];
const SAMPLES = Array.from(
  { length: SAMPLE_COUNT },
  (_, sample) => SAMPLE_INSET + (sample / (SAMPLE_COUNT - 1)) * (1 - 2 * SAMPLE_INSET),
);

export const hasNineCells = (
  gray: GrayImageInterface,
  isDarkInk: boolean,
  projectPixel: (x: number, y: number) => PointInterface,
): boolean => {
  const directions = [true, false].map((isRow) => {
    const readInk = (across: number, along: number): number => {
      const { x, y } = isRow ? projectPixel(across, along) : projectPixel(along, across);
      const isInside = x >= 0 && y >= 0 && x < gray.width && y < gray.height;
      const level = isInside ? (gray.data[Math.floor(y) * gray.width + Math.floor(x)] ?? 0) : NaN;

      return isDarkInk ? -level : level;
    };
    const readLineDepth = (across: number, along: number): number => {
      const paper =
        (readInk(across - PAPER_DISTANCE, along) + readInk(across + PAPER_DISTANCE, along)) / 2;
      let ink = -Infinity;

      for (let offset = -LINE_REACH; offset <= LINE_REACH; offset += 1) {
        ink = Math.max(ink, readInk(across + offset, along));
      }

      return ink - paper || 0;
    };
    const measureLineDepth = (cell: number, line: number): number =>
      SAMPLES.map((sample) => readLineDepth(line * CELL_SIZE, (cell + sample) * CELL_SIZE)).sort(
        (first, second) => second - first,
      )[COVERED_SAMPLE] ?? 0;
    const measureLineShare = (cell: number, lines: readonly number[]): number =>
      lines.filter((line) => measureLineDepth(cell, line) >= MINIMUM_LINE_DEPTH).length /
      lines.length;
    const continuesOutside = (cell: number, line: number): boolean =>
      measureLineDepth(cell, line) >=
      Math.max(
        MINIMUM_LINE_DEPTH,
        ...MIDDLE_CELLS.map((inside) => MINIMUM_OUTSIDE_DEPTH * measureLineDepth(inside, line)),
      );
    const isInImage = (cell: number): boolean =>
      !Number.isNaN(readInk((GRID_SIZE * CELL_SIZE) / 2, (cell + PIXEL_CENTER) * CELL_SIZE));
    const measureMiddleShare = (lines: readonly number[]): number =>
      MIDDLE_CELLS.reduce((total, cell) => total + measureLineShare(cell, lines), 0) /
      MIDDLE_CELLS.length;
    const visibleShare = measureMiddleShare(LINES);

    return {
      hasEmptyCells:
        visibleShare >= MINIMUM_VISIBLE_SHARE &&
        OUTER_CELLS.some(
          (cell) => isInImage(cell) && measureLineShare(cell, LINES) <= MAXIMUM_EMPTY_SHARE,
        ),
      hasMoreCells:
        visibleShare >= MINIMUM_VISIBLE_SHARE &&
        OUTSIDE_CELLS.some(
          (cell) =>
            isInImage(cell) &&
            LINES.filter((line) => continuesOutside(cell, line)).length >=
              MINIMUM_OUTSIDE_RATIO * visibleShare * LINES.length,
        ),
      hasHalfBoxes:
        measureMiddleShare(HALF_BOX_LINES) > measureMiddleShare(CELL_LINES) + HALF_BOX_MARGIN,
    };
  });

  return !(
    directions.every(({ hasEmptyCells }) => hasEmptyCells) ||
    directions.some(({ hasMoreCells, hasHalfBoxes }) => hasMoreCells || hasHalfBoxes)
  );
};
