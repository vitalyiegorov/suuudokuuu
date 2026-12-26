import type { CandidateContext } from '../../@generic/class/candidate-context.class';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';
import type { TechniqueSearchScopeInterface } from '../../@generic/interface/technique-search-scope.interface';
import type { HypothesisPropagator } from '../class/hypothesis-propagator.class';

export interface ForcingChainScanInterface {
    readonly context: CandidateContext;
    readonly propagator: HypothesisPropagator;
    readonly scope: TechniqueSearchScopeInterface;
    readonly results: TechniqueResultInterface[];
    readonly propagationKeys: Set<number>;
}
