import { describe, expect, it } from "bun:test";

import { createCanvas } from "@napi-rs/canvas";

import { GridRecognitionKindEnum, recognizeGrid } from "../../src/index.ts";

const PUZZLE = "53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79";
const SOLUTION =
  "534678912672195348198342567859761423426853791713924856961537284287419635345286179";
const GRID_SIZE = 9;
const CELL_SIZE = 40;
const BOARD_CELL = 3;
const SHEET_CELLS = 15;
const FAINT_LEVEL = 240;
const CLEAR_LEVEL = 225;
const DIGIT_SIZE = 0.6;
const SHEET_SIZE = SHEET_CELLS * CELL_SIZE;

const renderSheet = (puzzle: string, sheetLevel: number, hasDarkCellLines: boolean) => {
  const canvas = createCanvas(SHEET_SIZE, SHEET_SIZE);
  const context = canvas.getContext("2d");

  context.fillStyle = "rgb(255, 255, 255)";
  context.fillRect(0, 0, SHEET_SIZE, SHEET_SIZE);
  context.fillStyle = `rgb(${sheetLevel}, ${sheetLevel}, ${sheetLevel})`;
  for (let line = 1; line < SHEET_CELLS; line += 1) {
    context.fillRect(line * CELL_SIZE, 0, 1, SHEET_SIZE);
    context.fillRect(0, line * CELL_SIZE, SHEET_SIZE, 1);
  }
  context.fillStyle = "rgb(20, 20, 20)";
  for (let line = 0; line <= GRID_SIZE; line += 1) {
    if (hasDarkCellLines || line % 3 === 0) {
      const width = line % 3 === 0 ? 3 : 1;
      const position = (BOARD_CELL + line) * CELL_SIZE - Math.floor(width / 2);

      context.fillRect(position, BOARD_CELL * CELL_SIZE, width, GRID_SIZE * CELL_SIZE);
      context.fillRect(BOARD_CELL * CELL_SIZE, position, GRID_SIZE * CELL_SIZE, width);
    }
  }
  context.font = `${CELL_SIZE * DIGIT_SIZE}px sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  Array.from(puzzle).forEach((digit, cell) => {
    if (digit !== ".") {
      context.fillText(
        digit,
        (BOARD_CELL + (cell % GRID_SIZE) + 0.5) * CELL_SIZE,
        (BOARD_CELL + Math.floor(cell / GRID_SIZE) + 0.5) * CELL_SIZE,
      );
    }
  });

  return context.getImageData(0, 0, SHEET_SIZE, SHEET_SIZE);
};

describe("recognizeGrid on a board inside a ruled sheet", () => {
  it.each([
    [PUZZLE, FAINT_LEVEL, true],
    [PUZZLE, CLEAR_LEVEL, true],
    [PUZZLE, CLEAR_LEVEL, false],
    [SOLUTION, FAINT_LEVEL, false],
  ] as const)(
    "should read %s with sheet lines of level %i, dark cell lines %s",
    (puzzleString, level, isDark) => {
      expect(recognizeGrid(renderSheet(puzzleString, level, isDark))).toMatchObject({
        kind: GridRecognitionKindEnum.RECOGNIZED,
        puzzleString,
      });
    },
  );
});
