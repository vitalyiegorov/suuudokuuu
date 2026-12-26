import type { CellInterface } from '@suuudokuuu/generator';

const getCenter = (index: number, cellSize: number, cellMargin: number): number =>
    index * cellSize + Math.floor(index / 3) * cellMargin + cellSize / 2;

export const gameGetCellCenter = (cell: CellInterface, cellSize: number, cellMargin: number) => ({
    x: getCenter(cell.x, cellSize, cellMargin),
    y: getCenter(cell.y, cellSize, cellMargin)
});
