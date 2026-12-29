import { DifficultyEnum } from "@suuudokuuu/generator";

import { GENERATED_DIFFICULTY_LADDER } from "./generated-difficulty-ladder.constant.ts";

import type { RatedDifficultyType } from "../type/rated-difficulty.type.ts";

export const RATED_DIFFICULTY_LADDER: RatedDifficultyType[] = [
  ...GENERATED_DIFFICULTY_LADDER,
  DifficultyEnum.Hell,
];
