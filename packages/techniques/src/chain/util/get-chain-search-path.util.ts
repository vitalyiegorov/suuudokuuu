import { CHAIN_SEARCH_ROOT_PARENT_INDEX } from '../constant/chain-search-root-parent-index.constant';

import type { ChainSearchNodeInterface } from '../interface/chain-search-node.interface';

export const getChainSearchPath = <NodeType extends ChainSearchNodeInterface>(nodes: NodeType[], nodeIndex: number): NodeType[] => {
    const path: NodeType[] = [];
    let currentIndex = nodeIndex;

    while (currentIndex !== CHAIN_SEARCH_ROOT_PARENT_INDEX) {
        const node = nodes[currentIndex];

        if (!node) {
            return path;
        }

        path.unshift(node);
        currentIndex = node.parentIndex;
    }

    return path;
};
