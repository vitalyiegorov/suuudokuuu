import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { LogicalSolveOutcomeType } from '../type/logical-solve-outcome.type.ts';

export interface LogicalSolveResultInterface {
    readonly outcome: LogicalSolveOutcomeType;
    readonly steps: TechniqueResultInterface[];
    readonly wasSearchCapped: boolean;
}
