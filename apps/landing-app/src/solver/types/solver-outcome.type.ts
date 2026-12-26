import type { SolverInvalidGridInterface } from '../interfaces/solver-invalid-grid.interface.ts';
import type { SolverSolutionInterface } from '../interfaces/solver-solution.interface.ts';
import type { SolverUniquenessFailureInterface } from '../interfaces/solver-uniqueness-failure.interface.ts';

export type SolverOutcomeType = SolverSolutionInterface | SolverInvalidGridInterface | SolverUniquenessFailureInterface;
