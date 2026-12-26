import type { CellInterface } from '@suuudokuuu/generator';

export const getIndexedCell = (cells: readonly CellInterface[], index: number): CellInterface => {
    const cell = cells[index];

    if (!cell) {
        throw new RangeError(`No cell at index ${index}`);
    }

    return cell;
};
