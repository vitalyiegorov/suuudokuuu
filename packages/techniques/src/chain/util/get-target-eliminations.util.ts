import { canSee } from '../../@generic/util/can-see.util';

import type { CandidateEliminationInterface } from '../../@generic/interface/candidate-elimination.interface';
import type { TechniqueSearchTargetInterface } from '../../@generic/interface/technique-search-target.interface';
import type { CellInterface } from '@suuudokuuu/generator';

export const getTargetEliminations = (
    endpoint: CellInterface,
    target: TechniqueSearchTargetInterface,
    value: number
): CandidateEliminationInterface[] => (canSee(endpoint, target.cell) ? [{ cell: target.cell, value }] : []);
