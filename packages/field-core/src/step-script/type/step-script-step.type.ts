import type { StepScriptBranchStepInterface } from '../interface/step-script-branch-step.interface';
import type { StepScriptChainStepInterface } from '../interface/step-script-chain-step.interface';
import type { StepScriptPlaceValueStepInterface } from '../interface/step-script-place-value-step.interface';
import type { StepScriptRevealCandidatesStepInterface } from '../interface/step-script-reveal-candidates-step.interface';
import type { StepScriptStrikeCandidatesStepInterface } from '../interface/step-script-strike-candidates-step.interface';

export type StepScriptStepType =
    | StepScriptPlaceValueStepInterface
    | StepScriptRevealCandidatesStepInterface
    | StepScriptStrikeCandidatesStepInterface
    | StepScriptChainStepInterface
    | StepScriptBranchStepInterface;
