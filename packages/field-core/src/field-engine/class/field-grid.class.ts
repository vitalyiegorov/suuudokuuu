import { Sudoku, cloneField, getFieldCell } from '@suuudokuuu/generator';

import { isDefined } from '@rnw-community/shared';

import type { FieldEngineOptionsInterface } from '../interface/field-engine-options.interface.ts';
import type { FieldSnapshotInterface } from '../interface/field-snapshot.interface.ts';
import type { FieldDirectionType } from '../type/field-direction.type.ts';
import type { CellInterface } from '@suuudokuuu/generator';

const getNeighbourCell = (sudoku: Sudoku, direction: FieldDirectionType, selectedCell?: CellInterface): CellInterface | undefined => {
    switch (direction) {
        case 'left':
            return sudoku.getCellLeft(selectedCell);
        case 'right':
            return sudoku.getCellRight(selectedCell);
        case 'up':
            return sudoku.getCellUp(selectedCell);
        case 'down':
        default:
            return sudoku.getCellDown(selectedCell);
    }
};

export class FieldGrid {
    private readonly originalPuzzleString: string;
    private sudoku: Sudoku;
    private selectedCell: CellInterface | undefined;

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
            this.selectedCell = getFieldCell(this.sudoku.Field, this.selectedCell);
        }
    }
}
