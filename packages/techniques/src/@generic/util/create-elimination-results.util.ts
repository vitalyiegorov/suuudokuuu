import { isDefined } from '@rnw-community/shared';

import type { SolutionTechniqueEnum } from '../enum/solution-technique.enum.ts';
import type { CandidateEliminationInterface } from '../interface/candidate-elimination.interface.ts';
import type { TechniqueResultInterface } from '../interface/technique-result.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';

export const createEliminationResults = (
    technique: SolutionTechniqueEnum,
    eliminations: CandidateEliminationInterface[],
    reasonCells: readonly CellInterface[]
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
            reasonCells: [...reasonCells]
        }
    ];
};
