import { useReducer } from 'react';

import { EMPTY_PUZZLE_ENTRY } from '../constant/empty-puzzle-entry.constant.ts';
import { ENTRY_GRID } from '../constant/entry-grid.constant.ts';
import { readPuzzleEntryCells } from '../util/read-puzzle-entry-cells.util.ts';
import { replaceEntryValue } from '../util/replace-entry-value.util.ts';

import { SolverEntryBoard } from './solver-entry-board.component.tsx';
import { SolverEntryCountNotice } from './solver-entry-count-notice.component.tsx';
import { SolverEntryLinkNotice } from './solver-entry-link-notice.component.tsx';
import { SolverEntryPad } from './solver-entry-pad.component.tsx';

import type { ChangeEvent } from 'react';

const SAMPLE_PUZZLE_ENTRY = '1.8.46.2..69......2.7.8...9......7.6.....7..3..3..4.5..851.93.23...28.....2.5.19.';

const ENTRY_INPUT_ID = 'solver-entry-string';
const SHARED_LINK_MARKER = '/shared/';

enum EntryActionTypeEnum {
    CELL_SELECTED = 'CELL_SELECTED',
    VALUE_ENTERED = 'VALUE_ENTERED',
    TEXT_PASTED = 'TEXT_PASTED',
    PUZZLE_LOADED = 'PUZZLE_LOADED',
    SHARED_PUZZLE_DECODED = 'SHARED_PUZZLE_DECODED',
    SHARED_LINK_UNREADABLE = 'SHARED_LINK_UNREADABLE'
}

interface EntryState {
    readonly entry: string;
    readonly entryText: string;
    readonly selectedIndex: number | null;
    readonly isLinkUnreadable: boolean;
}

type EntryAction =
    | { readonly type: EntryActionTypeEnum.CELL_SELECTED; readonly index: number }
    | { readonly type: EntryActionTypeEnum.VALUE_ENTERED; readonly character: string }
    | { readonly type: EntryActionTypeEnum.TEXT_PASTED; readonly value: string }
    | { readonly type: EntryActionTypeEnum.PUZZLE_LOADED; readonly entry: string }
    | { readonly type: EntryActionTypeEnum.SHARED_PUZZLE_DECODED; readonly entry: string }
    | { readonly type: EntryActionTypeEnum.SHARED_LINK_UNREADABLE };

const INITIAL_ENTRY_STATE: EntryState = {
    entry: EMPTY_PUZZLE_ENTRY,
    entryText: EMPTY_PUZZLE_ENTRY,
    selectedIndex: null,
    isLinkUnreadable: false
};

const entryReducer = (state: EntryState, action: EntryAction): EntryState => {
    switch (action.type) {
        case EntryActionTypeEnum.CELL_SELECTED: {
            return { ...state, selectedIndex: action.index };
        }
        case EntryActionTypeEnum.VALUE_ENTERED: {
            const selectedIndex = state.selectedIndex ?? ENTRY_GRID.FIRST_CELL_INDEX;
            const entry = replaceEntryValue(state.entry, selectedIndex, action.character);

            return { entry, entryText: entry, selectedIndex, isLinkUnreadable: false };
        }
        case EntryActionTypeEnum.TEXT_PASTED: {
            const cells = readPuzzleEntryCells(action.value);
            const isPlainFullPuzzle = !action.value.includes(SHARED_LINK_MARKER) && cells.length === ENTRY_GRID.CELL_COUNT;

            return {
                ...state,
                entry: isPlainFullPuzzle ? cells.join('') : state.entry,
                entryText: action.value,
                isLinkUnreadable: false
            };
        }
        case EntryActionTypeEnum.PUZZLE_LOADED: {
            return { entry: action.entry, entryText: action.entry, selectedIndex: null, isLinkUnreadable: false };
        }
        case EntryActionTypeEnum.SHARED_PUZZLE_DECODED: {
            return { ...state, entry: action.entry, entryText: action.entry, isLinkUnreadable: false };
        }
        case EntryActionTypeEnum.SHARED_LINK_UNREADABLE: {
            return { ...state, isLinkUnreadable: true };
        }
        default: {
            return state;
        }
    }
};

