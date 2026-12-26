import type { ChainSearchNodeInterface } from './chain-search-node.interface';

export interface XYChainNodeInterface extends ChainSearchNodeInterface {
    readonly linkValue: number;
}
