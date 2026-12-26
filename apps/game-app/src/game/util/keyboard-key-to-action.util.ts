import { getFieldCell } from '@suuudokuuu/generator';

import { isDefined } from '@rnw-community/shared';

import type { KeyboardActionInterface } from '../interface/keyboard-action.interface.ts';
import type { CellInterface, Sudoku } from '@suuudokuuu/generator';

const ArrowKeysConstant = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

const getNextCellForArrowKey = (key: string, sudoku: Sudoku, selectedCell: CellInterface | undefined): CellInterface | undefined => {
    const currentCell = selectedCell ?? getFieldCell(sudoku.Field, { x: 0, y: 0 });
    const lastIndex = sudoku.Config.fieldSize - 1;

    const cellByArrowKey: Record<string, CellInterface | undefined> = {
        ArrowUp: currentCell.y > 0 ? sudoku.getCellUp(currentCell) : getFieldCell(sudoku.Field, { x: currentCell.x, y: lastIndex }),
        ArrowDown: currentCell.y < lastIndex ? sudoku.getCellDown(currentCell) : getFieldCell(sudoku.Field, { x: currentCell.x, y: 0 }),
        ArrowLeft: currentCell.x > 0 ? sudoku.getCellLeft(currentCell) : getFieldCell(sudoku.Field, { x: lastIndex, y: currentCell.y }),
        ArrowRight: currentCell.x < lastIndex ? sudoku.getCellRight(currentCell) : getFieldCell(sudoku.Field, { x: 0, y: currentCell.y })
    };

    return cellByArrowKey[key];
};

export const keyboardKeyToAction = (key: string, sudoku: Sudoku, selectedCell: CellInterface | undefined): KeyboardActionInterface => {
    if (ArrowKeysConstant.has(key)) {
        return { type: 'select-cell', cell: getNextCellForArrowKey(key, sudoku, selectedCell) };
    }

    if (key === ' ' && isDefined(selectedCell)) {
        return { type: 'toggle-input-mode' };
    }

    if (key === 'Escape') {
        return { type: 'exit' };
    }

    if (isDefined(selectedCell) && /^[1-9]$/u.test(key)) {
        return { type: 'select-value', value: Number(key) };
    }

    return { type: 'noop' };
};
