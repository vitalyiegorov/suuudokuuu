import { Sudoku, defaultSudokuConfig, getFieldCell } from "@suuudokuuu/generator";

import { CandidateContext } from "../../../src/@generic/class/candidate-context.class.ts";

import type { CandidateMapType } from "../../../src/@generic/type/candidate-map.type.ts";
import type { CandidateCellSpecType } from "../type/candidate-cell-spec.type.ts";

export const createCandidateContextFromMap = (
  ...candidateSpecs: CandidateCellSpecType[]
): CandidateContext => {
  const field = Sudoku.fromString(
    ".".repeat(defaultSudokuConfig.fieldSize * defaultSudokuConfig.fieldSize),
    defaultSudokuConfig,
  ).Field;
  const candidateMap: CandidateMapType = {};

  for (const [rowIndex, columnIndex, candidates] of candidateSpecs) {
    candidateMap[
      CandidateContext.getCellKey(getFieldCell(field, { x: columnIndex, y: rowIndex }))
    ] = candidates;
  }

  return CandidateContext.fromCandidateMap(defaultSudokuConfig, field, candidateMap);
};
