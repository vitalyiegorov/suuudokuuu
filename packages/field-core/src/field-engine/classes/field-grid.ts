import { Sudoku, cloneField } from '@suuudokuuu/generator';

import { isDefined } from '@rnw-community/shared';

import { getNeighbourCell } from '../utils/get-neighbour-cell.util';

import type { FieldEngineOptionsInterface } from '../interfaces/field-engine-options.interface';
import type { FieldSnapshotInterface } from '../interfaces/field-snapshot.interface';
import type { FieldDirectionType } from '../types/field-direction.type';
import type { CellInterface } from '@suuudokuuu/generator';

export class FieldGrid {
    private readonly originalPuzzleString: string;
    private sudoku: Sudoku;
    private selectedCell?: CellInterface;

    constructor({ sudokuString, originalPuzzleString, solutionString }: FieldEngineOptionsInterface) {
        this.originalPuzzleString = originalPuzzleString ?? sudokuString;
        this.sudoku = isDefined(solutionString)
            ? Sudoku.fromPuzzleAndSolution(sudokuString, solutionString)
            : Sudoku.fromString(sudokuString);
    }

    get Sudoku(): Sudoku {
        return this.sudoku;
    }

    get SelectedCell(): CellInterface | undefined {
        return this.selectedCell;
    }

    get Snapshot(): Pick<FieldSnapshotInterface, 'field' | 'sudokuString' | 'isWon' | 'selectedCell'> {
        return {
            field: cloneField(this.sudoku.Field),
            sudokuString: this.sudoku.toString(),
            isWon: this.sudoku.PossibleValues.length === 0,
            ...(isDefined(this.selectedCell) && { selectedCell: this.selectedCell })
        };
    }

    selectCell(cell?: CellInterface): void {
        this.selectedCell = cell;
    }

    moveSelection(direction: FieldDirectionType): void {
        this.selectedCell = getNeighbourCell(this.sudoku, direction, this.selectedCell);
    }

    getEraseIndex(cell: CellInterface): number {
        const index = cell.y * this.sudoku.Field.length + cell.x;
        const originalValue = this.originalPuzzleString[index];

        return (originalValue === '.' || originalValue === '0') && !this.sudoku.isBlankCell(cell) ? index : -1;
    }

    getErasedGrid(cell: CellInterface): string | null {
        const index = this.getEraseIndex(cell);
        if (index < 0) {
            return null;
        }
        const sudokuString = this.sudoku.toString();

        return `${sudokuString.slice(0, index)}.${sudokuString.slice(index + 1)}`;
    }

    restore(sudokuString: string): void {
        if (sudokuString === this.sudoku.toString()) {
            return;
        }
        const solution = this.sudoku.FullField.flat()
            .map(cell => cell.value)
            .join('');
        this.sudoku = Sudoku.fromPuzzleAndSolution(sudokuString, solution);
        if (isDefined(this.selectedCell)) {
            this.selectedCell = this.sudoku.Field[this.selectedCell.y][this.selectedCell.x];
        }
    }
}
