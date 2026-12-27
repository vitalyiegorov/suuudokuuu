import { PUZZLE_FORGE_MAX_ATTEMPTS } from "../../forge/constant/puzzle-forge-max-attempts.constant.ts";
import { forgePuzzle } from "../../forge/util/forge-puzzle.util.ts";

import { getDailyDifficulty } from "./get-daily-difficulty.util.ts";
import { getDailyPuzzleSeed } from "./get-daily-puzzle-seed.util.ts";

import type { ForgedPuzzleInterface } from "../../forge/interface/forged-puzzle.interface.ts";

export const forgeDailyPuzzle = (
  dateString: string,
  maxAttempts: number = PUZZLE_FORGE_MAX_ATTEMPTS,
): ForgedPuzzleInterface =>
  forgePuzzle(getDailyDifficulty(dateString), maxAttempts, getDailyPuzzleSeed(dateString));
