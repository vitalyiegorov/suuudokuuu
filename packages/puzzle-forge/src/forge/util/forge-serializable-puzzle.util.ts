import { PUZZLE_FORGE_MAX_ATTEMPTS } from "../constant/puzzle-forge-max-attempts.constant.ts";

import { forgePuzzle } from "./forge-puzzle.util.ts";

import type { SerializedPuzzleInterface } from "../interface/serialized-puzzle.interface.ts";
import type { DifficultyEnum } from "@suuudokuuu/generator";

export const forgeSerializablePuzzle = (
  difficulty: DifficultyEnum,
  seed?: number,
): SerializedPuzzleInterface => {
  const { sudoku, rating, isRatingCeiling } = forgePuzzle(
    difficulty,
    PUZZLE_FORGE_MAX_ATTEMPTS,
    seed,
  );

  return {
    sudokuString: sudoku.toString(),
    solutionString: sudoku.FullField.flatMap((row) => row.map((cell) => cell.value)).join(""),
    rating,
    isRatingCeiling,
  };
};
