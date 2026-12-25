import { COLUMN_BY_CELL } from './column-by-cell.constant';
import { GRID_BOX_SIZE } from './grid-box-size.constant';
import { ROW_BY_CELL } from './row-by-cell.constant';

export const BOX_BY_CELL: readonly number[] = ROW_BY_CELL.map(
    (row, cell) => Math.floor(row / GRID_BOX_SIZE) * GRID_BOX_SIZE + Math.floor(COLUMN_BY_CELL[cell] / GRID_BOX_SIZE)
);
