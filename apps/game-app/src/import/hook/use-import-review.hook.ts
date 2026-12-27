import { useAtom } from '@effect/atom-react/Hooks';
import { parsePuzzleText } from '@suuudokuuu/encoder';
import * as Atom from 'effect/reactivity/Atom';
import { useReducer, useState } from 'react';

import { isDefined, isNotEmptyArray } from '@rnw-community/shared';

import { GameEmptySudokuStringConstant } from '../../game/constant/game-empty-sudoku-string.constant.ts';

import type { ImportReviewStateInterface } from '../interface/import-review-state.interface.ts';
import type { repairRecognizedPuzzle } from '@suuudokuuu/puzzle-forge';
import type { SetStateAction } from 'react';

const initialState: ImportReviewStateInterface = {
    isPasteMissed: false,
    selectedCellIndex: null,
    entryString: GameEmptySudokuStringConstant,
    uncertainCellIndexes: [],
    scannedCellIndexes: [],
    isRecognizing: false,
    isGridMissed: false,
    isTyping: false
};

const replaceAt = (text: string, index: number, digit: string): string => `${text.slice(0, index)}${digit}${text.slice(index + 1)}`;

const findFilledCellIndexes = (clueString: string, entryString: string): number[] =>
    Array.from(clueString).flatMap((digit, index) => (/[1-9]/u.test(digit + entryString.charAt(index)) ? [index] : []));

const mergeState = (current: ImportReviewStateInterface, patch: Partial<ImportReviewStateInterface>) => ({ ...current, ...patch });

const getInputEdit = (state: ImportReviewStateInterface, puzzleString: string, value: number) => {
    const index = state.selectedCellIndex;
    if (!isDefined(index)) {
        return null;
    }
    const uncertainCellIndexes = state.uncertainCellIndexes.filter(cellIndex => cellIndex !== index);
    const restCellIndex =
        isNotEmptyArray(state.scannedCellIndexes) || value === 0 ? index : Math.min(index + 1, GameEmptySudokuStringConstant.length - 1);
    const isEntry = state.entryString[index] !== '.' && value !== 0;
    const digit = value === 0 ? '.' : String(value);

    return {
        puzzleString: replaceAt(puzzleString, index, isEntry ? '.' : digit),
        patch: {
            isPasteMissed: false,
            entryString: replaceAt(state.entryString, index, isEntry ? digit : '.'),
            uncertainCellIndexes,
            selectedCellIndex: uncertainCellIndexes.find(cellIndex => cellIndex > index) ?? uncertainCellIndexes.at(0) ?? restCellIndex
        }
    };
};

const getToggleEdit = (state: ImportReviewStateInterface, puzzleString: string) => {
    const index = state.selectedCellIndex;
    if (!isDefined(index)) {
        return null;
    }
    const isEntry = state.entryString[index] !== '.';

    return {
        puzzleString: replaceAt(puzzleString, index, isEntry ? state.entryString.charAt(index) : '.'),
        patch: {
            entryString: replaceAt(state.entryString, index, isEntry ? '.' : puzzleString.charAt(index))
        }
    };
};

export const useImportReview = (initialText: string) => {
    const [puzzleAtom] = useState(() => Atom.make(parsePuzzleText(initialText) ?? GameEmptySudokuStringConstant));
    const [puzzleString, setPuzzleString] = useAtom(puzzleAtom);
    const [state, update] = useReducer(mergeState, initialState);
    const reset = () => {
        setPuzzleString(GameEmptySudokuStringConstant);
        update(initialState);
    };
    const loadText = (text: string) => {
        const parsed = parsePuzzleText(text);
        if (isDefined(parsed)) {
            setPuzzleString(parsed);
            update(initialState);
        } else {
            update({ isPasteMissed: true, isRecognizing: false });
        }
    };
    const loadGrid = ({ clueString, entryString, uncertainCellIndexes }: NonNullable<ReturnType<typeof repairRecognizedPuzzle>>) => {
        setPuzzleString(clueString);
        update({
            ...initialState,
            entryString,
            isTyping: true,
            selectedCellIndex: uncertainCellIndexes.at(0) ?? null,
            uncertainCellIndexes,
            scannedCellIndexes: findFilledCellIndexes(clueString, entryString)
        });
    };
    const applyEdit = (edit: ReturnType<typeof getInputEdit | typeof getToggleEdit>) => {
        if (isDefined(edit)) {
            setPuzzleString(edit.puzzleString);
            update(edit.patch);
        }
    };
    const input = (value: number) => applyEdit(getInputEdit(state, puzzleString, value));
    const toggleEntry = () => applyEdit(getToggleEdit(state, puzzleString));
    const moveSelection = (selection: SetStateAction<number | null>) =>
        update({
            selectedCellIndex: typeof selection === 'function' ? selection(state.selectedCellIndex) : selection,
            isTyping: true
        });

    const selectCell = (cellIndex: number) => update({ selectedCellIndex: cellIndex === state.selectedCellIndex ? null : cellIndex });

    return {
        state,
        selectCell,
        puzzleAtom,
        puzzleString,
        reset,
        loadText,
        loadGrid,
        input,
        toggleEntry,
        moveSelection,
        update
    };
};
