import type { FieldCandidatesType } from '../../@generic/type/field-candidates.type';
import type { FieldInputModeType } from '../type/field-input-mode.type';
import type { DifficultyEnum } from '@suuudokuuu/generator';

export interface SerializedFieldStateInterface {
    sudokuString: string;
    difficulty: DifficultyEnum;
    candidates: FieldCandidatesType;
    eliminatedCandidates: FieldCandidatesType;
    inputMode: FieldInputModeType;
    showAutoCandidates: boolean;
    mistakes: number;
}
