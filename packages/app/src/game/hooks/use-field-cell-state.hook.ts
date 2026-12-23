import { buildStepScriptState, getCellKey } from '@suuudokuuu/field-core';
import { use } from 'react';

import { isDefined } from '@rnw-community/shared';

import { GameContext } from '../context/game.context';

import type { CellInterface } from '@suuudokuuu/generator';

const gameMergeCandidateValues = (candidates: number[], extraCandidates: number[]): number[] =>
    extraCandidates.length === 0 ? candidates : [...new Set([...candidates, ...extraCandidates])].sort((left, right) => left - right);

export const useFieldCellState = (cell: CellInterface) => {
    const { engine, snapshot } = use(GameContext);

    const sudoku = engine.Sudoku;
    const { selectedCell } = snapshot;
    const stepState = buildStepScriptState(snapshot.stepScript, snapshot.stepIndex, snapshot.hintLevel, snapshot.revealedImplicationCount);
    const isHintActive = isDefined(snapshot.stepScript);
    const cellKey = getCellKey(cell);
    const isEmpty = sudoku.isBlankCell(cell);
    const hintValue = stepState.placedValues.get(cellKey);
    const eliminatedCandidates = stepState.eliminatedCandidates.get(cellKey) ?? [];
    const hintedCandidates = gameMergeCandidateValues(stepState.revealedCandidates.get(cellKey) ?? [], eliminatedCandidates);
    const committedEliminations = snapshot.eliminatedCandidates[cellKey] ?? [];
    const cellCandidates = stepState.candidateCellKeys.has(cellKey)
        ? sudoku.getCellCandidates(cell).filter(value => !committedEliminations.includes(value))
        : engine.getCellCandidates(cell);
    const candidates = gameMergeCandidateValues(cellCandidates, hintedCandidates);

    return {
        activeValue: selectedCell?.value,
        candidates,
        eliminatedCandidates,
        hintValue,
        isActive: sudoku.isSameCell(cell, selectedCell),
        isActiveValue: sudoku.isSameCellValue(cell, selectedCell) && !isHintActive,
        isEmpty,
        isHighlighted: sudoku.isCellHighlighted(cell, selectedCell) && !isHintActive,
        isHintCell: stepState.patternCellKeys.has(cellKey) || stepState.regionCellKeys.has(cellKey),
        isTargetCell: stepState.targetCellKey === cellKey,
        patternCandidates: stepState.patternCellKeys.has(cellKey) ? stepState.patternValues : [],
        isWrong: sudoku.isCellWrong(cell, selectedCell),
        shouldShowCandidates: isEmpty && candidates.length > 0 && !isDefined(hintValue)
    };
};
