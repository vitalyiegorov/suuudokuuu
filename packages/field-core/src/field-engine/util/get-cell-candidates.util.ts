import { getCellKey } from '@suuudokuuu/generator';

import type { FieldCandidateStateInterface } from '../interface/field-candidate-state.interface';
import type { CellInterface, Sudoku } from '@suuudokuuu/generator';

export const getCellCandidates = (
    sudoku: Sudoku,
    state: FieldCandidateStateInterface,
    showAutoCandidates: boolean,
    cell: CellInterface
): number[] => {
    const cellKey = getCellKey(cell);

    if (!showAutoCandidates) {
        return state.candidates[cellKey] ?? [];
    }

    const cellEliminations = state.eliminatedCandidates[cellKey] ?? [];

    return sudoku.getCellCandidates(cell).filter(candidate => !cellEliminations.includes(candidate));
};
