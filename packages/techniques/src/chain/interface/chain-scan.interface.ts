import type { CandidateContext } from '../../@generic/class/candidate-context.class';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';
import type { TechniqueSearchTargetInterface } from '../../@generic/interface/technique-search-target.interface';

export interface ChainScanInterface<NodeType> {
    readonly context: CandidateContext;
    readonly value: number;
    readonly target: TechniqueSearchTargetInterface | undefined;
    readonly results: TechniqueResultInterface[];
    readonly getNextNodes: (node: NodeType) => NodeType[];
}
