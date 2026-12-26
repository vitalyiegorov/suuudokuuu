import type { StepScriptStepKindEnum } from '../enum/step-script-step-kind.enum.ts';
import type { StepScriptCandidateInterface } from './step-script-candidate.interface.ts';
import type { StepScriptNarrationInterface } from './step-script-narration.interface.ts';

export interface StepScriptStrikeCandidatesStepInterface {
    kind: StepScriptStepKindEnum.StrikeCandidates;
    eliminations: StepScriptCandidateInterface[];
    narration: StepScriptNarrationInterface;
}
