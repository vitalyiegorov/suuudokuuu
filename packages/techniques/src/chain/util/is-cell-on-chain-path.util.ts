import { isSameCell } from '../../@generic/util/is-same-cell.util';

import type { ChainNodeInterface } from '../interface/chain-node.interface';
import type { CellInterface } from '@suuudokuuu/generator';

export const isCellOnChainPath = (endNode: ChainNodeInterface, cell: CellInterface): boolean => {
    for (let node: ChainNodeInterface | undefined = endNode; node; node = node.parent) {
        if (isSameCell(node.cell, cell)) {
            return true;
        }
    }

    return false;
};
