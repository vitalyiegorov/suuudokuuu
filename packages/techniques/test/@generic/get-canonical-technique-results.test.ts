import { describe, expect, it } from "bun:test";

import { getFieldCell } from "@suuudokuuu/generator";

import { SolutionTechniqueEnum } from "../../src/@generic/enum/solution-technique.enum.ts";
import { createPlacementResult } from "../../src/@generic/util/create-placement-result.util.ts";
import { getCanonicalTechniqueResults } from "../../src/@generic/util/get-canonical-technique-results.util.ts";

import { BLANK_FIELD } from "./constant/blank-field.constant.ts";

import type { TechniqueResultInterface } from "../../src/@generic/interface/technique-result.interface.ts";

const firstCell = getFieldCell(BLANK_FIELD, { x: 0, y: 0 });
const secondCell = getFieldCell(BLANK_FIELD, { x: 1, y: 0 });
const thirdCell = getFieldCell(BLANK_FIELD, { x: 2, y: 0 });

const createResult = (
  reasonCells: TechniqueResultInterface["reasonCells"],
): TechniqueResultInterface => ({
  technique: SolutionTechniqueEnum.AIC,
  cell: thirdCell,
  value: 1,
  kind: "elimination",
  eliminations: [{ cell: thirdCell, value: 1 }],
  reasonCells,
});

describe("getCanonicalTechniqueResults", () => {
  it("preserves distinct placement cells and values while deduplicating equivalent placements", () => {
    expect.assertions(1);

    const firstPlacement = createPlacementResult(
      SolutionTechniqueEnum.CellForcingChain,
      firstCell,
      1,
    );
    const secondPlacement = createPlacementResult(
      SolutionTechniqueEnum.CellForcingChain,
      secondCell,
      1,
    );
    const otherValuePlacement = createPlacementResult(
      SolutionTechniqueEnum.CellForcingChain,
      firstCell,
      2,
    );
    const elimination = {
      ...createResult([firstCell]),
      technique: SolutionTechniqueEnum.CellForcingChain,
    };

    expect(
      getCanonicalTechniqueResults([
        elimination,
        secondPlacement,
        otherValuePlacement,
        firstPlacement,
        firstPlacement,
      ]),
    ).toEqual([firstPlacement, otherValuePlacement, secondPlacement, elimination]);
  });

  it("keeps the shortest reason path for equivalent deductions", () => {
    expect.assertions(1);

    expect(
      getCanonicalTechniqueResults([
        createResult([firstCell, secondCell]),
        createResult([firstCell]),
      ]),
    ).toEqual([createResult([firstCell])]);
  });

  it("uses lexical reason-cell order when equivalent paths have the same length", () => {
    expect.assertions(1);

    expect(
      getCanonicalTechniqueResults([createResult([secondCell]), createResult([firstCell])]),
    ).toEqual([createResult([firstCell])]);
  });
});
