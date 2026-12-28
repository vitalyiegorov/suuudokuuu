import { describe, expect, it } from "bun:test";

import { Sudoku, defaultSudokuConfig } from "@suuudokuuu/generator";
import {
  CandidateContext,
  TECHNIQUE_NAMES,
  createTechniqueStrategies,
} from "@suuudokuuu/techniques";
import * as Schema from "effect/Schema";

import { isDefined, isEmptyArray } from "@rnw-community/shared";

import { nextHint } from "../../src/sudoku-server/util/next-hint.util.ts";

import type { CellInterface } from "@suuudokuuu/generator";

const HintSchema = Schema.Struct({
  steps: Schema.Array(
    Schema.Struct({
      technique: Schema.String,
      kind: Schema.String,
      targets: Schema.Array(Schema.Struct({ cell: Schema.String, digit: Schema.Int })),
    }),
  ),
});
const decodeHint = Schema.decodeUnknownSync(HintSchema);
const strategies = createTechniqueStrategies();

const hellBoards = [
  "..3...78...6..9...7.......5..7.....3....2..9......421.5..3....68....2...9..5.....",
  "..7..2.....53...7...69..1......2.........46...9.5....35.3...8...8......4.1..6.5..",
  ".5.24...3.6.....2.8.......94..812.....5........83.5.....6...1..3...792.5...1..7..",
  "..84...3....3.....9....157479...8........7..514.....2...9.6...2.5....4......9..56",
  "12.4.........8...37....6...........8.....2.45..59...6..1...4.9..7....8..96..1..2.",
];
const exhaustedChainBoard =
  ".....9.8.8..3....2.675.......27..6...3..45.1.....1...5..1....9...5..71..49.......";

const formatCell = ({ x, y }: Pick<CellInterface, "x" | "y">): string => `r${y + 1}c${x + 1}`;

const applyStep = (
  context: CandidateContext,
  { technique, kind, targets }: (typeof HintSchema.Type)["steps"][number],
): CandidateContext | null => {
  const results =
    strategies
      .find((strategy) => TECHNIQUE_NAMES[strategy.technique] === technique)
      ?.find(context) ?? [];

  if (kind === "placement") {
    const isFound = results.some(
      (result) =>
        result.kind === "placement" &&
        targets.some(
          ({ cell, digit }) => cell === formatCell(result.cell) && digit === result.value,
        ),
    );

    return isFound ? context : null;
  }

  const liveTargets = targets.filter(({ cell, digit }) =>
    context
      .getCells()
      .some(
        (candidate) =>
          formatCell(candidate) === cell && context.getCandidates(candidate).includes(digit),
      ),
  );

  if (isEmptyArray(liveTargets)) {
    return context;
  }

  const proof = results.find((result) =>
    liveTargets.every(({ cell, digit }) =>
      result.eliminations.some(
        (elimination) => formatCell(elimination.cell) === cell && elimination.value === digit,
      ),
    ),
  );

  return isDefined(proof)
    ? context.withEliminations(
        proof.eliminations.filter((elimination) =>
          targets.some(
            ({ cell, digit }) =>
              cell === formatCell(elimination.cell) && digit === elimination.value,
          ),
        ),
      )
    : null;
};

const followsFrom = (puzzle: string, steps: (typeof HintSchema.Type)["steps"]): boolean => {
  let context: CandidateContext | null = CandidateContext.fromSudoku(
    Sudoku.fromString(puzzle, defaultSudokuConfig),
  );

  for (const step of steps) {
    context = isDefined(context) ? applyStep(context, step) : null;
  }

  return isDefined(context);
};

describe("nextHint", () => {
  it.each(hellBoards)("lists only the eliminations the placement needs on %s", (puzzle) => {
    const { steps } = decodeHint(nextHint(puzzle).structuredContent);
    const eliminationIndexes = steps.slice(0, -1).map((_, index) => index);

    expect(eliminationIndexes.length).toBeGreaterThan(0);
    expect(steps.at(-1)?.kind).toBe("placement");
    expect(followsFrom(puzzle, steps)).toBe(true);
    expect(
      eliminationIndexes.filter((removed) =>
        followsFrom(
          puzzle,
          steps.filter((_, index) => index !== removed),
        ),
      ),
    ).toEqual([]);
  });

  it("still reaches a placement when the chain search runs out of budget", () => {
    const { steps } = decodeHint(nextHint(exhaustedChainBoard).structuredContent);

    expect(steps.at(-1)?.kind).toBe("placement");
    expect(followsFrom(exhaustedChainBoard, steps)).toBe(true);
  });
});
