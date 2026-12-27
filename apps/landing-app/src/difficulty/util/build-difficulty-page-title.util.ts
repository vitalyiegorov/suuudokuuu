import { DIFFICULTY_NAMES } from "../constant/difficulty-names.constant.ts";

import type { DifficultyEnum } from "@suuudokuuu/generator";

export const buildDifficultyPageTitle = (difficulty: DifficultyEnum): string =>
  `${DIFFICULTY_NAMES[difficulty]} Sudoku`;
