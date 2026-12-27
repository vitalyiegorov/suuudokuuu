import { getIndexedCell } from '../../@generic/util/get-indexed-cell.util.ts';

import type { HypothesisBoardInterface } from '../interface/hypothesis-board.interface.ts';
import type { HypothesisPropagationInterface } from '../interface/hypothesis-propagation.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';

export const getHypothesisReasonCells = (
    board: HypothesisBoardInterface,
    propagations: HypothesisPropagationInterface[]
): CellInterface[] => {
    const reasonCellIndexes = new Set<number>();

    for (const propagation of propagations) {
        for (const cellIndex of propagation.placedCellIndexes) {
            reasonCellIndexes.add(cellIndex);
        }
    }

    return [...reasonCellIndexes]
        .sort((firstIndex, secondIndex) => firstIndex - secondIndex)
        .map(cellIndex => getIndexedCell(board.cells, cellIndex));
};
