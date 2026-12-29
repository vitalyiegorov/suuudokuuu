import { defaultSudokuConfig, getCellKey } from "@suuudokuuu/generator";

import { isDefined, isNotEmptyArray } from "@rnw-community/shared";

import { HintLevelEnum } from "../enum/hint-level.enum.ts";
import { HintRegionKindEnum } from "../enum/hint-region-kind.enum.ts";
import { StepScriptStepKindEnum } from "../enum/step-script-step-kind.enum.ts";

import { getDeductionRegion } from "./get-deduction-region.util.ts";
import { getWitnessCells } from "./get-witness-cells.util.ts";
import { revealStepLinks } from "./reveal-step-links.util.ts";

import type { HintRegionInterface } from "../interface/hint-region.interface.ts";
import type { StepScriptRevealCandidatesStepInterface } from "../interface/step-script-reveal-candidates-step.interface.ts";
import type { StepScriptStateInterface } from "../interface/step-script-state.interface.ts";
import type { StepScriptInterface } from "../interface/step-script.interface.ts";
import type { StepScriptStepType } from "../type/step-script-step.type.ts";
import type { CellInterface } from "@suuudokuuu/generator";

const addCandidateValues = (
  target: Map<string, number[]>,
  cellKey: string,
  values: number[],
): void => {
  const mergedValues = [...new Set([...(target.get(cellKey) ?? []), ...values])].sort(
    (left, right) => left - right,
  );

  target.set(cellKey, mergedValues);
};

const collectRevealedCandidates = (
  revealStep: StepScriptStepType | undefined,
  patternCellKeys: ReadonlySet<string>,
): ReadonlyMap<string, number[]> => {
  const revealedCandidates = new Map<string, number[]>();

  if (revealStep?.kind === StepScriptStepKindEnum.RevealCandidates) {
    for (const candidate of revealStep.candidates.filter(({ cell }) =>
      patternCellKeys.has(getCellKey(cell)),
    )) {
      addCandidateValues(revealedCandidates, getCellKey(candidate.cell), [candidate.value]);
    }
  }

  return revealedCandidates;
};

const collectEliminatedCandidates = (
  steps: readonly StepScriptStepType[],
): ReadonlyMap<string, number[]> => {
  const eliminatedCandidates = new Map<string, number[]>();

  for (const step of steps) {
    if (step.kind === StepScriptStepKindEnum.StrikeCandidates) {
      for (const elimination of step.eliminations) {
        addCandidateValues(eliminatedCandidates, getCellKey(elimination.cell), [elimination.value]);
      }
    }
  }

  return eliminatedCandidates;
};

const collectPlacedValues = (steps: readonly StepScriptStepType[]): ReadonlyMap<string, number> => {
  const placedValues = new Map<string, number>();

  for (const step of steps) {
    if (step.kind === StepScriptStepKindEnum.PlaceValue) {
      placedValues.set(getCellKey(step.placement.cell), step.placement.value);
    }
  }

  return placedValues;
};

const { fieldGroupHeight, fieldGroupWidth, fieldSize } = defaultSudokuConfig;
const isRevealStep = (step: StepScriptStepType): step is StepScriptRevealCandidatesStepInterface =>
  step.kind === StepScriptStepKindEnum.RevealCandidates;

const getRegionCells = (region: HintRegionInterface | null): Pick<CellInterface, "x" | "y">[] => {
  if (!isDefined(region)) {
    return [];
  }

  const lineIndex = region.number - 1;
  const positions = Array.from({ length: fieldSize }, (_, position) => position);
  const boxesPerRow = fieldSize / fieldGroupWidth;

  if (region.kind === HintRegionKindEnum.ROW) {
    return positions.map((x) => ({ x, y: lineIndex }));
  }

  if (region.kind === HintRegionKindEnum.COLUMN) {
    return positions.map((y) => ({ x: lineIndex, y }));
  }

  if (region.kind === HintRegionKindEnum.BOX) {
    return positions.map((position) => ({
      x: (lineIndex % boxesPerRow) * fieldGroupWidth + (position % fieldGroupWidth),
      y:
        Math.floor(lineIndex / boxesPerRow) * fieldGroupHeight +
        Math.floor(position / fieldGroupWidth),
    }));
  }

  return isDefined(region.cell) ? [region.cell] : [];
};

const isWitnessStep = (step: StepScriptStepType | undefined): boolean =>
  step?.kind === StepScriptStepKindEnum.SHOW_CHAIN ||
  step?.kind === StepScriptStepKindEnum.SHOW_BRANCH;

const getDeductionStartIndex = (
  steps: readonly StepScriptStepType[],
  revealIndex: number,
): number =>
  revealIndex > 0 && isWitnessStep(steps[revealIndex - 1])
    ? getDeductionStartIndex(steps, revealIndex - 1)
    : revealIndex;

