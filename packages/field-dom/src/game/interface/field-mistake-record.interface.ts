import type { FieldCellType } from '../../board/type/field-cell.type.ts';

export interface FieldMistakeRecordInterface {
    readonly cell: FieldCellType;
    readonly mistakes: number;
    readonly sudokuString: string;
    readonly notes: readonly number[] | undefined;
}
