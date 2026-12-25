import { getCellKey } from '@suuudokuuu/generator';

import { isDefined, isNotEmptyArray } from '@rnw-community/shared';

import { buildStepScriptState } from '../../step-script/utils/build-step-script-state.util';

import { getCellCandidates } from './candidate-mutation.util';

import type { StepScriptStateInterface } from '../../step-script/interfaces/step-script-state.interface';
import type { FieldCellContentInterface } from '../interfaces/field-cell-content.interface';
import type { FieldCellStateInterface } from '../interfaces/field-cell-state.interface';
import type { FieldSnapshotInterface } from '../interfaces/field-snapshot.interface';
import type { CellInterface, Sudoku } from '@suuudokuuu/generator';

const noCandidates: readonly number[] = [];

const mergeCandidateValues = (candidates: readonly number[], extraCandidates: readonly number[]): readonly number[] =>
    isNotEmptyArray(extraCandidates) ? [...new Set([...candidates, ...extraCandidates])].sort((left, right) => left - right) : candidates;

const isSameList = (left: readonly number[], right: readonly number[]): boolean =>
    left === right || (left.length === right.length && left.every((value, index) => value === right[index]));

const isSameContent = (left: FieldCellContentInterface, right: FieldCellContentInterface): boolean =>
    left.cell.value === right.cell.value &&
    left.isActive === right.isActive &&
    left.isEmpty === right.isEmpty &&
    left.isWrong === right.isWrong &&
    isSameList(left.candidates, right.candidates) &&
    isSameList(left.eliminatedCandidates, right.eliminatedCandidates);

const isSameState = (left: FieldCellStateInterface, right: FieldCellStateInterface): boolean =>
    left.content === right.content &&
    left.activeCandidate === right.activeCandidate &&
    left.hintValue === right.hintValue &&
    left.isActiveValue === right.isActiveValue &&
    left.isHighlighted === right.isHighlighted &&
    left.isHintCell === right.isHintCell &&
    left.isTargetCell === right.isTargetCell &&
    left.shouldShowCandidates === right.shouldShowCandidates &&
    isSameList(left.patternCandidates, right.patternCandidates);

const getVisibleCandidates = (
    sudoku: Sudoku,
    snapshot: Omit<FieldSnapshotInterface, 'cellStates'>,
    stepState: StepScriptStateInterface,
    cell: CellInterface
): readonly number[] => {
    const cellKey = getCellKey(cell);
    const committedEliminations = snapshot.eliminatedCandidates[cellKey] ?? [];
    const cellCandidates = stepState.candidateCellKeys.has(cellKey)
        ? sudoku.getCellCandidates(cell).filter(value => !committedEliminations.includes(value))
        : getCellCandidates(sudoku, snapshot, snapshot.showAutoCandidates, cell);

    return mergeCandidateValues(cellCandidates, [
        ...(stepState.revealedCandidates.get(cellKey) ?? []),
        ...(stepState.eliminatedCandidates.get(cellKey) ?? [])
    ]);
};

const buildCellContent = (
    sudoku: Sudoku,
    snapshot: Omit<FieldSnapshotInterface, 'cellStates'>,
    stepState: StepScriptStateInterface,
    cell: CellInterface
): FieldCellContentInterface => {
    const isEmpty = sudoku.isBlankCell(cell);

    return {
        candidates: isEmpty ? getVisibleCandidates(sudoku, snapshot, stepState, cell) : noCandidates,
        cell,
        eliminatedCandidates: stepState.eliminatedCandidates.get(getCellKey(cell)) ?? noCandidates,
        isActive: sudoku.isSameCell(cell, snapshot.selectedCell),
        isEmpty,
        isWrong: sudoku.isCellWrong(cell, snapshot.selectedCell)
    };
};

const buildCellState = (
    sudoku: Sudoku,
    snapshot: Omit<FieldSnapshotInterface, 'cellStates'>,
    stepState: StepScriptStateInterface,
    content: FieldCellContentInterface
): FieldCellStateInterface => {
    const { selectedCell } = snapshot;
    const { candidates, cell } = content;
    const cellKey = getCellKey(cell);
    const isHintActive = isDefined(snapshot.stepScript);
    const isPatternCell = stepState.patternCellKeys.has(cellKey);
    const hintValue = stepState.placedValues.get(cellKey);
    const activeCandidate = candidates.find(candidate => candidate === selectedCell?.value);

    return {
        content,
        isActiveValue: sudoku.isSameCellValue(cell, selectedCell) && !isHintActive,
        isHighlighted: sudoku.isCellHighlighted(cell, selectedCell) && !isHintActive,
        isHintCell: isPatternCell || stepState.regionCellKeys.has(cellKey),
        isTargetCell: stepState.targetCellKey === cellKey,
        patternCandidates: isPatternCell ? stepState.patternValues : noCandidates,
        shouldShowCandidates: isNotEmptyArray(candidates) && !isDefined(hintValue),
        ...(isDefined(activeCandidate) && { activeCandidate }),
        ...(isDefined(hintValue) && { hintValue })
    };
};

export const addFieldCellStates = (
    sudoku: Sudoku,
    previousStates: FieldSnapshotInterface['cellStates'],
    snapshot: Omit<FieldSnapshotInterface, 'cellStates'>
): FieldSnapshotInterface => {
    const stepState = buildStepScriptState(snapshot.stepScript, snapshot.stepIndex, snapshot.hintLevel, snapshot.revealedImplicationCount);
    const cellStates = snapshot.field.map((row, rowIndex) =>
        row.map((cell, columnIndex) => {
            const previousState = previousStates.at(rowIndex)?.[columnIndex];
            const content = buildCellContent(sudoku, snapshot, stepState, cell);
            const isContentKept = isDefined(previousState) && isSameContent(previousState.content, content);
            const state = buildCellState(sudoku, snapshot, stepState, isContentKept ? previousState.content : content);

            return isDefined(previousState) && isSameState(previousState, state) ? previousState : state;
        })
    );

    return { ...snapshot, cellStates };
};
