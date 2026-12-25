import { GRID_CELL_COUNT } from '../constants/grid-cell-count.constant';

export const isValidCellIndex = (index: number) => Number.isInteger(index) && index >= 0 && index < GRID_CELL_COUNT;
