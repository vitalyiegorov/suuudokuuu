import { GRID_CELL_COUNT } from './grid-cell-count.constant';
import { GRID_SIZE } from './grid-size.constant';

export const ROW_BY_CELL: readonly number[] = Array.from({ length: GRID_CELL_COUNT }, (_, cell) => Math.floor(cell / GRID_SIZE));
