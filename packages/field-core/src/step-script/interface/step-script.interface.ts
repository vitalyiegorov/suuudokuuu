import type { StepScriptStepType } from '../type/step-script-step.type.ts';
import type { StepScriptCandidateInterface } from './step-script-candidate.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';
import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

export interface StepScriptInterface {
    technique: SolutionTechniqueEnum;
    patternCells: CellInterface[];
    eliminations: StepScriptCandidateInterface[];
    placement?: StepScriptCandidateInterface;
    steps: StepScriptStepType[];
}
