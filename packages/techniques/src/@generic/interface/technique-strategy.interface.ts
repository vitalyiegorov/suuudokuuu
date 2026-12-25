import type { CandidateContext } from '../class/candidate-context.class';
import type { SolutionTechniqueEnum } from '../enum/solution-technique.enum';
import type { TechniqueResultInterface } from './technique-result.interface';
import type { TechniqueSearchTargetInterface } from './technique-search-target.interface';

export interface TechniqueStrategyInterface {
    readonly technique: SolutionTechniqueEnum;

    find(context: CandidateContext, target?: TechniqueSearchTargetInterface): TechniqueResultInterface[];
}
