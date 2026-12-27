import { GRID_CELL_COUNT } from "../constant/grid-cell-count.constant.ts";

export const isValidCellIndex = (index: number) =>
  Number.isInteger(index) && index >= 0 && index < GRID_CELL_COUNT;
