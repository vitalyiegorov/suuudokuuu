import type { CandidateContext } from '../../@generic/class/candidate-context.class';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';
import type { TechniqueSearchTargetInterface } from '../../@generic/interface/technique-search-target.interface';
import type { CellInterface } from '@suuudokuuu/generator';

export interface XChainScanStateInterface {
    readonly context: CandidateContext;
    readonly strongNeighborsByCellKey: Record<string, CellInterface[]>;
    readonly value: number;
    readonly results: TechniqueResultInterface[];
    readonly target: TechniqueSearchTargetInterface | undefined;
    linkVisits: number;
    resultsAtStart: number;
}
