import { getCellKey } from '@suuudokuuu/generator';

import type { FieldCandidatesType } from '../../@generic/type/field-candidates.type';
import type { FieldCandidateStateInterface } from '../interface/field-candidate-state.interface';
import type { CellInterface } from '@suuudokuuu/generator';

const getCandidatesWithoutValue = (candidates: FieldCandidatesType, cell: CellInterface, value: number): FieldCandidatesType | null => {
    const cellKey = getCellKey(cell);
    const cellCandidates = candidates[cellKey] ?? [];

    if (!cellCandidates.includes(value)) {
        return null;
    }

    return { ...candidates, [cellKey]: cellCandidates.filter(candidate => candidate !== value) };
};

const getCandidatesWithElimination = (
    eliminatedCandidates: FieldCandidatesType,
    cell: CellInterface,
    value: number
): FieldCandidatesType | null => {
    const cellKey = getCellKey(cell);
    const cellEliminations = eliminatedCandidates[cellKey] ?? [];

    if (cellEliminations.includes(value)) {
        return null;
    }

    return { ...eliminatedCandidates, [cellKey]: [...cellEliminations, value] };
};

export const getCandidateStateWithoutValue = (
    state: FieldCandidateStateInterface,
    cell: CellInterface,
    value: number,
    showAutoCandidates: boolean
): FieldCandidateStateInterface | null => {
    if (showAutoCandidates) {
        const eliminatedCandidates = getCandidatesWithElimination(state.eliminatedCandidates, cell, value);

        return eliminatedCandidates === null ? null : { ...state, eliminatedCandidates };
    }

    const candidates = getCandidatesWithoutValue(state.candidates, cell, value);

    return candidates === null ? null : { ...state, candidates };
};
