import { getFieldCell } from '@suuudokuuu/generator';
import { useIsFocused } from 'expo-router';
import { use, useEffect } from 'react';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { GameContext } from '../../context/game.context.tsx';
import { useCurrentRunValue } from '../../query/use-current-run.query.ts';
import { gameGetArrowTargetCell } from '../../utils/game-get-arrow-target-cell.util.ts';
import { gameToggleAutoCandidates } from '../../utils/game-toggle-auto-candidates.util.ts';
import { gameToggleCellCandidate } from '../../utils/game-toggle-cell-candidate.util.ts';
import { gameToggleInputMode } from '../../utils/game-toggle-input-mode.util.ts';

import { useHistoryShortcut } from './use-history-shortcut.hook.ts';

import type { OnEventFn } from '@rnw-community/shared';
import type { CellInterface } from '@suuudokuuu/generator';

const ARROW_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const DIGIT_CODE_PATTERN = /^(?:Digit|Numpad)([1-9])$/u;

const isEditableTarget = (target: EventTarget | null): boolean =>
    target instanceof HTMLElement && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

const isIgnoredKeyDown = (event: KeyboardEvent): boolean =>
    event.ctrlKey || event.metaKey || event.altKey || isEditableTarget(event.target);

const isBoardCellTarget = (target: EventTarget | null): boolean =>
    target instanceof HTMLElement && isDefined(target.closest('[role="grid"]'));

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

        // oxlint-disable-next-line max-statements -- Web keyboard handler branches over every pro-player key binding
        const handleKeyDown = (e: KeyboardEvent) => {
            if (isIgnoredKeyDown(e)) {
                return;
            }

            const { key, code, shiftKey } = e;
            const sudoku = engine.Sudoku;
            const { selectedCell, stepScript } = engine.getSnapshot();

            if (isDefined(stepScript)) {
                if (key === 'Escape') {
                    e.preventDefault();
                    engine.stopStepScript();
                }

                return;
            }

            if (ARROW_KEYS.has(key)) {
                e.preventDefault();
                onSelectCell(gameGetArrowTargetCell(sudoku, selectedCell ?? getFieldCell(sudoku.Field, { x: 0, y: 0 }), key));

                return;
            }

            if (key === ' ' || code === 'KeyN') {
                e.preventDefault();

                if (isDefined(selectedCell)) {
                    gameToggleInputMode(engine);
                }

                return;
            }

            if (code === 'KeyA') {
                e.preventDefault();

                if (canToggleAutoCandidates) {
                    gameToggleAutoCandidates(engine);
                }

                return;
            }

            if (key === 'Escape') {
                e.preventDefault();
                onExit();

                return;
            }

            const digitMatch = DIGIT_CODE_PATTERN.exec(code);

            if (isDefined(selectedCell) && isDefined(digitMatch)) {
                e.preventDefault();
                const value = Number(digitMatch[1]);

                if (shiftKey) {
                    if (sudoku.isBlankCell(selectedCell)) {
                        gameToggleCellCandidate(engine, { ...selectedCell, value });
                    }
                } else {
                    onSelectValue(value);
                }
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
