import { expect, describe } from "bun:test";

import { it } from "@effect/vitest";
import { DifficultyEnum, getCellKey, getFieldCell } from "@suuudokuuu/generator";
import {
  CandidateContext,
  SolutionTechniqueEnum,
  createTechniqueStrategies,
} from "@suuudokuuu/techniques";
import * as Effect from "effect/Effect";

import { FieldEngine } from "../../src/field-engine/class/field-engine.class.ts";
import { HintLevelEnum } from "../../src/step-script/enum/hint-level.enum.ts";
import { HintRegionKindEnum } from "../../src/step-script/enum/hint-region-kind.enum.ts";
import { StepScriptStepKindEnum } from "../../src/step-script/enum/step-script-step-kind.enum.ts";
import { buildStepScriptState } from "../../src/step-script/util/build-step-script-state.util.ts";
import { findHintStepScript } from "../../src/step-script/util/find-hint-step-script.util.ts";
import { findStepScript } from "../../src/step-script/util/find-step-script.util.ts";
import { getHintRegion } from "../../src/step-script/util/get-hint-region.util.ts";
import { techniqueResultToStepScript } from "../../src/step-script/util/technique-result-to-step-script.util.ts";

import type { StepScriptInterface } from "../../src/step-script/interface/step-script.interface.ts";
import type { CellInterface } from "@suuudokuuu/generator";

const nakedPairBoard =
  ".34.7.91.672195348.9.34.567859761423426.5379.713924856961537284287419635345286179";

const hiddenSingleBoard = [
  "001004800",
  "302000045",
  "540003090",
  "800040300",
  "000905410",
  "400006002",
  "030008600",
  "050370000",
  "100400000",
].join("");

const pointingPairBoard =
  "534678912672195348.9834.56785.76142342685379...392485.9615372842.74196353.5286179";

const boxHiddenPairBoard =
  "................12....345........3....67......581..........54..2.1....7.3........";

const forcingHintIndex = 12;

const fieldCells = new FieldEngine({
  sudokuString: nakedPairBoard,
  difficulty: DifficultyEnum.Newbie,
}).Sudoku.Field;

const createCell = (y: number, x: number): CellInterface => getFieldCell(fieldCells, { x, y });

const createHintEngine = (): { engine: FieldEngine; script: StepScriptInterface } => {
  const engine = new FieldEngine({
    sudokuString: nakedPairBoard,
    difficulty: DifficultyEnum.Newbie,
  });
  const script = findStepScript(engine.Sudoku) ?? expect.unreachable("Expected a hint script");

  return { engine, script };
};

describe("progressive hint levels", () => {
  it.effect("advances logical hints while keeping ordinary playback at the walkthrough", () =>
    Effect.sync(() => {
      const { engine, script } = createHintEngine();

      expect(engine.hintNext()).toBe(false);
      engine.startStepScript(script);
      expect(engine.getSnapshot().hintLevel).toBe(HintLevelEnum.WALKTHROUGH);
      engine.startStepScript(script, HintLevelEnum.TECHNIQUE);
      expect(engine.getSnapshot().hintLevel).toBe(HintLevelEnum.TECHNIQUE);
      expect(engine.hintNext()).toBe(true);
      expect(engine.getSnapshot().hintLevel).toBe(HintLevelEnum.PATTERN);
      expect(engine.hintNext()).toBe(true);
      expect(engine.getSnapshot().hintLevel).toBe(HintLevelEnum.WALKTHROUGH);
      expect(engine.hintNext()).toBe(false);
      engine.startStepScript(script, HintLevelEnum.TECHNIQUE);
      engine.stopStepScript();
      expect(engine.getSnapshot()).toMatchObject({
        stepScript: null,
        hintLevel: HintLevelEnum.WALKTHROUGH,
      });
    }),
  );

  it.effect("shows strictly more of the same script at every level", () =>
    Effect.sync(() => {
      const { script } = createHintEngine();
      const techniqueState = buildStepScriptState(script, 0, HintLevelEnum.TECHNIQUE);
      const patternState = buildStepScriptState(script, 0, HintLevelEnum.PATTERN);
      const walkthroughState = buildStepScriptState(script, 0, HintLevelEnum.WALKTHROUGH);

      expect(techniqueState.patternCellKeys.size).toBe(0);
      expect(patternState.patternCellKeys.size).toBeGreaterThan(0);
      expect(patternState.patternCellKeys).toStrictEqual(
        new Set(script.patternCells.map(getCellKey)),
      );
      expect(patternState.revealedCandidates.size).toBe(0);
      expect(patternState.patternValues).not.toHaveLength(0);
      expect(walkthroughState.revealedCandidates.size).toBeGreaterThan(0);
      expect(walkthroughState.patternCellKeys).toStrictEqual(patternState.patternCellKeys);
      expect(buildStepScriptState(null, 0, HintLevelEnum.PATTERN).patternCellKeys.size).toBe(0);
    }),
  );

  it.effect("highlights only the first pattern in a multi-technique hint", () =>
    Effect.sync(() => {
      const engine = new FieldEngine({
        sudokuString:
          ".3.1.......17..63.5..623..1...2...13..38.1..61..3.48..357986142894512367.1.437.8.",
        difficulty: DifficultyEnum.Medium,
      });
      const script =
        findHintStepScript(engine.Sudoku) ?? expect.unreachable("Expected a hint script");

      const firstReveal =
        script.steps.find((step) => step.kind === StepScriptStepKindEnum.RevealCandidates) ??
        expect.unreachable("Expected a pattern");
      expect(buildStepScriptState(script, 0, HintLevelEnum.PATTERN).patternCellKeys).toStrictEqual(
        new Set(firstReveal.patternCells.map(getCellKey)),
      );
      expect(script.patternCells.length).toBeGreaterThan(firstReveal.patternCells.length);
    }),
  );
});

