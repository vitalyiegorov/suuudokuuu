import { StepScriptStepKindEnum, getDeductionRegion } from "@suuudokuuu/field-core";

import { isDefined } from "@rnw-community/shared";

import { techniqueNarrationFamilyConstant } from "../constant/technique-narration-family.constant.ts";
import { NarrationFamilyEnum } from "../enum/narration-family.enum.ts";

import type { StepScriptStepType } from "@suuudokuuu/field-core";

const isRevealStep = (step: StepScriptStepType): boolean =>
  step.kind === StepScriptStepKindEnum.RevealCandidates;

export const gameFindSubset = (steps: readonly StepScriptStepType[], stepIndex: number) => {
  const revealIndex = steps.slice(0, stepIndex + 1).findLastIndex(isRevealStep);
  const revealStep = revealIndex === -1 ? null : steps.at(revealIndex);
  const step = steps.at(stepIndex);
  const region = getDeductionRegion(steps, revealIndex);
  const family = isDefined(revealStep)
    ? techniqueNarrationFamilyConstant[revealStep.narration.technique]
    : null;
  const isHidden = family === NarrationFamilyEnum.HIDDEN_SUBSET;

  if (
    !isDefined(revealStep) ||
    !isDefined(step) ||
    !isDefined(region) ||
    (!isHidden && family !== NarrationFamilyEnum.NAKED_SUBSET)
  ) {
    return null;
  }

  return { isHidden, region, narration: revealStep.narration, step };
};
