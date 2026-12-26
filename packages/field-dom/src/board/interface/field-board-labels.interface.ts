import type { FieldCellType } from '../type/field-cell.type.ts';
import type { FieldCellViewInterface } from './field-cell-view.interface.ts';

export interface FieldBoardLabelsInterface {
    readonly board: string;
    readonly cell: (cell: FieldCellType, view: FieldCellViewInterface) => string;
}
