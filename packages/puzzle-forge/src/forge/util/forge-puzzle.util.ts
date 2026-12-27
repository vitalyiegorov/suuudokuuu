import { Sudoku, defaultSudokuConfig } from "@suuudokuuu/generator";
import { pickHellPuzzleRecord, pickInfinityPuzzle } from "@suuudokuuu/hell-corpus";
import { ratePuzzle } from "@suuudokuuu/rating";
import { createSeededRandom } from "@suuudokuuu/solver-core";

import { isDefined } from "@rnw-community/shared";

import { DIFFICULTY_BANDS } from "../../band/constant/difficulty-bands.constant.ts";
import { PuzzleCorpusEnum } from "../../band/enum/puzzle-corpus.enum.ts";
import { createPuzzleBandMatcher } from "../../band/util/create-puzzle-band-matcher.util.ts";
import { PUZZLE_FORGE_MAX_ATTEMPTS } from "../constant/puzzle-forge-max-attempts.constant.ts";

import type { DifficultyBandInterface } from "../../band/interface/difficulty-band.interface.ts";
import type { PuzzleBandMatchInterface } from "../../band/interface/puzzle-band-match.interface.ts";
import type { ForgedPuzzleInterface } from "../interface/forged-puzzle.interface.ts";
import type { DifficultyEnum, SudokuConfigInterface } from "@suuudokuuu/generator";
import type { RatedCorpusPuzzleInterface } from "@suuudokuuu/hell-corpus";
import type { SeededRandomType } from "@suuudokuuu/solver-core";

const PUZZLE_FORGE_SEED_RANGE = 0x1_0000_0000;

interface AttemptInterface {
  readonly sudoku: Sudoku;
  readonly match: PuzzleBandMatchInterface;
}

const corpusPickers: Record<
  PuzzleCorpusEnum,
  (random: SeededRandomType) => RatedCorpusPuzzleInterface
> = {
  [PuzzleCorpusEnum.HELL]: pickHellPuzzleRecord,
  [PuzzleCorpusEnum.INFINITY]: pickInfinityPuzzle,
};

const createBandConfig = (
  difficulty: DifficultyEnum,
  band: DifficultyBandInterface,
): SudokuConfigInterface => ({
  ...defaultSudokuConfig,
  difficultyBlankCells: {
    ...defaultSudokuConfig.difficultyBlankCells,
    [difficulty]: band.blankCells,
  },
});

const createAttempt = (
  config: SudokuConfigInterface,
  difficulty: DifficultyEnum,
  matchBand: (sudoku: Sudoku) => PuzzleBandMatchInterface,
): AttemptInterface => {
  const sudoku = new Sudoku(config);

  sudoku.create(difficulty);

  return { sudoku, match: matchBand(sudoku) };
};

const createAttemptRandom = (attemptSeedRandom: SeededRandomType): SeededRandomType =>
  createSeededRandom(Math.floor(attemptSeedRandom() * PUZZLE_FORGE_SEED_RANGE));

const forgeCorpusPuzzle = (corpus: PuzzleCorpusEnum, seed: number): ForgedPuzzleInterface => {
  const { puzzle, rating, isCeiling } = corpusPickers[corpus](createSeededRandom(seed));

  return {
    sudoku: Sudoku.fromString(puzzle, defaultSudokuConfig),
    isInBand: true,
    rating,
    isRatingCeiling: isCeiling,
  };
};

export const forgePuzzle = (
  difficulty: DifficultyEnum,
  maxAttempts: number = PUZZLE_FORGE_MAX_ATTEMPTS,
  seed: number = Math.floor(Math.random() * PUZZLE_FORGE_SEED_RANGE),
): ForgedPuzzleInterface => {
  const band = DIFFICULTY_BANDS[difficulty];

  if (isDefined(band.corpus)) {
    return forgeCorpusPuzzle(band.corpus, seed);
  }

  const config = createBandConfig(difficulty, band);
  const matchBand = createPuzzleBandMatcher(band);
  const attemptSeedRandom = createSeededRandom(seed);
  let bestAttempt = createAttempt(
    { ...config, random: createAttemptRandom(attemptSeedRandom) },
    difficulty,
    matchBand,
  );

  for (let attempt = 1; attempt < maxAttempts && !bestAttempt.match.isWithinBand; attempt += 1) {
    const attemptResult = createAttempt(
      { ...config, random: createAttemptRandom(attemptSeedRandom) },
      difficulty,
      matchBand,
    );

    if (
      attemptResult.match.isWithinBand ||
      (attemptResult.match.isAboveSimplerLadder && !bestAttempt.match.isAboveSimplerLadder)
    ) {
      bestAttempt = attemptResult;
    }
  }

  const { rating, isCeiling } = ratePuzzle(bestAttempt.sudoku.toString());

  return {
    sudoku: bestAttempt.sudoku,
    isInBand: bestAttempt.match.isWithinBand,
    rating,
    isRatingCeiling: isCeiling,
  };
};
