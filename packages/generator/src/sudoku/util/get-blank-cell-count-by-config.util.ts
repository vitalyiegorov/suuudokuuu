import type { SudokuConfigInterface } from "../interface/sudoku-config.interface.ts";

export const getBlankCellCountByConfig = (config: SudokuConfigInterface): number =>
  config.difficultyBlankCells[config.difficulty];
