import { describe, expect, it } from "bun:test";

import { createCanvas } from "@napi-rs/canvas";

import { GridRecognitionKindEnum, recognizeGrid } from "../../src/index.ts";

const GRID_SIZE = 9;
const SMALLEST_TABLE = 3;
const LARGEST_TABLE = 12;
const COVERED_SIZES = new Set([GRID_SIZE - 2, GRID_SIZE - 1]);
const OTHER_SIZES = Array.from(
  { length: LARGEST_TABLE - SMALLEST_TABLE + 1 },
  (_, index) => index + SMALLEST_TABLE,
).filter((size) => size !== GRID_SIZE);
const TABLES = OTHER_SIZES.flatMap((size): [number, number][] =>
  COVERED_SIZES.has(size)
    ? [[size, size]]
    : [
        [size, size],
        [GRID_SIZE, size],
        [size, GRID_SIZE],
      ],
);
const RIGHT_TILT = 0.04;
const LEFT_TILT = -0.09;
const DIGIT_SIZE = 0.6;
const TILTS = [0, RIGHT_TILT, LEFT_TILT];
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
  context.font = `${cellSize * DIGIT_SIZE}px sans-serif`;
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
  const digitCount = hasDigits ? columns * rows : 0;

  for (let cell = 0; cell < digitCount; cell += 1) {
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
  it.each(TABLES)("should reject straight and tilted tables of %i by %i cells", (columns, rows) => {
    const kinds = TILTS.flatMap((tilt) =>
      STYLES.map((style) => recognizeGrid(drawTable([columns, rows], tilt, style)).kind),
    );

    expect(new Set(kinds)).toEqual(new Set([GridRecognitionKindEnum.GRID_NOT_FOUND]));
  });
});
