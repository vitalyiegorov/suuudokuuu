import { isDefined } from '@rnw-community/shared';

import { isProgressingResult } from './is-progressing-result.util.ts';

import type { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface.ts';

export const findProgressingStep = (
    context: CandidateContext,
    strategies: TechniqueStrategyInterface[]
): TechniqueResultInterface | null => {
    if (context.hasContradiction() || context.isSolved()) {
        return null;
    }

    for (const strategy of strategies) {
        const result = strategy.find(context).find(candidate => isProgressingResult(context, candidate));

        if (isDefined(result)) {
            return result;
        }
    }

    return null;
};
