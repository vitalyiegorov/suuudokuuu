import type { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { TechniqueSearchScopeInterface } from '../../@generic/interface/technique-search-scope.interface.ts';
import type { HypothesisPropagator } from '../class/hypothesis-propagator.class.ts';

export interface ForcingChainScanInterface {
    readonly context: CandidateContext;
    readonly propagator: HypothesisPropagator;
    readonly scope: TechniqueSearchScopeInterface;
    readonly results: TechniqueResultInterface[];
    readonly propagationKeys: Set<number>;
}
