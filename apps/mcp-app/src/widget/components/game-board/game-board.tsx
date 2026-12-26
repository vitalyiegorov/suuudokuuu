import { FieldBoard, getGivenCellKeys } from '@suuudokuuu/field-dom';
import { defaultSudokuConfig } from '@suuudokuuu/generator';

import { isDefined, isNotEmptyArray } from '@rnw-community/shared';

import { HintRegionOutline } from '../hint-region-outline/hint-region-outline.tsx';

import type { HintPageInterface } from '../../interfaces/hint-page.interface.ts';
import type { FieldEngine } from '@suuudokuuu/field-core';
import type { FieldCellViewInterface } from '@suuudokuuu/field-dom';
import type { CellInterface } from '@suuudokuuu/generator';
import type { FocusEvent, KeyboardEvent, PointerEvent } from 'react';

const describeCellState = ({ candidates, isConflicting, isGiven, isWrong, placedValue, value }: FieldCellViewInterface): string => {
    const displayValue = placedValue === defaultSudokuConfig.blankCellValue ? value : placedValue;
    if (displayValue === defaultSudokuConfig.blankCellValue) {
        return isNotEmptyArray(candidates) ? `notes ${candidates.join(' ')}` : 'empty';
    }

    return [displayValue, ...(isGiven ? ['given'] : []), ...(isWrong ? ['wrong entry'] : []), ...(isConflicting ? ['conflicts'] : [])].join(
        ', '
    );
};

const boardLabels = {
    board: 'Sudoku board',
    cell: ({ x, y }: CellInterface, view: FieldCellViewInterface) => `R${y + 1}C${x + 1}, ${describeCellState(view)}`
};

interface Props {
    readonly engine: FieldEngine;
    readonly originalPuzzle: string;
    readonly hintPages: readonly HintPageInterface[];
    readonly hintPageIndex: number;
    readonly mistakeCell?: CellInterface;
    readonly onDigit: (digit: number) => void;
}

export const GameBoard = ({ engine, originalPuzzle, hintPages, hintPageIndex, mistakeCell, onDigit }: Props) => {
    const givenCellKeys = getGivenCellKeys(originalPuzzle);
    const hintPage = hintPages.at(hintPageIndex);
    const hintBoardProps = isDefined(hintPage) ? { stepState: hintPage.stepState } : {};
    const showMistake = !isDefined(hintPage) && isDefined(mistakeCell);

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
        event.currentTarget.dataset['pointerSelection'] = 'true';
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        delete event.currentTarget.dataset['pointerSelection'];
        if (isDefined(hintPage) && event.key.toLowerCase() === 'n') {
            event.preventDefault();
            event.stopPropagation();
        }
    };

    const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
            delete event.currentTarget.dataset['pointerSelection'];
        }
    };

    return (
        <div className="game__board" onBlurCapture={handleBlur} onKeyDownCapture={handleKeyDown} onPointerDownCapture={handlePointerDown}>
            <FieldBoard
                engine={engine}
                givenCellKeys={givenCellKeys}
                labels={boardLabels}
                onDigit={onDigit}
                {...(showMistake && { mistakeCell })}
                {...hintBoardProps}
            />
            {hintPages.map((page, index) => {
                const isActive = index === hintPageIndex;

                return <HintRegionOutline isActive={isActive} key={index} page={page} />;
            })}
        </div>
    );
};
