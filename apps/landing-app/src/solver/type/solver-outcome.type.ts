import type { SolverInvalidGridInterface } from "../interface/solver-invalid-grid.interface.ts";
import type { SolverSolutionInterface } from "../interface/solver-solution.interface.ts";
import type { SolverUniquenessFailureInterface } from "../interface/solver-uniqueness-failure.interface.ts";

export type SolverOutcomeType =
  | SolverSolutionInterface
  | SolverInvalidGridInterface
  | SolverUniquenessFailureInterface;
