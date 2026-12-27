import { getCellKey } from '@suuudokuuu/generator';

import { isDefined, isNotEmptyArray } from '@rnw-community/shared';

import { buildStepScriptState } from '../../step-script/util/build-step-script-state.util.ts';
import { revealStepLinks } from '../../step-script/util/reveal-step-links.util.ts';

import { getCellCandidates } from './get-cell-candidates.util.ts';

import type { StepScriptStateInterface } from '../../step-script/interface/step-script-state.interface.ts';
import type { FieldCellContentInterface } from '../interface/field-cell-content.interface.ts';
import type { FieldCellStateInterface } from '../interface/field-cell-state.interface.ts';
import type { FieldSnapshotInterface } from '../interface/field-snapshot.interface.ts';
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

class FieldCellStateBuilder {
    private readonly stepState: StepScriptStateInterface;

    constructor(
        private readonly sudoku: Sudoku,
        private readonly snapshot: Omit<FieldSnapshotInterface, 'cellStates'>
    ) {
        this.stepState = revealStepLinks(
            buildStepScriptState(snapshot.stepScript, snapshot.stepIndex, snapshot.hintLevel),
            snapshot.revealedImplicationCount
        );
    }

    buildCellContent(cell: CellInterface): FieldCellContentInterface {
        const { snapshot, stepState, sudoku } = this;
        const isEmpty = sudoku.isBlankCell(cell);
        const cellKey = getCellKey(cell);

        return {
            candidates: isEmpty ? this.getVisibleCandidates(cell, cellKey) : noCandidates,
            cell,
            eliminatedCandidates: stepState.eliminatedCandidates.get(cellKey) ?? noCandidates,
            isActive: sudoku.isSameCell(cell, snapshot.selectedCell),
            isEmpty,
            isWrong: sudoku.isCellWrong(cell, snapshot.selectedCell)
        };
    }

    buildCellState(content: FieldCellContentInterface): FieldCellStateInterface {
        const { snapshot, stepState, sudoku } = this;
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
    }

    private getVisibleCandidates(cell: CellInterface, cellKey: string): readonly number[] {
        const { snapshot, stepState } = this;
        const cellCandidates =
            stepState.candidateCellKeys.has(cellKey) || snapshot.showAutoCandidates
                ? getCellCandidates(this.sudoku, cell, snapshot.eliminatedCandidates[cellKey] ?? noCandidates)
                : (snapshot.candidates[cellKey] ?? noCandidates);

        return mergeCandidateValues(cellCandidates, [
            ...(stepState.revealedCandidates.get(cellKey) ?? []),
            ...(stepState.eliminatedCandidates.get(cellKey) ?? [])
        ]);
    }
}

export const addFieldCellStates = (
    sudoku: Sudoku,
    previousStates: FieldSnapshotInterface['cellStates'],
    snapshot: Omit<FieldSnapshotInterface, 'cellStates'>
): FieldSnapshotInterface => {
    const builder = new FieldCellStateBuilder(sudoku, snapshot);
    const cellStates = snapshot.field.map((row, rowIndex) =>
        row.map((cell, columnIndex) => {
            const previousState = previousStates.at(rowIndex)?.[columnIndex];
            const content = builder.buildCellContent(cell);
            const isContentKept = isDefined(previousState) && isSameContent(previousState.content, content);
            const state = builder.buildCellState(isContentKept ? previousState.content : content);

            return isDefined(previousState) && isSameState(previousState, state) ? previousState : state;
        })
    );

    return { ...snapshot, cellStates };
};
