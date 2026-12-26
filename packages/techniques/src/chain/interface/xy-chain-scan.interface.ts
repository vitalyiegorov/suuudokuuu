import type { CandidateContext } from '../../@generic/class/candidate-context.class';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';
import type { TechniqueSearchTargetInterface } from '../../@generic/interface/technique-search-target.interface';

export interface XYChainScanInterface {
    readonly context: CandidateContext;
    readonly eliminationValue: number;
    readonly results: TechniqueResultInterface[];
    readonly target: TechniqueSearchTargetInterface | undefined;
    linkVisits: number;
    resultsAtStart: number;
}
