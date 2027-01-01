import { StepScriptStepKindEnum } from "@suuudokuuu/field-core";

import type {
  StepScriptBranchStepInterface,
  StepScriptChainStepInterface,
} from "@suuudokuuu/field-core";
import type { ChainCandidateInterface } from "@suuudokuuu/techniques";

export const gameGetWitnessCandidates = (
  step: StepScriptBranchStepInterface | StepScriptChainStepInterface,
): readonly ChainCandidateInterface[] =>
  step.kind === StepScriptStepKindEnum.SHOW_CHAIN
    ? step.chain
    : [step.branch.assumption, ...step.branch.implications];
