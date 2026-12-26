import type { ChainSearchNodeInterface } from './chain-search-node.interface';

export interface XChainNodeInterface extends ChainSearchNodeInterface {
    readonly requiresStrongLink: boolean;
}
