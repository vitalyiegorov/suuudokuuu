import { DifficultyEnum, Sudoku, defaultSudokuConfig } from "@suuudokuuu/generator";
import { getHellCorpusRecord, hellCorpusSize } from "@suuudokuuu/hell-corpus";

import { isDefined } from "@rnw-community/shared";

import { INFINITY_CORPUS_PUZZLES } from "../../difficulty/constant/infinity-corpus-puzzles.constant.ts";

import { readBookPuzzles } from "../util/read-book-puzzles.util.ts";

import { PRINTABLE_BOOKLET_SIZE } from "./printable-booklet-size.constant.ts";

import type { GeneratedDifficultyType } from "../../difficulty/type/generated-difficulty.type.ts";

const toBookPuzzles = ([first, ...rest]: string[]): [string, ...string[]] => {
  if (!isDefined(first) || rest.length !== PRINTABLE_BOOKLET_SIZE - 1) {
    throw new RangeError(`A printable book needs ${PRINTABLE_BOOKLET_SIZE} puzzles`);
  }

  return [first, ...rest];
};

const toGeneratedPuzzles = (difficulty: GeneratedDifficultyType): [string, ...string[]] =>
  toBookPuzzles(readBookPuzzles(difficulty).slice(0, PRINTABLE_BOOKLET_SIZE));

const toGivens = (puzzle: string): string =>
  Sudoku.fromString(puzzle, defaultSudokuConfig).toString();

export const PRINTABLE_BOOKLET_PUZZLES: Record<DifficultyEnum, [string, ...string[]]> = {
  [DifficultyEnum.Newbie]: toGeneratedPuzzles(DifficultyEnum.Newbie),
  [DifficultyEnum.Easy]: toGeneratedPuzzles(DifficultyEnum.Easy),
  [DifficultyEnum.Medium]: toGeneratedPuzzles(DifficultyEnum.Medium),
  [DifficultyEnum.Hard]: toGeneratedPuzzles(DifficultyEnum.Hard),
  [DifficultyEnum.Nightmare]: toGeneratedPuzzles(DifficultyEnum.Nightmare),
  [DifficultyEnum.Hell]: toBookPuzzles(
    Array.from({ length: PRINTABLE_BOOKLET_SIZE }, (_, index) =>
      toGivens(
        getHellCorpusRecord(Math.floor((index * hellCorpusSize) / PRINTABLE_BOOKLET_SIZE)).puzzle,
      ),
    ),
  ),
  [DifficultyEnum.Infinity]: toBookPuzzles(
    INFINITY_CORPUS_PUZZLES.slice(0, PRINTABLE_BOOKLET_SIZE).map((entry) => toGivens(entry.puzzle)),
  ),
};
