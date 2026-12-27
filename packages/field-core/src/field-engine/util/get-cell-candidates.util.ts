import type { CellInterface, Sudoku } from "@suuudokuuu/generator";

export const getCellCandidates = (
  sudoku: Sudoku,
  cell: CellInterface,
  eliminations: readonly number[],
): number[] =>
  sudoku.getCellCandidates(cell).filter((candidate) => !eliminations.includes(candidate));
