import { getSearchEliminationValues } from "./get-search-elimination-values.util.ts";

import type { CandidateContext } from "../class/candidate-context.class.ts";
import type { TechniqueSearchScopeInterface } from "../interface/technique-search-scope.interface.ts";
import type { TechniqueSearchTargetInterface } from "../interface/technique-search-target.interface.ts";

export const getSearchScope = (
  context: CandidateContext,
  target?: TechniqueSearchTargetInterface,
): TechniqueSearchScopeInterface => ({
  eliminationValues: getSearchEliminationValues(context, target),
  ...(target?.intent === "direct" && { directTarget: target }),
});
