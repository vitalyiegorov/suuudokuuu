'use client';

import { buildStepScriptState } from '@suuudokuuu/field-core';
import { useFieldSnapshot } from '@suuudokuuu/field-core/react';

import { isDefined } from '@rnw-community/shared';

import { useFieldBoardKeyboard } from '../hook/use-field-board-keyboard.hook.ts';
import { getFieldClassName } from '../util/get-field-class-name.util.ts';

import { FieldBoardRow } from './field-board-row.component.tsx';
import { FieldWitnessOverlay } from './field-witness-overlay.component.tsx';

import type { FieldBoardLabelsInterface } from '../interface/field-board-labels.interface.ts';
import type { FieldCellViewContextInterface } from '../interface/field-cell-view-context.interface.ts';
import type { FieldEngine } from '@suuudokuuu/field-core';

const EMPTY_GIVEN_CELL_KEYS: ReadonlySet<string> = new Set<string>();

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
    const { handleKeyDown, handleSelect, selectedCellRef } = useFieldBoardKeyboard(engine, snapshot, onDigit);

    const { hintLevel, selectedCell, stepIndex, stepScript } = snapshot;
    const context: FieldCellViewContextInterface = {
        givenCellKeys,
        stepState: stepState ?? buildStepScriptState(stepScript, stepIndex, hintLevel),
        ...(isDefined(selectedCell) && { selectedCell }),
        ...(isDefined(mistakeCell) && { mistakeCell })
    };
    const { explanation, revealedImplicationCount } = context.stepState;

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
