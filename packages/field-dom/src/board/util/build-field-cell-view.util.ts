import { getCellKey } from '@suuudokuuu/field-core';

import { isDefined } from '@rnw-community/shared';

import { BLANK_CELL_VALUE } from '../constant/blank-cell-value.constant.ts';

import type { FieldCellViewContextInterface } from '../interface/field-cell-view-context.interface.ts';
import type { FieldCellViewInterface } from '../interface/field-cell-view.interface.ts';
import type { FieldCellType } from '../type/field-cell.type.ts';

export const buildFieldCellView = (
    cell: FieldCellType,
    candidates: number[],
    context: FieldCellViewContextInterface
): FieldCellViewInterface => {
    const { givenCellKeys, mistakeCell, selectedCell, stepState } = context;
    const key = getCellKey(cell);
    const isSelected = isDefined(selectedCell) && selectedCell.x === cell.x && selectedCell.y === cell.y;
    const isPeerCell =
        isDefined(selectedCell) && (selectedCell.x === cell.x || selectedCell.y === cell.y || selectedCell.group === cell.group);
    const hasSelectedValue = isDefined(selectedCell) && cell.value !== BLANK_CELL_VALUE && cell.value === selectedCell.value;
    const isWrong = isDefined(mistakeCell) && mistakeCell.x === cell.x && mistakeCell.y === cell.y;
    const isConflicting =
        isDefined(mistakeCell) &&
        !isWrong &&
        cell.value === mistakeCell.value &&
        (mistakeCell.x === cell.x || mistakeCell.y === cell.y || mistakeCell.group === cell.group);

    const revealedCandidates = stepState.revealedCandidates.get(key) ?? [];

    return {
        cell,
        key,
        value: isWrong && cell.value === BLANK_CELL_VALUE ? mistakeCell.value : cell.value,
        placedValue: stepState.placedValues.get(key) ?? BLANK_CELL_VALUE,
        candidates: [...new Set([...candidates, ...revealedCandidates])].sort((left, right) => left - right),
        eliminatedCandidates: stepState.eliminatedCandidates.get(key) ?? [],
        revealedCandidates,
        isGiven: givenCellKeys.has(key),
        isSelected,
        isHighlighted: isPeerCell && !isSelected,
        isSameValue: hasSelectedValue && !isSelected,
        isWrong,
        isConflicting,
        isPatternCell: stepState.patternCellKeys.has(key),
        isTargetCell: stepState.targetCellKey === key
    };
};
