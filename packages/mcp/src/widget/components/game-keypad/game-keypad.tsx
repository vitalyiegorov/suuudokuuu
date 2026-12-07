import { getCellKey } from '@suuudokuuu/field-core';
import { useFieldSnapshot } from '@suuudokuuu/field-core/react';

import { isDefined } from '@rnw-community/shared';

import type { FieldEngine } from '@suuudokuuu/field-core';
import type { MouseEvent } from 'react';

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

interface Props {
    readonly engine: FieldEngine;
    readonly onDigit: (digit: number, focusResult: boolean) => void;
}

export const GameKeypad = ({ engine, onDigit }: Props) => {
    const { candidates, inputMode, selectedCell, stepScript } = useFieldSnapshot(engine);
    const isHint = isDefined(stepScript);
    const isNotesMode = inputMode === 'candidate' && !isHint;
    const keypadLabel = isNotesMode ? 'Note digits' : 'Number pad';
    const keypadMode = isHint ? 'normal' : inputMode;
    const selectedCandidates = isDefined(selectedCell) ? (candidates[getCellKey(selectedCell)] ?? []) : [];

    return (
        <div aria-label={keypadLabel} className="game-keypad" data-input-mode={keypadMode} role="group">
            {DIGITS.map(digit => {
                const isComplete = !isHint && !engine.Sudoku.PossibleValues.includes(digit);
                const isNoted = !isComplete && isNotesMode && selectedCandidates.includes(digit);
                const isDisabled = isComplete || isHint;
                const actionLabel = isNotesMode ? `Note ${digit}` : `Enter ${digit}`;
                const label = isComplete ? `${digit} complete` : actionLabel;
                const tabIndex = isDisabled ? -1 : 0;
                const noteProps = isNotesMode && !isComplete ? { className: 'game-keypad__note' } : {};
                const noteButtonProps = { ...(isNotesMode && { 'aria-pressed': isNoted }) };

                const handleInput = (event: MouseEvent<HTMLButtonElement>) => void onDigit(digit, event.detail === 0);

                return (
                    <button
                        aria-label={label}
                        aria-disabled={isDisabled}
                        className="game-keypad__digit"
                        data-complete={isComplete}
                        data-noted={isNoted}
                        disabled={isDisabled}
                        key={digit}
                        onClick={handleInput}
                        tabIndex={tabIndex}
                        type="button"
                        {...noteButtonProps}
                    >
                        <span {...noteProps}>{digit}</span>
                    </button>
                );
            })}
        </div>
    );
};
