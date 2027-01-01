import { GRID_VISION } from "../../@generic/constant/grid-vision.constant.ts";
import { adaptiveThreshold } from "../../image/util/adaptive-threshold.util.ts";

import { warpBoard } from "./warp-board.util.ts";

import type { BinaryImageInterface } from "../../image/interface/binary-image.interface.ts";
import type { GrayImageInterface } from "../../image/interface/gray-image.interface.ts";
import type { WarpedBoardInterface } from "../interface/warped-board.interface.ts";

const {
  CELL_SIZE,
  CELL_THRESHOLD_RADIUS,
  CELL_THRESHOLD_SENSITIVITY,
  GRID_SIZE,
  LINE_BAND,
  WARPED_GRID_SIZE,
} = GRID_VISION;
const MINIMUM_LINE_CONTRAST = 0.25;
const BOX_LINES = [3, 6];

const SAMPLE_STEP = CELL_SIZE / 2;
const FIRST_SAMPLE = Math.floor(SAMPLE_STEP / 2);
const MIDDLE_SAMPLE = Math.floor((WARPED_GRID_SIZE - SAMPLE_STEP) / 2);
const SAMPLE_RADIUS = 3;
const BEND_RADIUS = 20;
const MINIMUM_LINE_SHARE = 0.6;
const MINIMUM_LINE_INK = (GRID_SIZE - 1) * (2 * SAMPLE_RADIUS + 1) * MINIMUM_LINE_SHARE;
const MAXIMUM_STEP = 6;
const MINIMUM_BEND = 7;

const measureRowShift = (data: Uint8Array, x: number): number | null => {
  const size = WARPED_GRID_SIZE;
  let best = MINIMUM_LINE_INK;
  let shift: number | null = null;

  for (let offset = -BEND_RADIUS; offset < BEND_RADIUS; offset += 1) {
    let count = 0;

    for (let line = 1; line < GRID_SIZE; line += 1) {
      const start = (line * CELL_SIZE + offset) * size + x;

      for (let pixel = start - SAMPLE_RADIUS; pixel <= start + SAMPLE_RADIUS; pixel += 1) {
        count += data[pixel] === 1 || data[pixel + size] === 1 ? 1 : 0;
      }
    }

    if (count > best) {
      shift = offset + 1;
      best = count;
    }
  }

  return shift;
};

const findRowOffsets = (data: Uint8Array): Float32Array | null => {
  const middle = measureRowShift(data, MIDDLE_SAMPLE);

  if (middle === null || Math.abs(middle) < MINIMUM_BEND) {
    return null;
  }

  const offsets = new Float32Array(WARPED_GRID_SIZE);
  let previous = 0;

  for (let x = FIRST_SAMPLE; x < WARPED_GRID_SIZE; x += SAMPLE_STEP) {
    const start = Math.max(0, x - SAMPLE_STEP);
    const shift = x === MIDDLE_SAMPLE ? middle : measureRowShift(data, x);

    if (shift === null || Math.abs(shift - previous) > MAXIMUM_STEP) {
      return null;
    }

    for (let column = start; column < x; column += 1) {
      offsets[column] = previous + ((shift - previous) * (column - start)) / (x - start);
    }

    previous = shift;
  }

  return Math.abs(previous) <= MAXIMUM_STEP
    ? offsets.fill(previous, WARPED_GRID_SIZE - FIRST_SAMPLE - 1)
    : null;
};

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

const scoreLines = (mask: BinaryImageInterface, requiredLines: readonly number[]): number => {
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

export const scoreBoard = (
  board: WarpedBoardInterface,
  source: GrayImageInterface | null,
  requiredLines: readonly number[] = BOX_LINES,
) => {
  const score = scoreLines(board.mask, requiredLines);

  if (score !== -Infinity || source === null || !board.isDarkInk) {
    return { ...board, score };
  }

  const rowOffsets = findRowOffsets(board.mask.data);

  if (rowOffsets === null) {
    return { ...board, score };
  }

  const gray = warpBoard(source, board.homography, rowOffsets);
  const mask = adaptiveThreshold(gray, CELL_THRESHOLD_RADIUS, CELL_THRESHOLD_SENSITIVITY);

  return { ...board, mask, gray, rowOffsets, score: scoreLines(mask, requiredLines) };
};
