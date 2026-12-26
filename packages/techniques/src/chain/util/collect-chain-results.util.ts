import { isDefined } from '@rnw-community/shared';

import { compareChainLengths } from '../../@generic/util/compare-chain-lengths.util';
import { getCanonicalTechniqueResults } from '../../@generic/util/get-canonical-technique-results.util';

import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';
import type { TechniqueSearchScopeInterface } from '../../@generic/interface/technique-search-scope.interface';

export const collectChainResults = (
    scope: TechniqueSearchScopeInterface,
    collectForValue: (eliminationValue: number, results: TechniqueResultInterface[]) => void
): TechniqueResultInterface[] => {
    const results: TechniqueResultInterface[] = [];

    for (const eliminationValue of scope.eliminationValues) {
        collectForValue(eliminationValue, results);

        if (isDefined(scope.directTarget) && results.length > 0) {
            return results;
        }
    }

    if (isDefined(scope.directTarget)) {
        return results;
    }

    const canonicalResults = getCanonicalTechniqueResults(results);

    canonicalResults.sort(compareChainLengths);

    return canonicalResults;
};
