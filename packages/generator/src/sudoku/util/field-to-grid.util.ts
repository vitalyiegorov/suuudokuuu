import { GRID_BLANK_VALUE, GRID_CELL_COUNT, GRID_SIZE } from '@suuudokuuu/solver-core';

import type { FieldInterface } from '../interface/field.interface';

export const fieldToGrid = (field: FieldInterface, blankCellValue = GRID_BLANK_VALUE): Uint8Array => {
    const grid = new Uint8Array(GRID_CELL_COUNT);

    for (const { x, y, value } of field.flat()) {
        grid[y * GRID_SIZE + x] = value === blankCellValue ? GRID_BLANK_VALUE : value;
    }

    return grid;
};
