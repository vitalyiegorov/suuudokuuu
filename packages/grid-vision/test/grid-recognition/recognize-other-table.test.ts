import { describe, expect, it } from "bun:test";

import { createCanvas } from "@napi-rs/canvas";

import { GridRecognitionKindEnum, recognizeGrid } from "../../src/index.ts";

const TILTS = [0, 0.04, -0.09];
const STYLES = [
  [1, false],
  [1, true],
  [3, false],
  [3, true],
] as const;
const IMAGE_SIZE = 600;
const TABLE_SIZE = 480;
const THIN_LINE_WIDTH = 2;
const THICK_LINE_WIDTH = 5;

const drawTable = (
  [columns, rows]: readonly [number, number],
  tilt: number,
  [thickLineStep, hasDigits]: readonly [number, boolean],
) => {
  const canvas = createCanvas(IMAGE_SIZE, IMAGE_SIZE);
  const context = canvas.getContext("2d");
  const cellSize = TABLE_SIZE / Math.max(columns, rows);
  const width = columns * cellSize;
  const height = rows * cellSize;

  context.fillStyle = "rgb(238, 236, 230)";
  context.fillRect(0, 0, IMAGE_SIZE, IMAGE_SIZE);
  context.translate(IMAGE_SIZE / 2, IMAGE_SIZE / 2);
  context.rotate(tilt);
  context.translate(-width / 2, -height / 2);
  context.fillStyle = "rgb(30, 30, 30)";
  context.font = `${cellSize * 0.6}px sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  for (const [count, isRow] of [
    [columns, false],
    [rows, true],
  ] as const) {
    for (let line = 0; line <= count; line += 1) {
      const isThick = thickLineStep > 1 && (line === count || line % thickLineStep === 0);
      const lineWidth = isThick ? THICK_LINE_WIDTH : THIN_LINE_WIDTH;
      const position = line * cellSize - lineWidth / 2;

      if (isRow) {
        context.fillRect(0, position, width, lineWidth);
      } else {
        context.fillRect(position, 0, lineWidth, height);
      }
    }
  }
  for (let cell = 0; hasDigits && cell < columns * rows; cell += 1) {
    if ((cell * 7) % 5 < 2) {
      context.fillText(
        `${1 + (cell % 9)}`,
        ((cell % columns) + 0.5) * cellSize,
        (Math.floor(cell / columns) + 0.5) * cellSize,
      );
    }
  }

  return context.getImageData(0, 0, IMAGE_SIZE, IMAGE_SIZE);
};

describe("recognizeGrid on tables that are not sudoku boards", () => {
  it.each([
    [3, 3],
    [6, 6],
    [7, 7],
    [8, 8],
    [10, 10],
    [11, 11],
    [12, 12],
    [9, 3],
    [9, 4],
    [9, 5],
    [9, 6],
    [9, 10],
    [9, 11],
    [9, 12],
    [3, 9],
    [4, 9],
    [5, 9],
    [6, 9],
    [10, 9],
    [11, 9],
    [12, 9],
  ] as const)("should reject straight and tilted tables of %i by %i cells", (columns, rows) => {
    const kinds = TILTS.flatMap((tilt) =>
      STYLES.map((style) => recognizeGrid(drawTable([columns, rows], tilt, style)).kind),
    );

    expect(new Set(kinds)).toEqual(new Set([GridRecognitionKindEnum.GRID_NOT_FOUND]));
  });
});
