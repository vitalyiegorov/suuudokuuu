import { Sudoku, defaultSudokuConfig } from "@suuudokuuu/generator";

const { fieldSize } = defaultSudokuConfig;

export const { Field: BLANK_FIELD } = Sudoku.fromString(
  ".".repeat(fieldSize * fieldSize),
  defaultSudokuConfig,
);
