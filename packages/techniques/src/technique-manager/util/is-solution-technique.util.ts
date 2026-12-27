import { isNumber } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';

const solutionTechniques = Object.values(SolutionTechniqueEnum).filter(isNumber);

export const isSolutionTechnique = (value: unknown): value is SolutionTechniqueEnum =>
    isNumber(value) && solutionTechniques.some(technique => technique === value);
