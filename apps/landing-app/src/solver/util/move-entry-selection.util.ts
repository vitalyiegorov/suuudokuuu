import { isDefined } from '@rnw-community/shared';

import { ENTRY_GRID } from '../constant/entry-grid.constant.ts';

const NO_OFFSET = 0;
const COLUMN_OFFSETS: Record<string, number | undefined> = { ArrowLeft: -1, ArrowRight: 1 };
const ROW_OFFSETS: Record<string, number | undefined> = { ArrowUp: -1, ArrowDown: 1 };

const clampToGrid = (value: number): number => Math.min(Math.max(value, 0), ENTRY_GRID.SIZE - 1);

export const moveEntrySelection = (index: number, key: string): number | null => {
    const columnOffset = COLUMN_OFFSETS[key];
    const rowOffset = ROW_OFFSETS[key];

    if (!isDefined(columnOffset) && !isDefined(rowOffset)) {
        return null;
    }

    const nextColumn = clampToGrid((index % ENTRY_GRID.SIZE) + (columnOffset ?? NO_OFFSET));
    const nextRow = clampToGrid(Math.floor(index / ENTRY_GRID.SIZE) + (rowOffset ?? NO_OFFSET));

    return nextRow * ENTRY_GRID.SIZE + nextColumn;
};
