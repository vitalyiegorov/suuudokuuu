import { GRID_VISION } from "../../@generic/constant/grid-vision.constant.ts";

import type { BinaryImageInterface } from "../../image/interface/binary-image.interface.ts";

const { CELL_SIZE, GRID_SIZE, LINE_BAND, WARPED_GRID_SIZE } = GRID_VISION;
const MINIMUM_LINE_CONTRAST = 0.25;
const BOX_LINES = [3, 6];

const measureLineCoverage = (
  mask: BinaryImageInterface,
  linePosition: number,
  isVertical: boolean,
): number => {
  const { data } = mask;
  const size = WARPED_GRID_SIZE;
  const alongStep = isVertical ? size : 1;
  const acrossStep = isVertical ? 1 : size;
  const first = (linePosition - LINE_BAND) * acrossStep;
  const end = first + (2 * LINE_BAND + 1) * acrossStep;
  let coveredCount = 0;

  for (let along = 0; along < size; along += 1) {
    const offset = along * alongStep;

    for (let index = offset + first; index < offset + end; index += acrossStep) {
      if (data[index] === 1) {
        coveredCount += 1;
        break;
      }
    }
  }

  return coveredCount / size;
};

const measureLineContrast = (
  mask: BinaryImageInterface,
  linePosition: number,
  isVertical: boolean,
): number => {
  const clampedPosition = Math.min(
    Math.max(linePosition, LINE_BAND),
    WARPED_GRID_SIZE - 1 - LINE_BAND,
  );
  const cellCenter =
    clampedPosition + (clampedPosition < WARPED_GRID_SIZE / 2 ? CELL_SIZE / 2 : -CELL_SIZE / 2);

  return (
    measureLineCoverage(mask, clampedPosition, isVertical) -
    measureLineCoverage(mask, cellCenter, isVertical)
  );
};

export const scoreBoard = (
  mask: BinaryImageInterface,
  requiredLines: readonly number[] = BOX_LINES,
): number => {
  const hasRequiredLines = requiredLines.every(
    (line) =>
      measureLineContrast(mask, line * CELL_SIZE, true) >= MINIMUM_LINE_CONTRAST &&
      measureLineContrast(mask, line * CELL_SIZE, false) >= MINIMUM_LINE_CONTRAST,
  );
  const linePositions = Array.from({ length: GRID_SIZE + 1 }, (_, line) => line * CELL_SIZE);

  return hasRequiredLines
    ? linePositions.reduce(
        (total, position) =>
          total +
          measureLineContrast(mask, position, true) +
          measureLineContrast(mask, position, false),
        0,
      )
    : -Infinity;
};
