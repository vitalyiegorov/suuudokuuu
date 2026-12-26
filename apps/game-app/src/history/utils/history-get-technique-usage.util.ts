import { seTechniqueRatings } from '@suuudokuuu/rating';
import { SolutionTechniqueEnum, isSolutionTechnique } from '@suuudokuuu/techniques';

import { isPositiveNumber } from '@rnw-community/shared';

import type { TechniqueUsageInterface } from '../interfaces/technique-usage.interface.ts';

export const historyGetTechniqueUsageList = (
    techniqueUsageCounts: Partial<Record<SolutionTechniqueEnum, number>>
): readonly TechniqueUsageInterface[] => {
    const usages = Object.values(SolutionTechniqueEnum)
        .filter(isSolutionTechnique)
        .map(technique => ({
            technique,
            count: techniqueUsageCounts[technique] ?? 0,
            seValue: seTechniqueRatings[technique]
        }))
        .filter(usage => isPositiveNumber(usage.count));

    usages.sort((first, second) => second.seValue - first.seValue || first.technique - second.technique);

    return usages;
};
