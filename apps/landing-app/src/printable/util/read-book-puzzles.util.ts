import { PRINTABLE_BOOK_PUZZLES } from "../constant/printable-book-puzzles.constant.ts";

import type { GeneratedDifficultyType } from "../../difficulty/type/generated-difficulty.type.ts";

const PuzzlePattern = /.{81}/gu;

export const readBookPuzzles = (difficulty: GeneratedDifficultyType): string[] =>
  PRINTABLE_BOOK_PUZZLES[difficulty].match(PuzzlePattern) ?? [];
