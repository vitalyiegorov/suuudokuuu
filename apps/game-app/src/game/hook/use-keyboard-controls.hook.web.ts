import { getFieldCell } from '@suuudokuuu/generator';
import { useIsFocused } from 'expo-router';
import { use, useEffect } from 'react';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { GameContext } from '../context/game.context.ts';
import { gameToggleAutoCandidates } from '../util/game-toggle-auto-candidates.util.ts';
import { gameToggleCellCandidate } from '../util/game-toggle-cell-candidate.util.ts';
import { gameToggleInputMode } from '../util/game-toggle-input-mode.util.ts';

import { useCurrentRunValue } from './use-current-run-value.hook.ts';
import { useHistoryShortcut } from './use-history-shortcut.hook.ts';

import type { OnEventFn } from '@rnw-community/shared';
import type { CellInterface, Sudoku } from '@suuudokuuu/generator';

const ARROW_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const DIGIT_CODE_PATTERN = /^(?:Digit|Numpad)([1-9])$/u;

const isEditableTarget = (target: EventTarget | null): boolean =>
    target instanceof HTMLElement && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

const isIgnoredKeyDown = (event: KeyboardEvent): boolean =>
    event.ctrlKey || event.metaKey || event.altKey || isEditableTarget(event.target);

const isBoardCellTarget = (target: EventTarget | null): boolean =>
    target instanceof HTMLElement && isDefined(target.closest('[role="grid"]'));

const gameGetArrowTargetCell = (sudoku: Sudoku, currentCell: CellInterface, key: string): CellInterface | undefined => {
    if (key === 'ArrowUp') {
        return sudoku.getCellUp(currentCell);
    }
    if (key === 'ArrowDown') {
        return sudoku.getCellDown(currentCell);
    }
    if (key === 'ArrowLeft') {
        return sudoku.getCellLeft(currentCell);
    }

    return sudoku.getCellRight(currentCell);
};

export const useKeyboardControls = (
    onSelectCell: OnEventFn<CellInterface | undefined>,
    onSelectValue: OnEventFn<number>,
    onExit: OnEventFn<void>
) => {
    const { engine } = use(GameContext);
    const isFocused = useIsFocused();
    const canToggleAutoCandidates = useCurrentRunValue(({ maxMistakes }) => maxMistakes > 0);

    useHistoryShortcut(engine);

    useEffect(() => {
        if (!isFocused) {
            return emptyFn;
        }

        const findDigitAction = ({ code, shiftKey }: KeyboardEvent, selectedCell: CellInterface): OnEventFn<void> | null => {
            const digitMatch = DIGIT_CODE_PATTERN.exec(code);

            if (!isDefined(digitMatch)) {
                return null;
            }

            const value = Number(digitMatch[1]);

            if (!shiftKey) {
                return () => onSelectValue(value);
            }

            return engine.Sudoku.isBlankCell(selectedCell) ? () => gameToggleCellCandidate(engine, { ...selectedCell, value }) : emptyFn;
        };

        const findKeyAction = (event: KeyboardEvent): OnEventFn<void> | null => {
            const { key, code } = event;
            const { selectedCell, stepScript } = engine.getSnapshot();

            if (isDefined(stepScript)) {
                return key === 'Escape' ? () => engine.stopStepScript() : null;
            }

            if (ARROW_KEYS.has(key)) {
                return () =>
                    onSelectCell(
                        gameGetArrowTargetCell(engine.Sudoku, selectedCell ?? getFieldCell(engine.Sudoku.Field, { x: 0, y: 0 }), key)
                    );
            }

            if (key === ' ' || code === 'KeyN') {
                return isDefined(selectedCell) ? () => gameToggleInputMode(engine) : emptyFn;
            }

            if (code === 'KeyA') {
                return canToggleAutoCandidates ? () => gameToggleAutoCandidates(engine) : emptyFn;
            }

            if (key === 'Escape') {
                return onExit;
            }

            return isDefined(selectedCell) ? findDigitAction(event, selectedCell) : null;
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            const keyAction = isIgnoredKeyDown(event) ? null : findKeyAction(event);

            if (isDefined(keyAction)) {
                event.preventDefault();
                keyAction();
            }
        };

        const handleBoardCellSpace = (e: KeyboardEvent) => {
            if (e.key === ' ' && !isIgnoredKeyDown(e) && isBoardCellTarget(e.target)) {
                e.preventDefault();
                e.stopPropagation();
                handleKeyDown(e);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keydown', handleBoardCellSpace, true);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keydown', handleBoardCellSpace, true);
        };
    }, [isFocused, onSelectCell, onSelectValue, engine, onExit, canToggleAutoCandidates]);
};