interface Props {
    isSolving: boolean;
    onSolve: (entry: string) => void;
    onEntryChange: () => void;
}

export const SolverEntryPanel = ({ isSolving, onEntryChange, onSolve }: Props) => {
    const [{ entry, entryText, selectedIndex, isLinkUnreadable }, dispatch] = useReducer(entryReducer, INITIAL_ENTRY_STATE);
    const solveLabel = isSolving ? 'Solving…' : 'Solve step by step';
    const entryTextCellCount = readPuzzleEntryCells(entryText).length;
    const isEntryTextLink = entryText.includes(SHARED_LINK_MARKER);
    const isEntryTextIncomplete = !isEntryTextLink && entryTextCellCount !== ENTRY_GRID.CELL_COUNT;
    const isSolveDisabled = isSolving || isEntryTextLink || isLinkUnreadable || isEntryTextIncomplete;

    const handleSelectCell = (index: number) => {
        dispatch({ type: EntryActionTypeEnum.CELL_SELECTED, index });
    };

    const handleEnterValue = (character: string) => {
        dispatch({ type: EntryActionTypeEnum.VALUE_ENTERED, character });
        onEntryChange();
    };

    const applySharedEntry = (sharedEntry: string) => {
        dispatch({ type: EntryActionTypeEnum.SHARED_PUZZLE_DECODED, entry: sharedEntry });
        onEntryChange();
    };

    const handleUnreadableLink = () => {
        dispatch({ type: EntryActionTypeEnum.SHARED_LINK_UNREADABLE });
    };

    const handlePasteChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
        const { value } = event.target;

        dispatch({ type: EntryActionTypeEnum.TEXT_PASTED, value });
        onEntryChange();

        if (value.includes(SHARED_LINK_MARKER)) {
            import('../util/decode-shared-puzzle.util.ts')
                .then(module => applySharedEntry(module.decodeSharedPuzzle(value)))
                .catch(handleUnreadableLink);
        }
    };

    const handleLoadSample = () => {
        dispatch({ type: EntryActionTypeEnum.PUZZLE_LOADED, entry: SAMPLE_PUZZLE_ENTRY });
        onEntryChange();
    };

    const handleClear = () => {
        dispatch({ type: EntryActionTypeEnum.PUZZLE_LOADED, entry: EMPTY_PUZZLE_ENTRY });
        onEntryChange();
    };

    const handleSolve = () => {
        if (!isSolveDisabled) {
            onSolve(entry);
        }
    };

    const linkNotice = isLinkUnreadable ? <SolverEntryLinkNotice /> : null;
    const cellCountNotice = isEntryTextIncomplete ? <SolverEntryCountNotice cellCount={entryTextCellCount} /> : null;

    return (
        <div className="solver-entry">
            <SolverEntryBoard entry={entry} onEnterValue={handleEnterValue} onSelect={handleSelectCell} selectedIndex={selectedIndex} />
            <SolverEntryPad onEnterValue={handleEnterValue} />
            <label className="solver-entry__label" htmlFor={ENTRY_INPUT_ID}>
                Or paste an 81-cell puzzle — digits for givens; dots, zeros, dashes, x, * or _ for blanks — or a Suuudokuuu share link.
            </label>
            <textarea
                autoComplete="off"
                className="solver-entry__input"
                id={ENTRY_INPUT_ID}
                onChange={handlePasteChange}
                rows={3}
                spellCheck={false}
                value={entryText}
            />
            {linkNotice}
            {cellCountNotice}
            <div className="solver-entry__actions">
                <button className="solver-entry__solve" disabled={isSolveDisabled} onClick={handleSolve} type="button">
                    {solveLabel}
                </button>
                <button className="solver-entry__action" onClick={handleLoadSample} type="button">
                    Load a sample puzzle
                </button>
                <button className="solver-entry__action" onClick={handleClear} type="button">
                    Clear the grid
                </button>
            </div>
        </div>
    );
};
