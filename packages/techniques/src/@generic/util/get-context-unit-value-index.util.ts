import { isDefined } from '@rnw-community/shared';

import { UnitValueIndex } from '../class/unit-value-index.class.ts';

import type { CandidateContext } from '../class/candidate-context.class.ts';

const unitValueIndexesByContext = new WeakMap<CandidateContext, UnitValueIndex>();

export const getContextUnitValueIndex = (context: CandidateContext): UnitValueIndex => {
    const cachedUnitValueIndex = unitValueIndexesByContext.get(context);

    if (isDefined(cachedUnitValueIndex)) {
        return cachedUnitValueIndex;
    }

    const unitValueIndex = new UnitValueIndex(context);

    unitValueIndexesByContext.set(context, unitValueIndex);

    return unitValueIndex;
};
