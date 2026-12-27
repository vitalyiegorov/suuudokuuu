import type { CandidateContext } from '../class/candidate-context.class.ts';
import type { TechniqueSearchTargetInterface } from '../interface/technique-search-target.interface.ts';

export const getSearchEliminationValues = (context: CandidateContext, target?: TechniqueSearchTargetInterface): readonly number[] => {
    if (!target) {
        return context.getValues();
    }

    if (target.intent === 'enabling') {
        return [target.value];
    }

    const values = context.getCandidates(target.cell).filter(value => value !== target.value);

    values.sort((firstValue, secondValue) => firstValue - secondValue);

    return values;
};
