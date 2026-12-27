import { getCellKey } from '@suuudokuuu/field-core';
import { useState } from 'react';

import { isDefined, isNotEmptyArray } from '@rnw-community/shared';

import type { FieldEngine, FieldSnapshotInterface } from '@suuudokuuu/field-core';
import type { CellInterface } from '@suuudokuuu/generator';
import type { MouseEvent, RefObject } from 'react';

export const useEntryControls = (
    engine: FieldEngine,
    { candidates, selectedCell }: Pick<FieldSnapshotInterface, 'candidates' | 'selectedCell'>,
    shouldFocusResultRef: RefObject<boolean>
) => {
    const [mistakeCell, setMistakeCell] = useState<CellInterface | null>(null);
    const hasMistake = isDefined(mistakeCell) && engine.Sudoku.isSameCell(mistakeCell, selectedCell);
    const canErase =
        isDefined(selectedCell) &&
        (hasMistake || engine.canEraseValue(selectedCell) || isNotEmptyArray(candidates[getCellKey(selectedCell)]));

    const onDigit = (digit: number, focusResult = true) => {
        const current = engine.getSnapshot();
        if (
            isDefined(current.stepScript) ||
            !engine.Sudoku.isBlankCell(current.selectedCell) ||
            !engine.Sudoku.PossibleValues.includes(digit)
        ) {
            return;
        }
        shouldFocusResultRef.current = focusResult;
        const result = engine.inputValue(digit);
        setMistakeCell(result?.isCorrect === false ? result.cell : null);
    };

    const onUndo = () => {
        if (engine.undo()) {
            setMistakeCell(null);
        }
    };

    const onRedo = (event?: MouseEvent<HTMLButtonElement>) => {
        shouldFocusResultRef.current = !isDefined(event) || event.detail === 0;
        if (engine.redo()) {
            setMistakeCell(null);
        }
    };

    const onErase = () => {
        if (!canErase || !isDefined(selectedCell)) {
            return;
        }

        if (hasMistake) {
            setMistakeCell(null);
        } else if (engine.canEraseValue(selectedCell)) {
            engine.eraseValue(selectedCell);
        } else {
            engine.clearCandidates(selectedCell);
        }
    };

    const clearMistake = () => setMistakeCell(null);

    return { canErase, clearMistake, mistakeCell, onDigit, onErase, onRedo, onUndo };
};