describe("getHintRegion", () => {
  it.effect(
    "names the box of a hidden pair whose cells also share a row where the pair is not hidden",
    () =>
      Effect.sync(() => {
        const engine = new FieldEngine({
          sudokuString: boxHiddenPairBoard,
          difficulty: DifficultyEnum.Hell,
        });
        const strategies = createTechniqueStrategies().filter(
          ({ technique }) => technique === SolutionTechniqueEnum.HiddenPair,
        );
        const script =
          findStepScript(engine.Sudoku, strategies) ?? expect.unreachable("Expected a hidden pair");

        const [firstStep = expect.unreachable()] = script.steps;
        const { cells, values } = firstStep.narration;
        const [firstCell = expect.unreachable()] = cells;
        const rowCandidateCellCount = engine.Sudoku.Field.flat().filter(
          (cell) =>
            cell.y === firstCell.y &&
            engine.Sudoku.getCellCandidates(cell).some((value) => values.includes(value)),
        ).length;

        expect(getHintRegion(cells)).toStrictEqual({ kind: HintRegionKindEnum.ROW, number: 1 });
        expect(rowCandidateCellCount).toBeGreaterThan(cells.length);
        expect(buildStepScriptState(script, 0, HintLevelEnum.TECHNIQUE).hintRegion).toStrictEqual({
          kind: HintRegionKindEnum.BOX,
          number: 3,
        });
      }),
  );

  it.effect("names a shared row, column, or box", () =>
    Effect.sync(() => {
      expect(getHintRegion([createCell(2, 0), createCell(2, 5)])).toStrictEqual({
        kind: HintRegionKindEnum.ROW,
        number: 3,
      });
      expect(getHintRegion([createCell(0, 5), createCell(7, 5)])).toStrictEqual({
        kind: HintRegionKindEnum.COLUMN,
        number: 6,
      });
      expect(getHintRegion([createCell(3, 3), createCell(4, 5)])).toStrictEqual({
        kind: HintRegionKindEnum.BOX,
        number: 5,
      });
      expect(getHintRegion([createCell(0, 6), createCell(1, 8)])).toStrictEqual({
        kind: HintRegionKindEnum.BOX,
        number: 3,
      });
      expect(getHintRegion([createCell(6, 0), createCell(8, 1)])).toStrictEqual({
        kind: HintRegionKindEnum.BOX,
        number: 7,
      });
      expect(getHintRegion([createCell(7, 7), createCell(8, 8)])).toStrictEqual({
        kind: HintRegionKindEnum.BOX,
        number: 9,
      });
    }),
  );

  it.effect("numbers the box of a real hidden single rows first", () =>
    Effect.sync(() => {
      const engine = new FieldEngine({
        sudokuString: hiddenSingleBoard,
        difficulty: DifficultyEnum.Hard,
      });
      const hiddenSingleStrategy =
        createTechniqueStrategies().find(
          (strategy) => strategy.technique === SolutionTechniqueEnum.HiddenSingle,
        ) ?? expect.unreachable();
      const hiddenSingle =
        hiddenSingleStrategy
          .find(CandidateContext.fromSudoku(engine.Sudoku))
          .find(
            (result) =>
              result.cell.y === 8 &&
              result.cell.x === 4 &&
              result.reasonCells.every((cell) => cell.group === result.cell.group),
          ) ?? expect.unreachable("Expected a box hidden single at R9C5");
      expect(getHintRegion(hiddenSingle.reasonCells, hiddenSingle.cell)).toStrictEqual({
        kind: HintRegionKindEnum.BOX,
        number: 8,
      });

      const script = techniqueResultToStepScript(hiddenSingle);
      const boxCellKeys = engine.Sudoku.Field.flat()
        .filter((cell) => cell.group === hiddenSingle.cell.group)
        .map(getCellKey);
      const placementState = buildStepScriptState(script, script.steps.length - 1);

      expect(placementState.targetCellKey).toBe(getCellKey(hiddenSingle.cell));
      expect([...placementState.regionCellKeys].sort()).toEqual(boxCellKeys.sort());
      expect(placementState.patternCellKeys.size).toBe(0);
      expect(buildStepScriptState(script, 0).patternCellKeys.size).toBeGreaterThan(0);
    }),
  );

  it.effect("names no region for a lone cell or scattered cells", () =>
    Effect.sync(() => {
      expect(getHintRegion([createCell(1, 1)])).toBeNull();
      expect(getHintRegion([])).toBeNull();
      expect(getHintRegion([createCell(0, 0), createCell(4, 8)])).toBeNull();
    }),
  );

  it.effect("names the first deduction elimination target instead of the chain placement", () =>
    Effect.sync(() => {
      const engine = new FieldEngine({
        sudokuString:
          ".....3...9....6......4...371..2..8..........5.8453.......3..67..27...........891.",
        difficulty: DifficultyEnum.Medium,
      });

      for (let hintIndex = 0; hintIndex < forcingHintIndex; hintIndex += 1) {
        const script =
          findHintStepScript(engine.Sudoku, engine.getSnapshot().eliminatedCandidates) ??
          expect.unreachable("Expected a progressing hint");
        engine.startStepScript(script);
        engine.applyStepScript();
      }

      const script =
        findHintStepScript(engine.Sudoku, engine.getSnapshot().eliminatedCandidates) ??
        expect.unreachable("Expected an elimination-then-placement hint");

      const firstReveal =
        script.steps.find((step) => step.kind === StepScriptStepKindEnum.RevealCandidates) ??
        expect.unreachable("Expected an elimination deduction");
      const firstStrike =
        script.steps.find((step) => step.kind === StepScriptStepKindEnum.StrikeCandidates) ??
        expect.unreachable("Expected an elimination deduction");
      expect(firstReveal.narration.placement).toBeUndefined();
      const placement = script.placement ?? expect.unreachable("Expected a chain placement");

      const [targetElimination = expect.unreachable()] = firstStrike.eliminations;
      const techniqueState = buildStepScriptState(script, 0, HintLevelEnum.TECHNIQUE);

      expect(techniqueState.hintRegion).toStrictEqual(
        getHintRegion(firstReveal.patternCells, targetElimination.cell),
      );
      expect(techniqueState.hintRegion).not.toStrictEqual(
        getHintRegion(firstReveal.patternCells, placement.cell),
      );
      expect(techniqueState.hintRegion).toStrictEqual({
        kind: HintRegionKindEnum.CELL,
        number:
          Math.floor(targetElimination.cell.y / 3) * 3 +
          Math.floor(targetElimination.cell.x / 3) +
          1,
        cell: targetElimination.cell,
      });
      expect(techniqueState.regionCellKeys).toStrictEqual(
        new Set([getCellKey(targetElimination.cell)]),
      );
    }),
  );

  it.effect("names the target cell when pattern cells span regions", () =>
    Effect.sync(() => {
      expect(getHintRegion([createCell(0, 0), createCell(4, 8)], createCell(6, 2))).toStrictEqual({
        kind: HintRegionKindEnum.CELL,
        number: 7,
        cell: createCell(6, 2),
      });
      expect(getHintRegion([createCell(1, 1)], createCell(1, 1))).toStrictEqual({
        kind: HintRegionKindEnum.CELL,
        number: 1,
        cell: createCell(1, 1),
      });
    }),
  );
});

