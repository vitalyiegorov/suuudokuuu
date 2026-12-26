import { BOX_BY_CELL } from '../constant/box-by-cell.constant.ts';
import { COLUMN_BY_CELL } from '../constant/column-by-cell.constant.ts';
import { GRID_BLANK_VALUE } from '../constant/grid-blank-value.constant.ts';
import { GRID_CELL_COUNT } from '../constant/grid-cell-count.constant.ts';
import { GRID_SIZE } from '../constant/grid-size.constant.ts';
import { ROW_BY_CELL } from '../constant/row-by-cell.constant.ts';

export const isCompleteValidGrid = (grid: Uint8Array): boolean => {
    if (grid.length !== GRID_CELL_COUNT) {
        return false;
    }

    const rowMasks = new Uint16Array(GRID_SIZE);
    const columnMasks = new Uint16Array(GRID_SIZE);
    const boxMasks = new Uint16Array(GRID_SIZE);

    for (let cell = 0; cell < GRID_CELL_COUNT; cell += 1) {
        const value = grid[cell] ?? GRID_BLANK_VALUE;
        const isOutOfDigitRange = value < 1 || value > GRID_SIZE;
        if (isOutOfDigitRange) {
            return false;
        }

        const row = ROW_BY_CELL[cell] ?? 0;
        const column = COLUMN_BY_CELL[cell] ?? 0;
        const box = BOX_BY_CELL[cell] ?? 0;

        const bit = 1 << (value - 1);

        const rowMask = rowMasks[row] ?? 0;
        const columnMask = columnMasks[column] ?? 0;
        const boxMask = boxMasks[box] ?? 0;

        const hasDuplicate = ((rowMask | columnMask | boxMask) & bit) !== 0;
        if (hasDuplicate) {
            return false;
        }

        rowMasks[row] = rowMask | bit;
        columnMasks[column] = columnMask | bit;
        boxMasks[box] = boxMask | bit;
    }

    return true;
};
