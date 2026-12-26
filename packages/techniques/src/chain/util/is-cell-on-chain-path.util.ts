import { isSameCell } from '../../@generic/util/is-same-cell.util';
import { CHAIN_SEARCH_ROOT_PARENT_INDEX } from '../constant/chain-search-root-parent-index.constant';

import type { ChainSearchNodeInterface } from '../interface/chain-search-node.interface';
import type { CellInterface } from '@suuudokuuu/generator';

export const isCellOnChainPath = (nodes: ChainSearchNodeInterface[], nodeIndex: number, cell: CellInterface): boolean => {
    let currentIndex = nodeIndex;

    while (currentIndex !== CHAIN_SEARCH_ROOT_PARENT_INDEX) {
        const node = nodes[currentIndex];

        if (!node) {
            return false;
        }

        if (isSameCell(node.cell, cell)) {
            return true;
        }

        currentIndex = node.parentIndex;
    }

    return false;
};
