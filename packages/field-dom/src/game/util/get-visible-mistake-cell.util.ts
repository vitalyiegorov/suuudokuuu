import { getCellKey } from '@suuudokuuu/field-core';

import { isDefined } from '@rnw-community/shared';

import type { FieldCellType } from '../../board/type/field-cell.type.ts';
import type { FieldMistakeRecordInterface } from '../interface/field-mistake-record.interface.ts';
import type { FieldSnapshotInterface } from '@suuudokuuu/field-core';

export const getVisibleMistakeCell = (
    mistakeRecord: FieldMistakeRecordInterface | null,
    snapshot: Pick<FieldSnapshotInterface, 'candidates' | 'mistakes' | 'sudokuString'>
): FieldCellType | null => {
    if (!isDefined(mistakeRecord)) {
        return null;
    }

    const isVisible =
        mistakeRecord.mistakes === snapshot.mistakes &&
        mistakeRecord.sudokuString === snapshot.sudokuString &&
        mistakeRecord.notes === snapshot.candidates[getCellKey(mistakeRecord.cell)];

    return isVisible ? mistakeRecord.cell : null;
};
