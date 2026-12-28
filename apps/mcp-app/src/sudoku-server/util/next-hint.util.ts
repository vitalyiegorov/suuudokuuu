import { parsePuzzleText } from "@suuudokuuu/encoder";
import { Sudoku } from "@suuudokuuu/generator";
import { BitmaskSolver } from "@suuudokuuu/solver-bitmask";
import {
  GRID_CELL_COUNT,
  UNIQUENESS_COUNT_LIMIT,
  formatGridString,
  parseGridString,
} from "@suuudokuuu/solver-core";
import {
  CandidateContext,
  SolutionTechniqueEnum,
  TECHNIQUE_NAMES,
  createTechniqueStrategies,
  findPlacementChain,
  findProgressingStep,
} from "@suuudokuuu/techniques";

import { isDefined, isNotEmptyArray } from "@rnw-community/shared";

import { toolError } from "./tool-error.util.ts";
import { toolText } from "./tool-text.util.ts";

import type { CallToolResult } from "@modelcontextprotocol/server";
import type { CellInterface } from "@suuudokuuu/generator";
import type { TechniqueResultInterface } from "@suuudokuuu/techniques";

const MAX_EXPLAINED_ELIMINATIONS = 3;
const formatCell = ({ x, y }: Pick<CellInterface, "x" | "y">): string => `r${y + 1}c${x + 1}`;

const explainPlacement = ({
  cell,
  reasonCells,
  technique,
  value,
}: TechniqueResultInterface): string => {
  const placement = `Place ${value} at ${formatCell(cell)} using ${TECHNIQUE_NAMES[technique]}.`;

  if (technique === SolutionTechniqueEnum.FullHouse) {
    return `${placement} It fills the only empty cell in its row, column, or box.`;
  }
  if (technique === SolutionTechniqueEnum.NakedSingle) {
    return `${placement} It is the only remaining candidate in that cell.`;
  }
  if (technique === SolutionTechniqueEnum.HiddenSingle) {
    return `${placement} It is the only cell that can hold ${value} in one of its units.`;
  }

  return `${placement} The pattern at ${reasonCells.map(formatCell).join(", ")} forces this digit.`;
};

const explainHint = (
  eliminations: readonly TechniqueResultInterface[],
  placement: TechniqueResultInterface | undefined,
  isComplete: boolean,
): CallToolResult => {
  const steps = eliminations.map(({ eliminations: removedCandidates, technique }) => ({
    technique: TECHNIQUE_NAMES[technique],
    kind: "elimination",
    targets: removedCandidates.map((target) => ({
      cell: formatCell(target.cell),
      digit: target.value,
    })),
  }));
  const explanationLines = steps
    .slice(0, MAX_EXPLAINED_ELIMINATIONS)
    .map(
      ({ technique, targets }) =>
        `${technique} rules out ${targets.map((target) => `${target.digit} at ${target.cell}`).join(", ")}.`,
    );
  const omitted = steps.length - explanationLines.length;

  if (omitted > 0) {
    explanationLines.push(`Additional elimination steps: ${omitted}.`);
  }

  if (!isDefined(placement)) {
    const status = isComplete
      ? "The grid is complete."
      : "No supported logical technique found a placement in this grid. Use solve_sudoku to see the solution.";
    const explanation = [status, ...explanationLines].join("\n");

    return { structuredContent: { steps, explanation }, content: [toolText(explanation)] };
  }

  const hint = {
    technique: TECHNIQUE_NAMES[placement.technique],
    targets: [{ cell: formatCell(placement.cell), digit: placement.value }],
  };
  const explanation = [explainPlacement(placement), ...explanationLines].join("\n");

  return {
    structuredContent: {
      ...hint,
      steps: [...steps, { ...hint, kind: placement.kind }],
      explanation,
    },
    content: [toolText(explanation)],
  };
};

const findGreedySteps = (start: CandidateContext): TechniqueResultInterface[] => {
  const strategies = createTechniqueStrategies();
  const steps: TechniqueResultInterface[] = [];
  let context = start;
  let step = findProgressingStep(context, strategies);

  while (step?.kind === "elimination") {
    steps.push(step);
    context = context.withEliminations(step.eliminations);
    step = findProgressingStep(context, strategies);
  }

  return isDefined(step) ? [...steps, step] : steps;
};

export const nextHint = (text: string, progress?: string): CallToolResult => {
  const puzzle = parsePuzzleText(text);
  if (!isDefined(puzzle)) {
    return toolError(`Expected ${GRID_CELL_COUNT} cells of 1–9, 0 or a dot.`);
  }

  const current = isDefined(progress) ? parsePuzzleText(progress) : puzzle;

  if (!isDefined(current)) {
    return toolError(`Progress needs ${GRID_CELL_COUNT} cells of 1–9, 0 or a dot.`);
  }

  if (Array.from(puzzle).some((given, index) => given !== "." && given !== current[index])) {
    return toolError("Progress must keep every original clue.");
  }

  const grid = parseGridString(current.replaceAll(".", "0"));
  const solver = new BitmaskSolver();

  if (solver.countSolutions(grid, UNIQUENESS_COUNT_LIMIT) !== 1) {
    return toolError("A hint needs a grid with exactly one solution.");
  }

  const solution = solver.solve(grid);

  if (!isDefined(solution)) {
    return toolError("The solver could not verify this grid.");
  }

  const context = CandidateContext.fromSudoku(
    Sudoku.fromPuzzleAndSolution(current, formatGridString(solution)),
  );
  const chain = findPlacementChain(context);
  const steps = isNotEmptyArray(chain) ? chain : findGreedySteps(context);

  return explainHint(
    steps.filter(({ kind }) => kind === "elimination"),
    steps.find(({ kind }) => kind === "placement"),
    context.isSolved(),
  );
};
