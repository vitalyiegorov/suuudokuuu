import { findHintStepScript, getCellKey } from '@suuudokuuu/field-core';
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';

import { isDefined, isNotEmptyArray } from '@rnw-community/shared';

import type { FieldEngine, FieldSnapshotInterface } from '@suuudokuuu/field-core';
import type { CellInterface } from '@suuudokuuu/generator';
import type { MouseEvent } from 'react';

const digitPattern = /^[1-9]$/u;
const hintButtonSelector = '.game-actions [aria-label="Hint"]';

interface ShortcutActionsInterface {
    readonly onDigit: (digit: number) => void;
    readonly onErase: () => void;
    readonly onHint: () => void;
    readonly onCloseHint: () => void;
    readonly onRedo: () => void;
    readonly onUndo: () => void;
}

const getShortcut = (engine: FieldEngine, event: KeyboardEvent, actions: ShortcutActionsInterface): (() => void) | null => {
    const { isWon, stepScript } = engine.getSnapshot();
    if (isWon) {
        return null;
    }

    const key = event.key.toLowerCase();
    const isCommand = event.metaKey || event.ctrlKey;
    if (digitPattern.test(key) && !isCommand) {
        return () => void actions.onDigit(Number(key));
    }

    if (isDefined(stepScript)) {
        return key === 'escape' ? actions.onCloseHint : null;
    }

    const shortcuts: Readonly<Partial<Record<string, () => void>>> = {
        ...(key === 'z' && { [key]: event.shiftKey ? actions.onRedo : actions.onUndo }),
        ...(isCommand && key === 'y' && { [key]: actions.onRedo }),
        ...(!isCommand && {
            backspace: actions.onErase,
            delete: actions.onErase,
            h: actions.onHint,
            ...(key === 'n' && { [key]: () => void engine.toggleInputMode() })
        })
    };

    return shortcuts[key] ?? null;
};

const useHintControls = (engine: FieldEngine, { isWon, stepScript }: Pick<FieldSnapshotInterface, 'isWon' | 'stepScript'>) => {
    const [hintPageIndex, setHintPageIndex] = useState(0);
    const hintReturnCellRef = useRef<CellInterface | null>(null);
    const hintReturnFocusRef = useRef<HTMLElement | null>(null);
    const hintFocusVisibleRef = useRef(false);
    const shouldFocusResultRef = useRef(false);
    const wasWonRef = useRef(isWon);

    useLayoutEffect(() => {
        const justWon = isWon && !wasWonRef.current;
        wasWonRef.current = isWon;
        if (justWon) {
            hintReturnFocusRef.current = null;
            const result = document.querySelector<HTMLElement>('.solved-panel');
            const column = result?.closest<HTMLElement>('.game__playfield');
            if (isDefined(column) && isDefined(result) && column.clientHeight > 0) {
                column.scrollTop += result.getBoundingClientRect().bottom - column.getBoundingClientRect().bottom;
            }
            if (shouldFocusResultRef.current) {
                result?.querySelector<HTMLElement>('.pill-button--primary')?.focus({
                    preventScroll: true,
                    focusVisible: true
                });
            }
        } else if (isDefined(stepScript)) {
            document
                .querySelector<HTMLElement>('.hint-panel__primary')
                ?.focus({ preventScroll: true, focusVisible: hintFocusVisibleRef.current });
        } else if (isDefined(hintReturnFocusRef.current)) {
            hintReturnFocusRef.current.focus({ preventScroll: true });
            hintReturnFocusRef.current = null;
        }
    }, [isWon, stepScript]);

    const onHint = (event?: MouseEvent<HTMLButtonElement>) => {
        const { eliminatedCandidates, hintEliminationStreak, selectedCell, stepScript } = engine.getSnapshot();
        if (isDefined(stepScript)) {
            return;
        }
        const script = findHintStepScript(engine.Sudoku, eliminatedCandidates, hintEliminationStreak);

        if (isDefined(script)) {
            const focusedElement = document.activeElement;
            hintReturnFocusRef.current =
                !isDefined(event) && focusedElement instanceof HTMLElement && focusedElement.matches('.game__board [role="gridcell"]')
                    ? focusedElement
                    : document.querySelector<HTMLElement>(hintButtonSelector);
            hintReturnCellRef.current = selectedCell ?? null;
            hintFocusVisibleRef.current = !isDefined(event) || event.detail === 0;
            setHintPageIndex(0);
            engine.startStepScript(script);
        }
    };

    const onCloseHint = () => {
        const returnCell = hintReturnCellRef.current;
        hintReturnCellRef.current = null;
        engine.stopStepScript();
        if (!isDefined(engine.getSnapshot().selectedCell) && isDefined(returnCell)) {
            engine.selectCell(returnCell);
        }
    };

    const onApplyHint = (event: MouseEvent<HTMLButtonElement>) => {
        shouldFocusResultRef.current = event.detail === 0;
        hintReturnCellRef.current = null;
        hintReturnFocusRef.current = document.querySelector<HTMLElement>(hintButtonSelector);
        engine.applyStepScript();
    };

    return { hintPageIndex, setHintPageIndex, onApplyHint, onCloseHint, onHint, shouldFocusResultRef };
};

