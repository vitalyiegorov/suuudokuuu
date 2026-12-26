import type { FieldCandidatesType } from '../../@generic/type/field-candidates.type';

export interface FieldCandidateStateInterface {
    candidates: FieldCandidatesType;
    eliminatedCandidates: FieldCandidatesType;
}
