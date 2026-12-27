import { isNotEmptyArray } from "@rnw-community/shared";

import type { CandidateContext } from "../../@generic/class/candidate-context.class.ts";
import type { TechniqueResultInterface } from "../../@generic/interface/technique-result.interface.ts";

export const isProgressingResult = (
  context: CandidateContext,
  result: TechniqueResultInterface,
): boolean => {
  if (result.kind === "placement") {
    return isNotEmptyArray(context.getCandidates(result.cell));
  }

  return result.eliminations.some((elimination) =>
    context.getCandidates(elimination.cell).includes(elimination.value),
  );
};
