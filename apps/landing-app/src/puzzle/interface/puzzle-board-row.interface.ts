import type { PuzzleBoardCellInterface } from './puzzle-board-cell.interface.ts';

export interface PuzzleBoardRowInterface {
    index: number;
    cells: PuzzleBoardCellInterface[];
}
