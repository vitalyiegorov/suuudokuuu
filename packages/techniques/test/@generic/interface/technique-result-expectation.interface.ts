import type { SolutionTechniqueEnum } from '../../../src/@generic/enum/solution-technique.enum';
import type { CandidateCoordinateSpecType } from '../type/candidate-coordinate-spec.type';

export interface TechniqueResultExpectationInterface {
    technique: SolutionTechniqueEnum;
    kind: 'placement' | 'elimination' | 'guess';
    result: CandidateCoordinateSpecType;
    eliminations: CandidateCoordinateSpecType[];
    reasonCells: [number, number][];
}
