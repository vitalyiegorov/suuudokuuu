import type { CandidateUnitTypeType } from '../type/candidate-unit-type.type';

export interface BoardUnitDescriptorInterface {
    type: CandidateUnitTypeType;
    index: number;
    cellIndexes: readonly number[];
}
