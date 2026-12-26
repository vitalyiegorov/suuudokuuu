import { getCellKey } from '@suuudokuuu/generator';

import type { FieldCandidatesType } from '../../@generic/type/field-candidates.type';
import type { CellInterface } from '@suuudokuuu/generator';

export const getToggledCandidates = (candidates: FieldCandidatesType, cell: CellInterface, value: number): FieldCandidatesType => {
    const cellKey = getCellKey(cell);
    const cellCandidates = candidates[cellKey] ?? [];
    const nextCellCandidates = cellCandidates.includes(value)
        ? cellCandidates.filter(candidate => candidate !== value)
        : [...cellCandidates, value];

    return { ...candidates, [cellKey]: nextCellCandidates };
};
