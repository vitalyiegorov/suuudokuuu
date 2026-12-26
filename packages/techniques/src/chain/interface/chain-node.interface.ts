import type { CellInterface } from '@suuudokuuu/generator';

export interface ChainNodeInterface {
    readonly cell: CellInterface;
    readonly parent?: ChainNodeInterface;
    readonly pathLength: number;
}
