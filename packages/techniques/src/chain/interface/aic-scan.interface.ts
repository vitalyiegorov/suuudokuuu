import type { CandidateContext } from '../../@generic/class/candidate-context.class';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';
import type { TechniqueSearchTargetInterface } from '../../@generic/interface/technique-search-target.interface';
import type { CandidateLinkGraphInterface } from './candidate-link-graph.interface';
import type { CandidateNodeInterface } from './candidate-node.interface';

export interface AICScanInterface {
    readonly context: CandidateContext;
    readonly graph: CandidateLinkGraphInterface;
    readonly results: TechniqueResultInterface[];
    readonly target: TechniqueSearchTargetInterface | undefined;
    readonly targetCellNodes: readonly CandidateNodeInterface[];
    readonly sortedStrongNeighborsByIndex: CandidateNodeInterface[][];
    readonly sortedWeakNeighborsByIndex: CandidateNodeInterface[][];
    readonly path: CandidateNodeInterface[];
    readonly firstWeakNeighborNodes: readonly CandidateNodeInterface[];
    readonly onPathByNodeIndex: Uint8Array;
    readonly endpointMarksByNodeIndex: Uint8Array;
    linkVisits: number;
    hasTargetResult: boolean;
}
