import { getCellKey } from '@suuudokuuu/field-core';
import { useEffect, useRef } from 'react';

import { isDefined } from '@rnw-community/shared';

import { getKeyDigit } from '../util/get-key-digit.util.ts';
import { getKeyDirection } from '../util/get-key-direction.util.ts';

import type { FieldCellType } from '../type/field-cell.type.ts';
import type { FieldEngine } from '@suuudokuuu/field-core';
import type { KeyboardEvent } from 'react';

const INPUT_MODE_KEY = 'n';

export const useFieldBoardKeyboard = (
    engine: FieldEngine,
    snapshot: ReturnType<FieldEngine['getSnapshot']>,
    onDigit: ((digit: number) => void) | undefined
) => {
    const selectedCellRef = useRef<HTMLButtonElement>(null);
    const isKeyboardDrivenRef = useRef(false);
    const { selectedCell } = snapshot;
    const selectedCellKey = isDefined(selectedCell) ? getCellKey(selectedCell) : null;

    useEffect(() => {
        if (isKeyboardDrivenRef.current) {
            isKeyboardDrivenRef.current = false;
            selectedCellRef.current?.focus();
        }
    }, [selectedCellKey]);

    const handleSelect = (cell: FieldCellType) => {
        isKeyboardDrivenRef.current = false;
        engine.selectCell(cell);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const direction = getKeyDirection(event.key);
        const digit = getKeyDigit(event.key);
        const isBoardKey = isDefined(direction) || isDefined(digit) || event.key.toLowerCase() === INPUT_MODE_KEY;

        if (event.altKey || event.ctrlKey || event.metaKey || !isBoardKey) {
            return;
        }

        event.preventDefault();
        if (isDefined(direction)) {
            isKeyboardDrivenRef.current = true;
            if (!isDefined(selectedCell)) {
                engine.selectCell(snapshot.field[0]?.[0]);
            }
            engine.moveSelection(direction);
        } else if (isDefined(digit)) {
            (onDigit ?? engine.inputValue.bind(engine))(digit);
        } else {
            engine.toggleInputMode();
        }
    };

    return { handleKeyDown, handleSelect, selectedCellRef };
};
