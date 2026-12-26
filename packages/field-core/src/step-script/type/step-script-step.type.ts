import type { StepScriptBranchStepInterface } from '../interface/step-script-branch-step.interface.ts';
import type { StepScriptChainStepInterface } from '../interface/step-script-chain-step.interface.ts';
import type { StepScriptPlaceValueStepInterface } from '../interface/step-script-place-value-step.interface.ts';
import type { StepScriptRevealCandidatesStepInterface } from '../interface/step-script-reveal-candidates-step.interface.ts';
import type { StepScriptStrikeCandidatesStepInterface } from '../interface/step-script-strike-candidates-step.interface.ts';

export type StepScriptStepType =
    | StepScriptPlaceValueStepInterface
    | StepScriptRevealCandidatesStepInterface
    | StepScriptStrikeCandidatesStepInterface
    | StepScriptChainStepInterface
    | StepScriptBranchStepInterface;
