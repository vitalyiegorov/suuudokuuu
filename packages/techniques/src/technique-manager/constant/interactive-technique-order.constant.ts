import { createInteractiveStrategies } from "../util/create-interactive-strategies.util.ts";

import type { SolutionTechniqueEnum } from "../../@generic/enum/solution-technique.enum.ts";

export const interactiveTechniqueOrder: readonly SolutionTechniqueEnum[] =
  createInteractiveStrategies().map(({ technique }) => technique);
