import type { SolutionTechniqueEnum } from '../enum/solution-technique.enum';
import type { TechniqueResultInterface } from '../interface/technique-result.interface';
import type { CellInterface } from '@suuudokuuu/generator';

export const createPlacementResult = (technique: SolutionTechniqueEnum, cell: CellInterface, value: number): TechniqueResultInterface => ({
    technique,
    cell,
    value,
    kind: 'placement',
    eliminations: [],
    reasonCells: [cell]
});
