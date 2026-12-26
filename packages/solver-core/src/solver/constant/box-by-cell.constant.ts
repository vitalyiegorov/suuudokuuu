import { GRID_BOX_SIZE } from './grid-box-size.constant';
import { GRID_SIZE } from './grid-size.constant';
import { ROW_BY_CELL } from './row-by-cell.constant';

export const BOX_BY_CELL: readonly number[] = ROW_BY_CELL.map(
    (row, cell) => Math.floor(row / GRID_BOX_SIZE) * GRID_BOX_SIZE + Math.floor((cell % GRID_SIZE) / GRID_BOX_SIZE)
);
