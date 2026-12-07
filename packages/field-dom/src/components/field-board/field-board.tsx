'use client';

import { buildStepScriptState, getCellKey } from '@suuudokuuu/field-core';
import { useFieldSnapshot } from '@suuudokuuu/field-core/react';
import { useEffect, useRef } from 'react';

import { isDefined } from '@rnw-community/shared';

import { getFieldClassName } from '../../utils/get-field-class-name.util';
import { getKeyDigit } from '../../utils/get-key-digit.util';
import { getKeyDirection } from '../../utils/get-key-direction.util';
import { FieldBoardRow } from '../field-board-row/field-board-row';
import { FieldWitnessOverlay } from '../field-witness-overlay/field-witness-overlay';

import type { FieldBoardLabelsInterface } from '../../interfaces/field-board-labels.interface';
import type { FieldCellViewContextInterface } from '../../interfaces/field-cell-view-context.interface';
import type { FieldCellType } from '../../types/field-cell.type';
import type { FieldEngine } from '@suuudokuuu/field-core';
import type { KeyboardEvent } from 'react';

const EMPTY_GIVEN_CELL_KEYS: ReadonlySet<string> = new Set<string>();
const INPUT_MODE_KEY = 'n';

interface Props extends Partial<Pick<FieldCellViewContextInterface, 'givenCellKeys' | 'mistakeCell' | 'stepState'>> {
    readonly engine: FieldEngine;
    readonly labels: FieldBoardLabelsInterface;
    readonly className?: string;
    readonly onDigit?: (digit: number) => void;
}

export const FieldBoard = ({
    className,
    engine,
    givenCellKeys = EMPTY_GIVEN_CELL_KEYS,
    labels,
    mistakeCell,
    onDigit,
    stepState
}: Props) => {
    const snapshot = useFieldSnapshot(engine);
    const selectedCellRef = useRef<HTMLButtonElement>(null);
    const isKeyboardDrivenRef = useRef(false);

    const { hintLevel, revealedImplicationCount: snapshotLinkCount, selectedCell, stepIndex, stepScript } = snapshot;
    const selectedCellKey = isDefined(selectedCell) ? getCellKey(selectedCell) : null;
    const context: FieldCellViewContextInterface = {
        givenCellKeys,
        stepState: stepState ?? buildStepScriptState(stepScript, stepIndex, hintLevel, snapshotLinkCount),
        ...(isDefined(selectedCell) && { selectedCell }),
        ...(isDefined(mistakeCell) && { mistakeCell })
    };
    const { explanation, revealedImplicationCount } = context.stepState;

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
        if (
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            (!isDefined(direction) && !isDefined(digit) && event.key.toLowerCase() !== INPUT_MODE_KEY)
        ) {
            return;
        }

        event.preventDefault();
        if (isDefined(direction)) {
            isKeyboardDrivenRef.current = true;
            if (!isDefined(selectedCell)) {
                engine.selectCell(snapshot.field[0][0]);
            }
            engine.moveSelection(direction);
        } else if (isDefined(digit)) {
            (onDigit ?? engine.inputValue.bind(engine))(digit);
        } else {
            engine.toggleInputMode();
        }
    };

    return (
        <div
            aria-label={labels.board}
            className={getFieldClassName('field-board', className)}
            data-input-mode={snapshot.inputMode}
            onKeyDown={handleKeyDown}
            role="grid"
        >
            {snapshot.field.map((row, rowIndex) => (
                <FieldBoardRow
                    context={context}
                    engine={engine}
                    key={rowIndex}
                    labels={labels}
                    onSelect={handleSelect}
                    row={row}
                    selectedCellRef={selectedCellRef}
                />
            ))}
            {isDefined(explanation) && (
                <FieldWitnessOverlay
                    explanation={explanation}
                    filledCells={snapshot.field.flat().filter(cell => cell.value !== 0)}
                    revealedImplicationCount={revealedImplicationCount}
                />
            )}
        </div>
    );
};
