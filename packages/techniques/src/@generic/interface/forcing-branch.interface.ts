import type { ForcingOutcomeType } from '../type/forcing-outcome.type.ts';
import type { CandidateEliminationInterface } from './candidate-elimination.interface.ts';

export interface ForcingBranchInterface {
    readonly assumption: CandidateEliminationInterface;
    readonly implications: readonly CandidateEliminationInterface[];
    readonly outcome: ForcingOutcomeType;
}
