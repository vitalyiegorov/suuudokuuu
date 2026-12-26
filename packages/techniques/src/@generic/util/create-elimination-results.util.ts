import { isDefined, isPositiveNumber } from '@rnw-community/shared';

import type { SolutionTechniqueEnum } from '../enum/solution-technique.enum';
import type { CandidateEliminationInterface } from '../interface/candidate-elimination.interface';
import type { TechniqueResultInterface } from '../interface/technique-result.interface';
import type { CellInterface } from '@suuudokuuu/generator';

export const createEliminationResults = (
    technique: SolutionTechniqueEnum,
    eliminations: CandidateEliminationInterface[],
    reasonCells: readonly CellInterface[],
    chainLength?: number
): TechniqueResultInterface[] => {
    const [firstElimination] = eliminations;

    if (!isDefined(firstElimination)) {
        return [];
    }

    return [
        {
            technique,
            cell: firstElimination.cell,
            value: firstElimination.value,
            kind: 'elimination',
            eliminations,
            reasonCells: [...reasonCells],
            ...(isPositiveNumber(chainLength) && { chainLength })
        }
    ];
};
