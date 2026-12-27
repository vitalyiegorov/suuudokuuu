import {
  BOX_BY_CELL,
  COLUMN_BY_CELL,
  GRID_CELL_COUNT,
  GRID_SIZE,
  ROW_BY_CELL,
} from "@suuudokuuu/solver-core";

const ALL_CELLS = Array.from({ length: GRID_CELL_COUNT }, (_, cell) => cell);

export const ALL_UNIT_CELLS = Uint8Array.from(
  [ROW_BY_CELL, COLUMN_BY_CELL, BOX_BY_CELL].flatMap((unitByCell) =>
    Array.from({ length: GRID_SIZE }, (_, unit) =>
      ALL_CELLS.filter((cell) => unitByCell[cell] === unit),
    ).flat(),
  ),
);
