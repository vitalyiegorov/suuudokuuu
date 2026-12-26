import type { SolutionTechniqueEnum } from '../enum/solution-technique.enum';

export interface SizedTechniqueDescriptorInterface {
    readonly technique: SolutionTechniqueEnum;
    readonly size: number;
}
