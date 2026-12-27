import {
  GRID_BLANK_VALUE,
  GRID_BOX_SIZE,
  GRID_SIZE,
  formatGridString,
  parseGridString,
} from "@suuudokuuu/solver-core";

import type { RatedCorpusPuzzleInterface } from "../interface/rated-corpus-puzzle.interface.ts";
import type { SeededRandomType } from "@suuudokuuu/solver-core";

const createRandomPermutation = (size: number, random: SeededRandomType): number[] => {
  const permutation = Array.from({ length: size }, (_, index) => index);

  for (let index = size - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    const swappedValue = permutation[index] ?? 0;

    permutation[index] = permutation[swapIndex] ?? 0;
    permutation[swapIndex] = swappedValue;
  }

  return permutation;
};

const TRANSPOSE_PROBABILITY = 0.5;

const createWithinBandPermutations = (random: SeededRandomType): number[][] =>
  Array.from({ length: GRID_BOX_SIZE }, () => createRandomPermutation(GRID_BOX_SIZE, random));

const buildAxisMapping = (
  bandPermutation: number[],
  withinBandPermutations: number[][],
): number[] =>
  bandPermutation.flatMap((sourceBand) =>
    (withinBandPermutations[sourceBand] ?? []).map(
      (positionInBand) => sourceBand * GRID_BOX_SIZE + positionInBand,
    ),
  );

const createAxisMapping = (random: SeededRandomType): number[] =>
  buildAxisMapping(
    createRandomPermutation(GRID_BOX_SIZE, random),
    createWithinBandPermutations(random),
  );

const createDigitMapping = (random: SeededRandomType): number[] => {
  const digitPermutation = createRandomPermutation(GRID_SIZE, random);

  return [GRID_BLANK_VALUE, ...digitPermutation.map((mappedDigit) => mappedDigit + 1)];
};

const applyRowColumnMapping = (
  grid: Uint8Array,
  rowMapping: number[],
  columnMapping: number[],
): Uint8Array =>
  grid.map((_, cell) => {
    const row = rowMapping[Math.floor(cell / GRID_SIZE)] ?? 0;
    const column = columnMapping[cell % GRID_SIZE] ?? 0;

    return grid[row * GRID_SIZE + column] ?? GRID_BLANK_VALUE;
  });

const applyTranspose = (grid: Uint8Array): Uint8Array =>
  grid.map(
    (_, cell) =>
      grid[(cell % GRID_SIZE) * GRID_SIZE + Math.floor(cell / GRID_SIZE)] ?? GRID_BLANK_VALUE,
  );

const applyDigitMapping = (grid: Uint8Array, digitMapping: number[]): Uint8Array =>
  grid.map((value) => digitMapping[value] ?? GRID_BLANK_VALUE);

const transformPuzzle = (puzzle: string, random: SeededRandomType): string => {
  const grid = parseGridString(puzzle);

  const rowMapping = createAxisMapping(random);
  const columnMapping = createAxisMapping(random);
  const digitMapping = createDigitMapping(random);
  const shouldTranspose = random() < TRANSPOSE_PROBABILITY;

  const rearranged = applyDigitMapping(
    applyRowColumnMapping(grid, rowMapping, columnMapping),
    digitMapping,
  );

  return formatGridString(shouldTranspose ? applyTranspose(rearranged) : rearranged);
};

export const pickRatedCorpusPuzzle = (
  corpusSize: number,
  getRecord: (index: number) => RatedCorpusPuzzleInterface,
  random: SeededRandomType,
): RatedCorpusPuzzleInterface => {
  const index = Math.floor(random() * corpusSize);
  const { puzzle, rating, isCeiling } = getRecord(index);

  return { puzzle: transformPuzzle(puzzle, random), rating, isCeiling };
};
