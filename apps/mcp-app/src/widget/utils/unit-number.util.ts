import { HintRegionKindEnum, getBoxNumber } from '@suuudokuuu/field-core';

import type { CellInterface } from '@suuudokuuu/generator';

export const unitNumber = (cell: CellInterface, kind: HintRegionKindEnum): number =>
    ({
        [HintRegionKindEnum.ROW]: cell.y + 1,
        [HintRegionKindEnum.COLUMN]: cell.x + 1,
        [HintRegionKindEnum.CELL]: 0,
        [HintRegionKindEnum.BOX]: getBoxNumber(cell)
    })[kind];
