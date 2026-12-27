import type { FieldCellType } from '../type/field-cell.type.ts';
import type { StepScriptStateInterface } from '@suuudokuuu/field-core';

export interface FieldCellViewContextInterface {
    readonly givenCellKeys: ReadonlySet<string>;
    readonly stepState: StepScriptStateInterface;
    readonly selectedCell?: FieldCellType;
    readonly mistakeCell?: FieldCellType;
}
