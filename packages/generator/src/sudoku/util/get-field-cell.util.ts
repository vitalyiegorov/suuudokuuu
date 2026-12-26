import { isDefined } from '@rnw-community/shared';

import type { CellInterface } from '../interface/cell.interface.ts';
import type { FieldInterface } from '../interface/field.interface.ts';

export const getFieldCell = (field: FieldInterface, { x, y }: Pick<CellInterface, 'x' | 'y'>): CellInterface => {
    const cell = field[y]?.[x];

    if (!isDefined(cell)) {
        throw new RangeError(`No cell at x=${x}, y=${y}`);
    }

    return cell;
};
