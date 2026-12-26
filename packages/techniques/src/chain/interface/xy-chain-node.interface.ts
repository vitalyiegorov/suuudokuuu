import type { ChainNodeInterface } from './chain-node.interface.ts';

export interface XYChainNodeInterface extends ChainNodeInterface {
    readonly parent?: XYChainNodeInterface;
    readonly linkValue: number;
}
