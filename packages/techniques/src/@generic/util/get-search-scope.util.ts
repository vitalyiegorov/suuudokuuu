import { getSearchEliminationValues } from './get-search-elimination-values.util';

import type { CandidateContext } from '../class/candidate-context.class';
import type { TechniqueSearchScopeInterface } from '../interface/technique-search-scope.interface';
import type { TechniqueSearchTargetInterface } from '../interface/technique-search-target.interface';

export const getSearchScope = (context: CandidateContext, target?: TechniqueSearchTargetInterface): TechniqueSearchScopeInterface => ({
    eliminationValues: getSearchEliminationValues(context, target),
    ...(target?.intent === 'direct' && { directTarget: target })
});
