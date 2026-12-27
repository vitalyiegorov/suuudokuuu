import { DifficultyEnum } from "@suuudokuuu/generator";

import { RATED_DIFFICULTY_LADDER } from "./rated-difficulty-ladder.constant.ts";

export const DIFFICULTY_LADDER: DifficultyEnum[] = [
  ...RATED_DIFFICULTY_LADDER,
  DifficultyEnum.Infinity,
];
