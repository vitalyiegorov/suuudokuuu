import type { StepScriptStepKindEnum } from '../enum/step-script-step-kind.enum.ts';
import type { StepScriptNarrationInterface } from './step-script-narration.interface.ts';
import type { ChainCandidateInterface } from '@suuudokuuu/techniques';

export interface StepScriptChainStepInterface {
    readonly kind: StepScriptStepKindEnum.SHOW_CHAIN;
    readonly chain: readonly ChainCandidateInterface[];
    readonly narration: StepScriptNarrationInterface;
}
