import { describe, expect, it } from "bun:test";
import { statSync } from "node:fs";
import { join } from "node:path";

import { BitmaskSolver } from "@suuudokuuu/solver-bitmask";
import { GRID_CELL_COUNT, UNIQUENESS_COUNT_LIMIT, parseGridString } from "@suuudokuuu/solver-core";

import { INFINITY_CORPUS_MINIMUM_RATING } from "../../src/corpus/constant/infinity-corpus-minimum-rating.constant.ts";
import { INFINITY_CORPUS_SIZE } from "../../src/corpus/constant/infinity-corpus-size.constant.ts";
import { getInfinityCorpusPuzzle } from "../../src/corpus/util/get-infinity-corpus-puzzle.util.ts";

const NEGATIVE_INDEX = -1;
const NON_INTEGER_INDEX = 1.5;
const MAXIMUM_BUNDLE_SIZE_BYTES = 4096;
const EVEREST = {
  puzzle: "800000000003600000070090200050007000000045700000100030001000068008500010090000400",
  rating: 10.7,
};
const AI_ESCARGOT = {
  puzzle: "100007090030020008009600500005300900010080002600004000300000010040000007007000300",
  rating: 10.5,
};
const PLATINUM_BLONDE = {
  puzzle: "000000012000000003002300400001800005060070800000009000008500000900040500470006000",
  rating: 10.6,
};

const allIndices = Array.from({ length: INFINITY_CORPUS_SIZE }, (_, index) => index);

describe("getInfinityCorpusPuzzle", () => {
  it("reports a small, curated corpus size", () => {
    expect(INFINITY_CORPUS_SIZE).toBeGreaterThan(0);
  });

  it.each(allIndices)("decodes a uniquely-solvable puzzle at index %i", (index) => {
    const { puzzle, rating } = getInfinityCorpusPuzzle(index);
    const bitmaskSolver = new BitmaskSolver();

    expect(puzzle).toHaveLength(GRID_CELL_COUNT);
    expect(bitmaskSolver.countSolutions(parseGridString(puzzle), UNIQUENESS_COUNT_LIMIT)).toBe(1);
    expect(rating).toBeGreaterThanOrEqual(INFINITY_CORPUS_MINIMUM_RATING);
  });

  it("includes known world-record anchors with their published ratings", () => {
    const puzzles = allIndices.map((index) => getInfinityCorpusPuzzle(index));

    for (const { puzzle, rating } of [EVEREST, AI_ESCARGOT, PLATINUM_BLONDE]) {
      expect(puzzles.find((entry) => entry.puzzle === puzzle)?.rating).toBe(rating);
    }
  });

  it("keeps the generated corpus constant well under a documented bundle-size ceiling", () => {
    const generatedFilePath = join(
      __dirname,
      "..",
      "..",
      "src",
      "corpus",
      "constant",
      "infinity-corpus.constant.ts",
    );

    expect(statSync(generatedFilePath).size).toBeLessThan(MAXIMUM_BUNDLE_SIZE_BYTES);
  });

  it("throws for a negative index", () => {
    expect(() => getInfinityCorpusPuzzle(NEGATIVE_INDEX)).toThrow();
  });

  it("throws for an index at the size boundary", () => {
    expect(() => getInfinityCorpusPuzzle(INFINITY_CORPUS_SIZE)).toThrow();
  });

  it("throws for a non-integer index", () => {
    expect(() => getInfinityCorpusPuzzle(NON_INTEGER_INDEX)).toThrow();
  });
});
