import { Difficulties } from "../constant/difficulties.constant.ts";

import type { DifficultyEnum } from "@suuudokuuu/generator";

const difficulties: readonly string[] = Difficulties;

export const isDifficulty = (value: string): value is DifficultyEnum =>
  difficulties.includes(value);
