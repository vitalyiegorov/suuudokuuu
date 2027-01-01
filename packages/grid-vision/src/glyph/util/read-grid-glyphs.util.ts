import { GRID_VISION } from "../../@generic/constant/grid-vision.constant.ts";
import { CROP_SIZE } from "../constant/crop-size.constant.ts";

import { eraseAnnotationStrokes } from "./erase-annotation-strokes.util.ts";
import { readBoardInk } from "./read-board-ink.util.ts";

import type { WarpedBoardInterface } from "../../board/interface/warped-board.interface.ts";
import type { RgbaImageInterface } from "../../image/interface/rgba-image.interface.ts";

const { CELL_SIZE, GRID_SIZE, MAXIMUM_GRAY, WARPED_GRID_SIZE } = GRID_VISION;
const PENCIL_MARK_HEIGHT_RATIO = 0.6;
const DIGIT_HEIGHT_QUANTILE = 0.9;
const MINIMUM_CORE_RATIO = 0.4;
const MAXIMUM_DIGIT_ASPECT = 0.8;
const LAST_PIXEL = CROP_SIZE - 1;
const SLOT_OFFSET = Math.round(CELL_SIZE / 3);
const SLOT_CENTERS = [-SLOT_OFFSET, 0, SLOT_OFFSET];
const BOX_INSET = Math.floor(SLOT_OFFSET / 2);
const SIDE_RADIUS = BOX_INSET - 1;
const SIDE_SEARCH_RADIUS = 2;
const MINIMUM_THIN_PIXELS = 4;
const MINIMUM_BOXES = 3;

const hasBoxSide = (data: Uint8Array, center: number, along: number): boolean => {
  const across = along === 1 ? WARPED_GRID_SIZE : 1;

  for (let band = -SIDE_SEARCH_RADIUS; band < SIDE_SEARCH_RADIUS; band += 1) {
    const start = center + band * across;
    let thin = 0;
    let offset = -SIDE_RADIUS;

    while (offset < SIDE_RADIUS) {
      const index = start + offset * along;

      if (data[index] !== 1) {
        break;
      }

      if (data[index - 3 * across] === 0 && data[index + 3 * across] === 0) {
        thin += 1;
      }

      offset += 1;
    }

    if (offset === SIDE_RADIUS && thin >= MINIMUM_THIN_PIXELS) {
      return true;
    }
  }

  return false;
};

const hasBox = (data: Uint8Array, cell: number): boolean => {
  const x = (cell % GRID_SIZE) * CELL_SIZE + CELL_SIZE / 2;
  const y = Math.floor(cell / GRID_SIZE) * CELL_SIZE + CELL_SIZE / 2;
  const stride = WARPED_GRID_SIZE;

  for (const row of SLOT_CENTERS) {
    for (const column of SLOT_CENTERS) {
      const center = (y + row) * stride + x + column;

      if (
        (row < 0 || hasBoxSide(data, center - BOX_INSET * stride, 1)) &&
        (row > 0 || hasBoxSide(data, center + BOX_INSET * stride, 1)) &&
        (column < 0 || hasBoxSide(data, center - BOX_INSET, stride)) &&
        (column > 0 || hasBoxSide(data, center + BOX_INSET, stride))
      ) {
        return true;
      }
    }
  }

  return false;
};

type CellInkType = NonNullable<ReturnType<typeof readBoardInk>[number]>;

const hasAnnotation = ({ pieces }: CellInkType): boolean =>
  pieces.some(
    ({ minX, minY, maxX, maxY }) =>
      ((minX === 0 || maxX === LAST_PIXEL) && (minY === 0 || maxY === LAST_PIXEL)) ||
      pieces.some(
        (inside) =>
          inside.minX > minX && inside.maxX < maxX && inside.minY > minY && inside.maxY < maxY,
      ),
  );

const countCorePixels = (data: Uint8Array, cell: number, height: number): number => {
  const centerX = (cell % GRID_SIZE) * CELL_SIZE + CELL_SIZE / 2;
  const centerY = Math.floor(cell / GRID_SIZE) * CELL_SIZE + CELL_SIZE / 2;
  const halfWidth = Math.round(height / 4);
  const halfHeight = Math.round(height / 2);
  const stride = WARPED_GRID_SIZE;
  let count = 0;

  for (let y = centerY - halfHeight; y < centerY + halfHeight; y += 1) {
    const center = y * stride + centerX;

    for (let pixel = center - halfWidth; pixel < center + halfWidth; pixel += 1) {
      if (
        data[pixel] === 1 &&
        data[pixel - 1] === 1 &&
        data[pixel + 1] === 1 &&
        data[pixel - stride] === 1 &&
        data[pixel + stride] === 1
      ) {
        count += 1;
      }
    }
  }

  return count;
};

