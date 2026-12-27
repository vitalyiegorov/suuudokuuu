import type { SolutionTechniqueEnum } from '../enum/solution-technique.enum.ts';

export interface SizedTechniqueDescriptorInterface {
    readonly technique: SolutionTechniqueEnum;
    readonly size: number;
}
