import { GENERATED_DIFFICULTY_LADDER } from "../../difficulty/constant/generated-difficulty-ladder.constant.ts";

import { readBookPuzzles } from "../util/read-book-puzzles.util.ts";

import { PRINTABLE_BOOKLET_SIZE } from "./printable-booklet-size.constant.ts";

import type { PrintableBookPuzzleInterface } from "../interface/printable-book-puzzle.interface.ts";

export const PRINTABLE_MIXED_BOOK_PUZZLES: PrintableBookPuzzleInterface[] =
  GENERATED_DIFFICULTY_LADDER.flatMap((difficulty) =>
    readBookPuzzles(difficulty)
      .slice(PRINTABLE_BOOKLET_SIZE)
      .map((givens) => ({ difficulty, givens })),
  );
