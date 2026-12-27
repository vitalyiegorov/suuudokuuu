import { getCellKey } from "@suuudokuuu/generator";

import { isDefined } from "@rnw-community/shared";

import { getStepLinkCount } from "./get-step-link-count.util.ts";
import { getWitnessCells } from "./get-witness-cells.util.ts";

import type { StepScriptStateInterface } from "../interface/step-script-state.interface.ts";

export const revealStepLinks = (
  stepState: StepScriptStateInterface,
  revealedImplicationCount: number,
): StepScriptStateInterface => {
  const { explanation } = stepState;

  if (!isDefined(explanation)) {
    return stepState;
  }

  const linkCount = getStepLinkCount(explanation);
  const revealedLinkCount = Math.min(revealedImplicationCount, linkCount);
  const outcomeCells = revealedLinkCount === linkCount ? getWitnessCells(explanation) : [];

  return {
    ...stepState,
    candidateCellKeys: new Set(
      [...explanation.narration.cells.slice(0, revealedLinkCount + 1), ...outcomeCells].map(
        getCellKey,
      ),
    ),
    revealedImplicationCount: revealedLinkCount,
  };
};