const getDeductionPatternCells = (
  steps: readonly StepScriptStepType[],
  revealIndex: number,
): CellInterface[] => {
  const revealStep = steps.at(revealIndex);
  const witnessCells = steps
    .slice(getDeductionStartIndex(steps, revealIndex), revealIndex)
    .flatMap(getWitnessCells);

  if (isNotEmptyArray(witnessCells)) {
    return witnessCells;
  }

  return revealStep?.kind === StepScriptStepKindEnum.RevealCandidates
    ? revealStep.patternCells
    : [];
};

const getUnitCellKeys = (steps: readonly StepScriptStepType[], revealIndex: number): string[] =>
  ((revealIndex < 0 ? null : steps.at(revealIndex))?.narration.unitCells ?? []).map(getCellKey);

const getPatternValues = (
  steps: readonly StepScriptStepType[],
  revealIndex: number,
): readonly number[] => (revealIndex < 0 ? null : steps.at(revealIndex))?.narration.values ?? [];

const getPlacementHouse = (steps: readonly StepScriptStepType[], revealIndex: number) => {
  const region =
    steps.at(-1)?.kind === StepScriptStepKindEnum.PlaceValue
      ? getDeductionRegion(steps, revealIndex)
      : null;

  return region?.kind === HintRegionKindEnum.CELL ? null : region;
};

export const buildStepScriptState = (
  stepScript: StepScriptInterface | null,
  stepIndex: number,
  hintLevel = HintLevelEnum.WALKTHROUGH,
): StepScriptStateInterface => {
  const scriptSteps = stepScript?.steps ?? [];
  const firstRevealIndex = scriptSteps.findIndex(isRevealStep);
  const hintRegion = getDeductionRegion(scriptSteps, firstRevealIndex);
  const emptyState: StepScriptStateInterface = {
    hintRegion,
    regionCellKeys: new Set(),
    candidateCellKeys: new Set(),
    revealedImplicationCount: 0,
    patternCellKeys: new Set(),
    patternValues: [],
    targetCellKey: null,
    revealedCandidates: new Map(),
    eliminatedCandidates: new Map(),
    placedValues: new Map(),
  };

  if (hintLevel === HintLevelEnum.TECHNIQUE) {
    return {
      ...emptyState,
      regionCellKeys: new Set(getRegionCells(hintRegion).map(getCellKey)),
      candidateCellKeys: new Set(getUnitCellKeys(scriptSteps, firstRevealIndex)),
    };
  }

  if (hintLevel === HintLevelEnum.PATTERN) {
    const patternCellKeys = new Set(
      getDeductionPatternCells(scriptSteps, firstRevealIndex).map(getCellKey),
    );

    return {
      ...emptyState,
      patternCellKeys,
      patternValues: getPatternValues(scriptSteps, firstRevealIndex),
      candidateCellKeys: new Set([
        ...patternCellKeys,
        ...getUnitCellKeys(scriptSteps, firstRevealIndex),
      ]),
    };
  }

  const currentStep = scriptSteps.at(stepIndex);

  if (
    currentStep?.kind === StepScriptStepKindEnum.SHOW_CHAIN ||
    currentStep?.kind === StepScriptStepKindEnum.SHOW_BRANCH
  ) {
    return revealStepLinks({ ...emptyState, explanation: currentStep }, Number.POSITIVE_INFINITY);
  }

  const steps = scriptSteps.slice(0, stepIndex + 1);
  const placement = steps.find((step) => isDefined(step.narration.placement))?.narration.placement;
  const revealIndex = steps.reduce(
    (lastRevealIndex, step, index) => (isRevealStep(step) ? index : lastRevealIndex),
    -1,
  );
  const patternCellKeys = new Set(getDeductionPatternCells(steps, revealIndex).map(getCellKey));
  const targetCellKey = isDefined(placement) ? getCellKey(placement.cell) : null;
  const revealedCandidates = collectRevealedCandidates(steps.at(revealIndex), patternCellKeys);
  const eliminatedCandidates = collectEliminatedCandidates(steps);
  const placementHouse = getPlacementHouse(steps, revealIndex);

  return {
    ...emptyState,
    regionCellKeys: new Set(getRegionCells(placementHouse).map(getCellKey)),
    patternCellKeys: isDefined(placementHouse) ? new Set() : patternCellKeys,
    patternValues: getPatternValues(steps, revealIndex),
    candidateCellKeys: new Set([
      ...patternCellKeys,
      ...getUnitCellKeys(steps, revealIndex),
      ...revealedCandidates.keys(),
      ...eliminatedCandidates.keys(),
      ...(isDefined(targetCellKey) ? [targetCellKey] : []),
    ]),
    targetCellKey,
    revealedCandidates,
    eliminatedCandidates,
    placedValues: collectPlacedValues(steps),
  };
};
