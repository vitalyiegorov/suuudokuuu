import type { ForcingOutcomeKindEnum } from '../enum/forcing-outcome-kind.enum';
import type { CandidateEliminationInterface } from '../interface/candidate-elimination.interface';
import type { ForcingContradictionType } from './forcing-contradiction.type';
import type { CellInterface } from '@suuudokuuu/generator';

export type ForcingOutcomeType =
    | ForcingContradictionType
    | { readonly kind: ForcingOutcomeKindEnum.COMMON_PLACEMENT; readonly cell: CellInterface; readonly value: number }
    | { readonly kind: ForcingOutcomeKindEnum.COMMON_ELIMINATIONS; readonly eliminations: readonly CandidateEliminationInterface[] };