describe("technique level region highlight", () => {
  const findHiddenSingleScript = (
    sudokuString: string,
    isUnit: (cells: readonly CellInterface[]) => boolean,
  ): StepScriptInterface => {
    const engine = new FieldEngine({ sudokuString, difficulty: DifficultyEnum.Hard });
    const hiddenSingleStrategy =
      createTechniqueStrategies().find(
        (strategy) => strategy.technique === SolutionTechniqueEnum.HiddenSingle,
      ) ?? expect.unreachable();
    const hiddenSingle =
      hiddenSingleStrategy
        .find(CandidateContext.fromSudoku(engine.Sudoku))
        .find((result) => isUnit(result.reasonCells)) ??
      expect.unreachable("Expected a hidden single");

    return techniqueResultToStepScript(hiddenSingle);
  };

  it.effect("highlights every cell of the named row, column, or box", () =>
    Effect.sync(() => {
      const rowScript = findHiddenSingleScript(nakedPairBoard, (cells) =>
        cells.every((cell) => cell.y === cells[0]?.y),
      );
      const columnScript = findHiddenSingleScript(nakedPairBoard, (cells) =>
        cells.every((cell) => cell.x === cells[0]?.x),
      );
      const boxScript = findHiddenSingleScript(hiddenSingleBoard, (cells) =>
        cells.every((cell) => cell.group === cells[0]?.group),
      );
      const rowState = buildStepScriptState(rowScript, 0, HintLevelEnum.TECHNIQUE);
      const columnState = buildStepScriptState(columnScript, 0, HintLevelEnum.TECHNIQUE);
      const boxState = buildStepScriptState(boxScript, 0, HintLevelEnum.TECHNIQUE);

      expect(rowState.regionCellKeys).toStrictEqual(
        new Set(rowScript.patternCells.map(getCellKey)),
      );
      expect(rowState.hintRegion?.kind).toBe(HintRegionKindEnum.ROW);
      expect(columnState.regionCellKeys).toStrictEqual(
        new Set(columnScript.patternCells.map(getCellKey)),
      );
      expect(columnState.hintRegion?.kind).toBe(HintRegionKindEnum.COLUMN);
      expect(boxState.hintRegion).toStrictEqual({ kind: HintRegionKindEnum.BOX, number: 8 });
      expect(boxState.regionCellKeys).toStrictEqual(
        new Set(["6-3", "6-4", "6-5", "7-3", "7-4", "7-5", "8-3", "8-4", "8-5"]),
      );
      expect(buildStepScriptState(boxScript, 0, HintLevelEnum.PATTERN).regionCellKeys.size).toBe(0);
      expect(buildStepScriptState(boxScript, 0).hintRegion).toStrictEqual(boxState.hintRegion);
      expect(buildStepScriptState(null, 0, HintLevelEnum.TECHNIQUE).hintRegion).toBeNull();
      expect(buildStepScriptState(null, 0, HintLevelEnum.TECHNIQUE).regionCellKeys.size).toBe(0);
    }),
  );

  it.effect(
    "marks the cells that block a hidden single at the pattern level instead of its unit again",
    () =>
      Effect.sync(() => {
        const boxScript = findHiddenSingleScript(hiddenSingleBoard, (cells) =>
          cells.every((cell) => cell.group === cells[0]?.group),
        );
        const [firstStep = expect.unreachable()] = boxScript.steps;
        const { regionCellKeys } = buildStepScriptState(boxScript, 0, HintLevelEnum.TECHNIQUE);
        const { patternCellKeys } = buildStepScriptState(boxScript, 0, HintLevelEnum.PATTERN);

        const revealStep =
          firstStep.kind === StepScriptStepKindEnum.RevealCandidates
            ? firstStep
            : expect.unreachable("Expected a reveal step");
        expect(patternCellKeys.size).toBeGreaterThan(0);
        expect(patternCellKeys).toStrictEqual(new Set(revealStep.patternCells.map(getCellKey)));
        expect(
          revealStep.patternCells.every(
            (cell) =>
              cell.value === boxScript.placement?.value && !regionCellKeys.has(getCellKey(cell)),
          ),
        ).toBe(true);
      }),
  );

  it.effect("names the box of a pointing pair at the technique level", () =>
    Effect.sync(() => {
      const engine = new FieldEngine({
        sudokuString: pointingPairBoard,
        difficulty: DifficultyEnum.Medium,
      });
      const script =
        findStepScript(
          engine.Sudoku,
          createTechniqueStrategies().filter(
            (strategy) => strategy.technique === SolutionTechniqueEnum.PointingPair,
          ),
        ) ?? expect.unreachable("Expected a pointing pair");
      expect(buildStepScriptState(script, 0, HintLevelEnum.TECHNIQUE).hintRegion?.kind).toBe(
        HintRegionKindEnum.BOX,
      );
    }),
  );
});
