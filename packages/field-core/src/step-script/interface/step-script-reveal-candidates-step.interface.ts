import type { StepScriptStepKindEnum } from '../enum/step-script-step-kind.enum.ts';
import type { StepScriptCandidateInterface } from './step-script-candidate.interface.ts';
import type { StepScriptNarrationInterface } from './step-script-narration.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';

export interface StepScriptRevealCandidatesStepInterface {
    kind: StepScriptStepKindEnum.RevealCandidates;
    patternCells: CellInterface[];
    candidates: StepScriptCandidateInterface[];
    narration: StepScriptNarrationInterface;
}
