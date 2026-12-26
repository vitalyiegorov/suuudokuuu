import { isDefined } from '@rnw-community/shared';

import { HintRegionKindEnum } from '../enum/hint-region-kind.enum.ts';

import { getBoxNumber } from './get-box-number.util.ts';

import type { HintRegionInterface } from '../interface/hint-region.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';

const getTargetRegion = (targetCell?: CellInterface): HintRegionInterface | null =>
    isDefined(targetCell) ? { kind: HintRegionKindEnum.CELL, number: getBoxNumber(targetCell), cell: targetCell } : null;

export const getHintRegion = (cells: readonly CellInterface[], targetCell?: CellInterface): HintRegionInterface | null => {
    const [firstCell] = cells;

    if (!isDefined(firstCell) || cells.length < 2) {
        return getTargetRegion(targetCell);
    }

    if (cells.every(cell => cell.y === firstCell.y)) {
        return { kind: HintRegionKindEnum.ROW, number: firstCell.y + 1 };
    }

    if (cells.every(cell => cell.x === firstCell.x)) {
        return { kind: HintRegionKindEnum.COLUMN, number: firstCell.x + 1 };
    }

    if (cells.every(cell => cell.group === firstCell.group)) {
        return { kind: HintRegionKindEnum.BOX, number: getBoxNumber(firstCell) };
    }

    return getTargetRegion(targetCell);
};
