import { describe, expect, it } from "bun:test";

import { Sudoku, defaultSudokuConfig } from "@suuudokuuu/generator";

import { isDefined } from "@rnw-community/shared";

import { SolutionTechniqueEnum } from "../../src/@generic/enum/solution-technique.enum.ts";
import { TechniqueManager } from "../../src/technique-manager/class/technique-manager.class.ts";

import type { TechniqueResultInterface } from "../../src/@generic/interface/technique-result.interface.ts";

const singlesPuzzle =
  "53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79";
const xWingBoard =
  "...6.......6......57.3.1.86125973648698.1.732437268.5.86..5..1..5182649..4.13.865";
const hellCorpusBoard =
  ".................1.....2.3......3.2...1.4......5....6..3......4.7..8...962...7...";
const reorderedSingles = [
  SolutionTechniqueEnum.HiddenSingle,
  SolutionTechniqueEnum.XWing,
  SolutionTechniqueEnum.NakedSingle,
];
const singles = new Set([
  SolutionTechniqueEnum.FullHouse,
  SolutionTechniqueEnum.NakedSingle,
  SolutionTechniqueEnum.HiddenSingle,
]);

const withoutSingleEvidence = ({
  blockingCells,
  ...step
}: TechniqueResultInterface): TechniqueResultInterface =>
  singles.has(step.technique)
    ? { ...step, reasonCells: [] }
    : { ...step, ...(isDefined(blockingCells) && { blockingCells }) };

describe("TechniqueManager.solveWithBareSingles", () => {
  it.each([
    ["a singles puzzle", singlesPuzzle],
    ["a fish puzzle", xWingBoard],
    ["a Hell puzzle", hellCorpusBoard],
  ])(
    "takes the steps of solveLogically on %s and names only the solved cell for a single",
    (_, board) => {
      for (const order of [undefined, reorderedSingles]) {
        const manager = new TechniqueManager(Sudoku.fromString(board, defaultSudokuConfig));
        const expected = manager.solveLogically(order);
        const result = manager.solveWithBareSingles(order);

        expect(result.outcome).toBe(expected.outcome);
        expect(result.steps.map(withoutSingleEvidence)).toEqual(
          expected.steps.map(withoutSingleEvidence),
        );
        expect(
          result.steps
            .filter((step) => singles.has(step.technique))
            .every(({ cell, reasonCells }) => reasonCells.at(0) === cell),
        ).toBe(true);
      }
    },
  );
});
