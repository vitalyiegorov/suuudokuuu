import type { TechniqueExampleCandidateInterface } from './technique-example-candidate.interface.ts';
import type { TechniqueExampleRowInterface } from './technique-example-row.interface.ts';

export interface TechniqueExampleInterface {
    rows: TechniqueExampleRowInterface[];
    patternCellLabels: string[];
    eliminations: TechniqueExampleCandidateInterface[];
    placement?: TechniqueExampleCandidateInterface;
}