const isWhole = ({ bounds, pieces }: CellInkType): boolean =>
  pieces.length === 1 &&
  bounds.minX > 0 &&
  bounds.minY > 0 &&
  bounds.maxX < LAST_PIXEL &&
  bounds.maxY < LAST_PIXEL;

const isScattered = (ink: CellInkType, height: number): boolean => {
  const { bounds, pieces } = ink;
  const { minX, maxX, minY, maxY } = bounds;
  const offsetX = Math.abs(minX + maxX - LAST_PIXEL) / 2;
  const offsetY = Math.abs(minY + maxY - LAST_PIXEL) / 2;

  return (
    !isWhole(ink) &&
    (pieces.length >= 3 ||
      maxX - minX + 1 > MAXIMUM_DIGIT_ASPECT * (maxY - minY + 1) ||
      Math.max(offsetX, offsetY) >= height / 4)
  );
};

const removeAnnotations = (
  cells: readonly (CellInkType | null)[],
  data: Uint8Array,
  hasBoxes: boolean,
) => {
  if (!hasBoxes && !cells.some((ink) => ink !== null && !ink.isLightInk && hasAnnotation(ink))) {
    return cells;
  }

  const heights = cells.flatMap((ink) =>
    ink === null || ink.isLightInk ? [] : [ink.strokeHeight],
  );
  const median = Math.floor(heights.length / 2);

  heights.sort((first, second) => first - second);

  const height = heights[median] ?? 0;
  const counts = cells.map((ink, cell) =>
    ink === null || ink.isLightInk ? null : countCorePixels(data, cell, height),
  );
  const sorted = counts.filter((count) => count !== null);

  sorted.sort((first, second) => first - second);

  const minimum = MINIMUM_CORE_RATIO * (sorted[median] ?? 0);

  return cells.map((ink, cell) =>
    ink !== null && (counts[cell] ?? Infinity) < minimum && isScattered(ink, height) ? null : ink,
  );
};

const findMinimumStrokeHeight = (cells: readonly (CellInkType | null)[]): number => {
  const heights = cells.flatMap((ink) => (ink === null ? [] : [ink.strokeHeight]));

  heights.sort((first, second) => first - second);

  return (
    PENCIL_MARK_HEIGHT_RATIO * (heights[Math.floor(DIGIT_HEIGHT_QUANTILE * heights.length)] ?? 0)
  );
};

export const readGridGlyphs = (image: RgbaImageInterface, board: WarpedBoardInterface) => {
  const cleanBoard = { ...board, mask: eraseAnnotationStrokes(board.mask) };
  const readings = readBoardInk(image, cleanBoard);
  const boxes = readings.map(
    (ink, cell) => ink?.isLightInk !== true && hasBox(board.mask.data, cell),
  );
  const hasBoxes =
    readings.filter((ink, cell) => boxes[cell] === true && (ink === null || hasAnnotation(ink)))
      .length >= MINIMUM_BOXES;
  const cells = hasBoxes
    ? readings.map((ink, cell) => (boxes[cell] === true ? null : ink))
    : readings;
  const filled = cells.filter((ink) => ink !== null);
  const minimumStrokeHeight = findMinimumStrokeHeight(readings);
  const minimumWholeHeight = hasBoxes ? findMinimumStrokeHeight(filled.filter(isWhole)) : Infinity;
  const backgroundChromas = filled.map((ink) => ink.backgroundChroma);

  backgroundChromas.sort((first, second) => first - second);

  const boardChroma = backgroundChromas[Math.floor(filled.length / 2)] ?? 0;
  const digits = cells.map((ink) =>
    ink !== null &&
    (ink.strokeHeight >= minimumStrokeHeight ||
      (ink.strokeHeight >= minimumWholeHeight && isWhole(ink)))
      ? ink
      : null,
  );

  return removeAnnotations(digits, board.mask.data, hasBoxes).map((ink) =>
    ink === null
      ? null
      : {
          glyph: ink.glyph,
          chroma: Math.max(0, ink.chroma - Math.max(0, ink.backgroundChroma - boardChroma)),
          luma: ink.isDarkInk ? ink.luma : MAXIMUM_GRAY - ink.luma,
        },
  );
};
