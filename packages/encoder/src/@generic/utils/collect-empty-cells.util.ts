import { GRID_CELL_COUNT } from '../constants/grid-cell-count.constant';
import { GRID_EMPTY_CELL } from '../constants/grid-empty-cell.constant';

export const collectEmptyCells = (field: string): number[] => {
    const emptyCells: number[] = [];

    for (let cellIndex = 0; cellIndex < GRID_CELL_COUNT; cellIndex += 1) {
        if (field.charAt(cellIndex) === GRID_EMPTY_CELL) {
            emptyCells.push(cellIndex);
        }
    }

    return emptyCells;
};
