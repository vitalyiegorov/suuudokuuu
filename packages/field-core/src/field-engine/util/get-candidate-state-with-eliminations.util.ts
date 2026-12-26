import { getCandidateStateWithoutValue } from './get-candidate-state-without-value.util';

import type { StepScriptCandidateInterface } from '../../step-script/interface/step-script-candidate.interface';
import type { FieldCandidateStateInterface } from '../interface/field-candidate-state.interface';

export const getCandidateStateWithEliminations = (
    state: FieldCandidateStateInterface,
    eliminations: readonly StepScriptCandidateInterface[],
    showAutoCandidates: boolean
): FieldCandidateStateInterface =>
    eliminations.reduce((currentState, { cell, value }) => {
        const candidateState = getCandidateStateWithoutValue(currentState, cell, value, showAutoCandidates) ?? currentState;

        return getCandidateStateWithoutValue(candidateState, cell, value, true) ?? candidateState;
    }, state);