const focusFirstEditableCell = (engine: FieldEngine) => {
    const { field } = engine.getSnapshot();
    engine.selectCell(field.flat().find(cell => engine.Sudoku.isBlankCell(cell)));
    document.querySelector<HTMLElement>('.game__board [role="gridcell"][data-given="false"]')?.focus({ preventScroll: true });
};

export const useGameControls = (engine: FieldEngine, snapshot: FieldSnapshotInterface, focusFirstEditable: boolean) => {
    const { candidates, selectedCell } = snapshot;
    const { hintPageIndex, setHintPageIndex, onApplyHint, onCloseHint, onHint, shouldFocusResultRef } = useHintControls(engine, snapshot);
    const [mistakeCell, setMistakeCell] = useState<CellInterface | null>(null);
    const hasMistake = isDefined(mistakeCell) && engine.Sudoku.isSameCell(mistakeCell, selectedCell);
    const canErase =
        isDefined(selectedCell) &&
        (hasMistake || engine.canEraseValue(selectedCell) || isNotEmptyArray(candidates[getCellKey(selectedCell)]));

    useLayoutEffect(() => {
        if (focusFirstEditable) {
            focusFirstEditableCell(engine);
        }
    }, [engine, focusFirstEditable]);

    const applyHint = (event: MouseEvent<HTMLButtonElement>) => {
        setMistakeCell(null);
        onApplyHint(event);
    };

    const onDigit = (digit: number, focusResult = true) => {
        const { selectedCell, stepScript } = engine.getSnapshot();
        if (isDefined(stepScript) || !engine.Sudoku.isBlankCell(selectedCell) || !engine.Sudoku.PossibleValues.includes(digit)) {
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

    const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
        const isInMenu = event.target instanceof Element && isDefined(event.target.closest('[role="menu"]'));
        const shortcut = getShortcut(engine, event, { onCloseHint, onDigit, onErase, onHint, onRedo, onUndo });

        if (isDefined(shortcut) && !event.defaultPrevented && !event.altKey && !isInMenu) {
            event.preventDefault();
            shortcut();
        }
    });

    useEffect(() => {
        const listener = (event: KeyboardEvent) => void handleKeyDown(event);
        document.addEventListener('keydown', listener);

        return () => void document.removeEventListener('keydown', listener);
    }, []);

    return {
        canErase,
        hintPageIndex,
        mistakeCell,
        setHintPageIndex,
        onApplyHint: applyHint,
        onCloseHint,
        onDigit,
        onErase,
        onHint,
        onRedo,
        onUndo
    };
};
