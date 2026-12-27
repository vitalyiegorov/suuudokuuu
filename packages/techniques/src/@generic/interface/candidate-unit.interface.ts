import type { CandidateUnitTypeType } from '../type/candidate-unit-type.type.ts';
import type { CellInterface } from '@suuudokuuu/generator';

export interface CandidateUnitInterface {
    readonly type: CandidateUnitTypeType;
    readonly index: number;
    readonly cells: readonly CellInterface[];
}
