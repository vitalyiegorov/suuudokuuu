import type { SolverConflictInterface } from './solver-conflict.interface.ts';

export interface SolverInvalidGridInterface {
    readonly kind: 'invalid-grid';
    readonly conflict: SolverConflictInterface;
}
