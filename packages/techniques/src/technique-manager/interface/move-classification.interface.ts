import type { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';

export interface MoveClassificationInterface {
    readonly technique: SolutionTechniqueEnum;
    readonly value: number;
}
