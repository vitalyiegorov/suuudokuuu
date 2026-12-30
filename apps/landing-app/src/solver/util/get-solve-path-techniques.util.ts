import { TECHNIQUE_LADDER } from "../../rating/constant/technique-ladder.constant.ts";

import type { SolverStepInterface } from "../interface/solver-step.interface.ts";
import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

export const getSolvePathTechniques = (
  steps: readonly SolverStepInterface[],
): SolutionTechniqueEnum[] => {
  const usedTechniques = new Set(steps.map((step) => step.technique));

  return TECHNIQUE_LADDER.filter((technique) => usedTechniques.has(technique));
};
