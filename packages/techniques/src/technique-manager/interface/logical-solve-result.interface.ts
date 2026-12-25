import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';
import type { LogicalSolveOutcomeType } from '../type/logical-solve-outcome.type';

export interface LogicalSolveResultInterface {
    readonly outcome: LogicalSolveOutcomeType;
    readonly steps: TechniqueResultInterface[];
    readonly wasSearchCapped: boolean;
}
