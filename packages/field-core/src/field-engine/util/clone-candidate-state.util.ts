import type { FieldCandidateStateInterface } from '../interface/field-candidate-state.interface';

export const cloneCandidateState = (state: FieldCandidateStateInterface): FieldCandidateStateInterface => ({
    candidates: { ...state.candidates },
    eliminatedCandidates: { ...state.eliminatedCandidates }
});
