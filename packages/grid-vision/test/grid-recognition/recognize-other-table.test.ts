import { describe, expect, it } from "bun:test";

import { createCanvas } from "@napi-rs/canvas";

import { GridRecognitionKindEnum, recognizeGrid } from "../../src/index.ts";

const TILTS = [0, 0.04, -0.09];
const THICK_LINE_STEPS = [1, 3];
const IMAGE_SIZE = 600;
const TABLE_SIZE = 480;
const THIN_LINE_WIDTH = 2;
const THICK_LINE_WIDTH = 5;

const drawTable = (size: number, tilt: number, thickLineStep: number, hasDigits: boolean) => {
  const canvas = createCanvas(IMAGE_SIZE, IMAGE_SIZE);
  const context = canvas.getContext("2d");
  const cellSize = TABLE_SIZE / size;

  context.fillStyle = "rgb(238, 236, 230)";
  context.fillRect(0, 0, IMAGE_SIZE, IMAGE_SIZE);
  context.translate(IMAGE_SIZE / 2, IMAGE_SIZE / 2);
  context.rotate(tilt);
  context.translate(-TABLE_SIZE / 2, -TABLE_SIZE / 2);
  context.fillStyle = "rgb(30, 30, 30)";
  context.font = `${cellSize * 0.6}px sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  for (let line = 0; line <= size; line += 1) {
    const isThick = line === size || line % thickLineStep === 0;
    const lineWidth = isThick && thickLineStep > 1 ? THICK_LINE_WIDTH : THIN_LINE_WIDTH;
    const position = line * cellSize - lineWidth / 2;

    context.fillRect(position, 0, lineWidth, TABLE_SIZE);
    context.fillRect(0, position, TABLE_SIZE, lineWidth);
  }
  for (let cell = 0; hasDigits && cell < size * size; cell += 1) {
    if ((cell * 7) % 5 < 2) {
      context.fillText(
        `${1 + (cell % 9)}`,
        ((cell % size) + 0.5) * cellSize,
        (Math.floor(cell / size) + 0.5) * cellSize,
      );
    }
  }

  return context.getImageData(0, 0, IMAGE_SIZE, IMAGE_SIZE);
};

describe("recognizeGrid on tables that are not sudoku boards", () => {
  it.each([6, 7, 8, 10, 11, 12])("should reject straight and tilted tables of %i rows", (size) => {
    const kinds = TILTS.flatMap((tilt) =>
      THICK_LINE_STEPS.flatMap((thickLineStep) =>
        [false, true].map(
          (hasDigits) => recognizeGrid(drawTable(size, tilt, thickLineStep, hasDigits)).kind,
        ),
      ),
    );

    expect(new Set(kinds)).toEqual(new Set([GridRecognitionKindEnum.GRID_NOT_FOUND]));
  });
});
