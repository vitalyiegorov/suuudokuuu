import { GRID_VISION } from "../../@generic/constant/grid-vision.constant.ts";

import type { GrayImageInterface } from "../../image/interface/gray-image.interface.ts";

const { CELL_SIZE, GRID_SIZE, LINE_BAND, WARPED_GRID_SIZE } = GRID_VISION;
const LINE_SIDE_OFFSET = LINE_BAND + 4;

const measureStripMean = (
  board: GrayImageInterface,
  position: number,
  isVertical: boolean,
): number => {
  const size = WARPED_GRID_SIZE;
  const across = Math.min(Math.max(position, 0), size - 1);
  const { data } = board;
  const step = isVertical ? size : 1;
  const first = isVertical ? across : across * size;
  let sum = 0;

  for (let index = first; index < first + size * step; index += step) {
    sum += data[index]!;
  }

  return sum / size;
};

const measureLineDeviation = (
  board: GrayImageInterface,
  linePosition: number,
  isVertical: boolean,
): number => {
  const sides = [linePosition - LINE_SIDE_OFFSET, linePosition + LINE_SIDE_OFFSET].filter(
    (position) => position >= 0 && position < WARPED_GRID_SIZE,
  );
  const side =
    sides.reduce((total, position) => total + measureStripMean(board, position, isVertical), 0) /
    sides.length;
  const deviations = Array.from(
    { length: 2 * LINE_BAND + 1 },
    (_, bandOffset) =>
      measureStripMean(board, linePosition + bandOffset - LINE_BAND, isVertical) - side,
  );

  return deviations.reduce(
    (strongest, deviation) => (Math.abs(deviation) > Math.abs(strongest) ? deviation : strongest),
    0,
  );
};

export const hasDarkInk = (board: GrayImageInterface): boolean =>
  Array.from({ length: GRID_SIZE + 1 }, (_, line) => line * CELL_SIZE).reduce(
    (total, position) =>
      total +
      measureLineDeviation(board, position, true) +
      measureLineDeviation(board, position, false),
    0,
  ) <= 0;
