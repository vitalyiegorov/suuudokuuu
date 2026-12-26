import { createInteractiveStrategies } from '../util/create-interactive-strategies.util';

import type { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum';

export const interactiveTechniqueOrder: readonly SolutionTechniqueEnum[] = createInteractiveStrategies().map(({ technique }) => technique);
