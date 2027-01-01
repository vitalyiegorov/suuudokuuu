import { GRID_VISION } from "../../@generic/constant/grid-vision.constant.ts";
import { adaptiveThreshold } from "../../image/util/adaptive-threshold.util.ts";

import { warpBoard } from "./warp-board.util.ts";

import type { GrayImageInterface } from "../../image/interface/gray-image.interface.ts";
import type { WarpedBoardInterface } from "../interface/warped-board.interface.ts";

const {
  CELL_SIZE,
  CELL_THRESHOLD_RADIUS,
  CELL_THRESHOLD_SENSITIVITY,
  GRID_SIZE,
  WARPED_GRID_SIZE,
} = GRID_VISION;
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

export const straightenBoard = (
  luma: GrayImageInterface,
  board: WarpedBoardInterface,
): WarpedBoardInterface => {
  const rowOffsets = findRowOffsets(board.mask.data);

  if (rowOffsets === null) {
    return board;
  }

  const gray = warpBoard(luma, board.homography, rowOffsets);

  return {
    ...board,
    gray,
    rowOffsets,
    mask: adaptiveThreshold(gray, CELL_THRESHOLD_RADIUS, CELL_THRESHOLD_SENSITIVITY),
  };
};
