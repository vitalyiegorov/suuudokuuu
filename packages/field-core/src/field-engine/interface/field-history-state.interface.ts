import type { FieldCandidatesType } from '../../@generic/type/field-candidates.type';

export interface FieldHistoryStateInterface {
    sudokuString: string;
    candidates: FieldCandidatesType;
    eliminatedCandidates: FieldCandidatesType;
    hintEliminationStreak: number;
}
