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

const isScattered = ({ bounds, pieces }: CellInkType, height: number): boolean => {
  const { minX, maxX, minY, maxY } = bounds;
  const offsetX = Math.abs(minX + maxX - LAST_PIXEL) / 2;
  const offsetY = Math.abs(minY + maxY - LAST_PIXEL) / 2;

  const isWhole =
    pieces.length === 1 && minX > 0 && minY > 0 && maxX < LAST_PIXEL && maxY < LAST_PIXEL;

  return (
    !isWhole &&
    (pieces.length >= 3 ||
      maxX - minX + 1 > MAXIMUM_DIGIT_ASPECT * (maxY - minY + 1) ||
      Math.max(offsetX, offsetY) >= height / 4)
  );
};

const removeAnnotations = (cells: readonly (CellInkType | null)[], data: Uint8Array) => {
  if (!cells.some((ink) => ink !== null && !ink.isLightInk && hasAnnotation(ink))) {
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

export const readGridGlyphs = (image: RgbaImageInterface, board: WarpedBoardInterface) => {
  const cleanBoard = { ...board, mask: eraseAnnotationStrokes(board.mask) };
  const cells = readBoardInk(image, cleanBoard);
  const filled = cells.filter((ink) => ink !== null);
  const strokeHeights = filled.map((ink) => ink.strokeHeight);
  const backgroundChromas = filled.map((ink) => ink.backgroundChroma);

  strokeHeights.sort((first, second) => first - second);
  backgroundChromas.sort((first, second) => first - second);

  const minimumStrokeHeight =
    PENCIL_MARK_HEIGHT_RATIO *
    (strokeHeights[Math.floor(DIGIT_HEIGHT_QUANTILE * strokeHeights.length)] ?? 0);
  const boardChroma = backgroundChromas[Math.floor(filled.length / 2)] ?? 0;
  const digits = cells.map((ink) =>
    ink !== null && ink.strokeHeight >= minimumStrokeHeight ? ink : null,
  );

  return removeAnnotations(digits, board.mask.data).map((ink) =>
    ink === null
      ? null
      : {
          glyph: ink.glyph,
          chroma: Math.max(0, ink.chroma - Math.max(0, ink.backgroundChroma - boardChroma)),
          luma: ink.isDarkInk ? ink.luma : MAXIMUM_GRAY - ink.luma,
        },
  );
};
