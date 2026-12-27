import type { OnEventFn } from '@rnw-community/shared';
import type { CellInterface, ScoredCellsInterface } from '@suuudokuuu/generator';

export interface FieldRefInterface {
    readonly triggerAnimation: OnEventFn<ScoredCellsInterface>;
    readonly triggerCellSuccess: OnEventFn<CellInterface>;
}
