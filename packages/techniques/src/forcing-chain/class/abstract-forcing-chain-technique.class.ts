import { isDefined } from '@rnw-community/shared';

import { compareChainLengths } from '../../@generic/util/compare-chain-lengths.util.ts';
import { getCanonicalTechniqueResults } from '../../@generic/util/get-canonical-technique-results.util.ts';
import { getSearchScope } from '../../@generic/util/get-search-scope.util.ts';
import { FORCING_CHAIN_MIN_BRANCHES } from '../constant/forcing-chain-min-branches.constant.ts';
import { createForcingChainResults } from '../util/create-forcing-chain-results.util.ts';
import { hasForcingChainScanBudget } from '../util/has-forcing-chain-scan-budget.util.ts';

import { HypothesisPropagator } from './hypothesis-propagator.class.ts';

import type { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import type { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { TechniqueSearchTargetInterface } from '../../@generic/interface/technique-search-target.interface.ts';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface.ts';
import type { ForcingChainScanInterface } from '../interface/forcing-chain-scan.interface.ts';
import type { HypothesisPropagationInterface } from '../interface/hypothesis-propagation.interface.ts';

const propagatorsByContext = new WeakMap<CandidateContext, HypothesisPropagator>();

const getContextHypothesisPropagator = (context: CandidateContext): HypothesisPropagator => {
    const cachedPropagator = propagatorsByContext.get(context);

    if (isDefined(cachedPropagator)) {
        return cachedPropagator;
    }

    const propagator = HypothesisPropagator.fromContext(context);

    propagatorsByContext.set(context, propagator);

    return propagator;
};

export abstract class AbstractForcingChainTechnique implements TechniqueStrategyInterface {
    abstract readonly technique: SolutionTechniqueEnum;

    find(context: CandidateContext, searchTarget?: TechniqueSearchTargetInterface): TechniqueResultInterface[] {
        const scan: ForcingChainScanInterface = {
            context,
            propagator: getContextHypothesisPropagator(context),
            scope: getSearchScope(context, searchTarget),
            results: [],
            propagationKeys: new Set<number>()
        };

        this.collectResults(scan);

        if (isDefined(scan.scope.directTarget)) {
            return scan.results;
        }

        const canonicalResults = getCanonicalTechniqueResults(scan.results);

        canonicalResults.sort(compareChainLengths);

        return canonicalResults;
    }

    protected collectBranchResults(
        scan: ForcingChainScanInterface,
        branches: readonly number[],
        propagateBranch: (branch: number) => HypothesisPropagationInterface
    ): boolean {
        if (branches.length < FORCING_CHAIN_MIN_BRANCHES) {
            return true;
        }

        if (!hasForcingChainScanBudget(scan, branches.length)) {
            scan.context.markSearchCapped();

            return false;
        }

        const propagations = branches.map(propagateBranch);

        scan.results.push(...createForcingChainResults(this.technique, scan, propagations));

        return !isDefined(scan.scope.directTarget) || scan.results.length === 0;
    }

    protected abstract collectResults(scan: ForcingChainScanInterface): void;
}
