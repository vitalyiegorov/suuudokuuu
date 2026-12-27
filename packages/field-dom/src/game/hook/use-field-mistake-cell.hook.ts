import { getCellKey } from '@suuudokuuu/field-core';
import { useEffect, useState } from 'react';

import { isDefined } from '@rnw-community/shared';

import { getVisibleMistakeCell } from '../util/get-visible-mistake-cell.util.ts';

import type { FieldCellType } from '../../board/type/field-cell.type.ts';
import type { FieldMistakeRecordInterface } from '../interface/field-mistake-record.interface.ts';
import type { FieldEngine, FieldSnapshotInterface } from '@suuudokuuu/field-core';

export const useFieldMistakeCell = (engine: FieldEngine, snapshot: FieldSnapshotInterface): FieldCellType | null => {
    const [mistakeRecord, setMistakeRecord] = useState<FieldMistakeRecordInterface | null>(null);

    useEffect(() => {
        const unsubscribeMistakes = engine.on('mistake', ({ cell, mistakes }) => {
            const { candidates, sudokuString } = engine.getSnapshot();
            setMistakeRecord({ cell, mistakes, sudokuString, notes: candidates[getCellKey(cell)] });
        });
        const unsubscribeChanges = engine.subscribe(() => {
            const nextSnapshot = engine.getSnapshot();
            setMistakeRecord(record => (isDefined(getVisibleMistakeCell(record, nextSnapshot)) ? record : null));
        });

        return () => {
            unsubscribeMistakes();
            unsubscribeChanges();
        };
    }, [engine]);

    return getVisibleMistakeCell(mistakeRecord, snapshot);
};
