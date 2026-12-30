import { techniqueResultToStepScript } from "@suuudokuuu/field-core";
import { Sudoku, defaultSudokuConfig } from "@suuudokuuu/generator";
import { TechniqueManager, createTechniqueStrategies } from "@suuudokuuu/techniques";

import { isDefined } from "@rnw-community/shared";

import { formatCellLabel } from "./format-cell-label.util.ts";

import type { TechniqueExampleCandidateInterface } from "../interface/technique-example-candidate.interface.ts";
import type { TechniqueExampleCellInterface } from "../interface/technique-example-cell.interface.ts";
import type { TechniqueExampleInterface } from "../interface/technique-example.interface.ts";
import type { CellInterface } from "@suuudokuuu/generator";
import type { SolutionTechniqueEnum, TechniqueResultInterface } from "@suuudokuuu/techniques";

const BLANK_CELL_VALUE = defaultSudokuConfig.blankCellValue;

const isSameCell = (
  cell: Pick<CellInterface, "x" | "y">,
  otherCell: Pick<CellInterface, "x" | "y">,
): boolean => cell.x === otherCell.x && cell.y === otherCell.y;

const findPatternCandidates = (
  result: TechniqueResultInterface,
  cell: CellInterface,
  candidates: readonly number[],
): readonly number[] => {
  const namedCandidates = result.patternCandidates ?? result.chain;
  const digits = isDefined(namedCandidates)
    ? namedCandidates.filter((named) => isSameCell(named.cell, cell)).map(({ value }) => value)
    : result.eliminations.map(({ value }) => value);
  const patternCandidates = candidates.filter((candidate) => digits.includes(candidate));

  return patternCandidates.length > 0 ? patternCandidates : candidates;
};

const buildExampleCell = (
  sudoku: Sudoku,
  result: TechniqueResultInterface,
  cell: CellInterface,
): TechniqueExampleCellInterface => {
  const isBlankCell = cell.value === BLANK_CELL_VALUE;
  const isPlacedCell = result.kind === "placement" && isSameCell(cell, result.cell);
  const isPatternCell = result.reasonCells.some((reasonCell) => isSameCell(reasonCell, cell));
  const eliminatedCandidates = result.eliminations
    .filter((elimination) => isSameCell(elimination.cell, cell))
    .map((elimination) => elimination.value);
  const candidates = isBlankCell && !isPlacedCell ? sudoku.getCellCandidates(cell) : [];

  return {
    label: formatCellLabel(cell),
    value: cell.value,
    placedValue: isPlacedCell ? result.value : BLANK_CELL_VALUE,
    candidates,
    eliminatedCandidates,
    patternCandidates: isPatternCell ? findPatternCandidates(result, cell, candidates) : [],
    isPatternCell,
    isTargetCell: eliminatedCandidates.length > 0 && !isPatternCell,
  };
};

export const buildTechniqueExample = (
  boardString: string,
  technique: SolutionTechniqueEnum,
): TechniqueExampleInterface => {
  const sudoku = Sudoku.fromString(boardString, defaultSudokuConfig);
  const strategies = createTechniqueStrategies().filter(
    (strategy) => strategy.technique === technique,
  );
  const result = new TechniqueManager(sudoku, strategies).findNextStep();

  if (!isDefined(result) || result.technique !== technique) {
    throw new Error(
      `Expected the solver to report technique ${technique}, received ${result?.technique ?? "no logical step"}`,
    );
  }

  const placement: TechniqueExampleCandidateInterface = {
    label: formatCellLabel(result.cell),
    value: result.value,
  };

  return {
    rows: sudoku.Field.map((cells, index) => ({
      index,
      cells: cells.map((cell) => buildExampleCell(sudoku, result, cell)),
    })),
    patternCellLabels: result.reasonCells.map(formatCellLabel),
    eliminations: result.eliminations.map((elimination) => ({
      label: formatCellLabel(elimination.cell),
      value: elimination.value,
    })),
    script: techniqueResultToStepScript(result),
    ...(result.kind === "placement" && { placement }),
  };
};
