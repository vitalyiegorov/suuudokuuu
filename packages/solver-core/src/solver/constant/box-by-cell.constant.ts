import { GRID_BOX_SIZE } from "./grid-box-size.constant.ts";
import { GRID_SIZE } from "./grid-size.constant.ts";
import { ROW_BY_CELL } from "./row-by-cell.constant.ts";

export const BOX_BY_CELL: readonly number[] = ROW_BY_CELL.map(
  (row, cell) =>
    Math.floor(row / GRID_BOX_SIZE) * GRID_BOX_SIZE +
    Math.floor((cell % GRID_SIZE) / GRID_BOX_SIZE),
);
