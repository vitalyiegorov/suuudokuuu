import type { CellInterface } from '@suuudokuuu/generator';

type TechniqueSearchIntentType = 'direct' | 'enabling';

export interface TechniqueSearchTargetInterface {
    readonly cell: CellInterface;
    readonly value: number;
    readonly intent: TechniqueSearchIntentType;
}
