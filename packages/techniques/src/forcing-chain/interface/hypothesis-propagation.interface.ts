import type { ForcingContradictionType } from '../../@generic/type/forcing-contradiction.type.ts';
import type { HypothesisPlacementsInterface } from './hypothesis-placements.interface.ts';
import type { IndexedCandidateInterface } from './indexed-candidate.interface.ts';

export interface HypothesisPropagationInterface extends HypothesisPlacementsInterface {
    readonly hasContradiction: boolean;
    readonly eliminatedMasks: Uint16Array;
    readonly contradiction?: ForcingContradictionType;
    readonly contradictionEliminations: IndexedCandidateInterface[];
}
