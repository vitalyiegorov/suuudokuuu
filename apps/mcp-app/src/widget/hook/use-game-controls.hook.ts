import { findHintStepScript } from '@suuudokuuu/field-core';
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';

import { isDefined } from '@rnw-community/shared';

import { useEntryControls } from './use-entry-controls.hook.ts';
import { useGameFocus } from './use-game-focus.hook.ts';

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
        return () => actions.onDigit(Number(key));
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
            ...(key === 'n' && { [key]: () => engine.toggleInputMode() })
        })
    };

    return shortcuts[key] ?? null;
};

const useHintControls = (engine: FieldEngine, { isWon, stepScript }: Pick<FieldSnapshotInterface, 'isWon' | 'stepScript'>) => {
    const [hintPageIndex, setHintPageIndex] = useState(0);
    const hintReturnCellRef = useRef<CellInterface | null>(null);
    const { hintFocusVisibleRef, hintReturnFocusRef, shouldFocusResultRef } = useGameFocus(isWon, stepScript);

    const onHint = (event?: MouseEvent<HTMLButtonElement>) => {
        const current = engine.getSnapshot();
        if (isDefined(current.stepScript)) {
            return;
        }
        const script = findHintStepScript(engine.Sudoku, current.eliminatedCandidates, current.hintEliminationStreak);

        if (isDefined(script)) {
            const focusedElement = document.activeElement;
            hintReturnFocusRef.current =
                !isDefined(event) && focusedElement instanceof HTMLElement && focusedElement.matches('.game__board [role="gridcell"]')
                    ? focusedElement
                    : document.querySelector<HTMLElement>(hintButtonSelector);
            hintReturnCellRef.current = current.selectedCell ?? null;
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
    const { hintPageIndex, setHintPageIndex, onApplyHint, onCloseHint, onHint, shouldFocusResultRef } = useHintControls(engine, snapshot);
    const { canErase, clearMistake, mistakeCell, onDigit, onErase, onRedo, onUndo } = useEntryControls(
        engine,
        snapshot,
        shouldFocusResultRef
    );

    useLayoutEffect(() => {
        if (focusFirstEditable) {
            focusFirstEditableCell(engine);
        }
    }, [engine, focusFirstEditable]);

    const applyHint = (event: MouseEvent<HTMLButtonElement>) => {
        clearMistake();
        onApplyHint(event);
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
        const listener = (event: KeyboardEvent) => handleKeyDown(event);
        document.addEventListener('keydown', listener);

        return () => document.removeEventListener('keydown', listener);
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
