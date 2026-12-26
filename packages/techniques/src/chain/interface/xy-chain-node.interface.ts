import type { ChainNodeInterface } from './chain-node.interface';

export interface XYChainNodeInterface extends ChainNodeInterface {
    readonly parent?: XYChainNodeInterface;
    readonly linkValue: number;
}
