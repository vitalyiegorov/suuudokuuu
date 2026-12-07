import type { FieldCellType } from '../types/field-cell.type';
import type { FieldCellViewInterface } from './field-cell-view.interface';

export interface FieldBoardLabelsInterface {
    readonly board: string;
    readonly cell: (cell: FieldCellType, view: FieldCellViewInterface) => string;
}
