import type { StepScriptCandidateInterface } from './step-script-candidate.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';
import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

export interface StepScriptNarrationInterface {
    technique: SolutionTechniqueEnum;
    cells: CellInterface[];
    values: number[];
    placement?: StepScriptCandidateInterface;
    unitCells?: readonly CellInterface[];
}
