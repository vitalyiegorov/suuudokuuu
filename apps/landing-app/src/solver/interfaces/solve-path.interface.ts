import type { SolverStepInterface } from './solver-step.interface.ts';

export interface SolvePathInterface {
    readonly steps: SolverStepInterface[];
    readonly revealedCellCount: number;
    readonly isStepLimitReached: boolean;
}
