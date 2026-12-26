import type { FieldCandidatesType } from '../../@generic/type/field-candidates.type.ts';

export interface FieldCandidateStateInterface {
    candidates: FieldCandidatesType;
    eliminatedCandidates: FieldCandidatesType;
}
