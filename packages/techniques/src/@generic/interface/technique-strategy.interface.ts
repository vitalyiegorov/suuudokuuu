import type { CandidateContext } from "../class/candidate-context.class.ts";
import type { SolutionTechniqueEnum } from "../enum/solution-technique.enum.ts";
import type { TechniqueResultInterface } from "./technique-result.interface.ts";
import type { TechniqueSearchTargetInterface } from "./technique-search-target.interface.ts";

export interface TechniqueStrategyInterface {
  readonly technique: SolutionTechniqueEnum;

  find(
    context: CandidateContext,
    target?: TechniqueSearchTargetInterface,
  ): TechniqueResultInterface[];
}
